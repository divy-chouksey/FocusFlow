import { create } from 'zustand';
import { DEFAULT_SUBJECT, starterTasks } from '../data/models';
import { todayKey } from '../lib/date';
import { buildDailyLog } from '../lib/score';
import { localStorageRepository } from '../lib/storage';
import { recalculateStreak } from '../lib/streak';

function createId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createEmptyLog(date, tasks = []) {
  return buildDailyLog(date, tasks, []);
}

function normalizeSnapshot(snapshot) {
  const date = todayKey();
  const tasks = snapshot?.tasks?.length ? snapshot.tasks : starterTasks;
  const dailyLogs = snapshot?.dailyLogs || {};
  const todaySessions = dailyLogs[date]?.sessions || [];
  const normalizedLogs = {
    ...dailyLogs,
    [date]: buildDailyLog(date, tasks, todaySessions),
  };

  return {
    hasOnboarded: Boolean(snapshot?.hasOnboarded),
    view: snapshot?.view || 'dashboard',
    tasks,
    selectedTaskId: snapshot?.selectedTaskId || tasks.find((task) => !task.completed)?.id || tasks[0]?.id || null,
    dailyLogs: normalizedLogs,
    subjectXp: snapshot?.subjectXp || {},
    streak: recalculateStreak(normalizedLogs, date),
    activeSession: snapshot?.activeSession ? { ...snapshot.activeSession, isRunning: false } : null,
    lastCelebratedScore: snapshot?.lastCelebratedScore || 0,
    lastInsightId: snapshot?.lastInsightId || null,
  };
}

function persistable(state) {
  return {
    hasOnboarded: state.hasOnboarded,
    view: state.view,
    tasks: state.tasks,
    selectedTaskId: state.selectedTaskId,
    dailyLogs: state.dailyLogs,
    subjectXp: state.subjectXp,
    streak: state.streak,
    activeSession: state.activeSession,
    lastCelebratedScore: state.lastCelebratedScore,
    lastInsightId: state.lastInsightId,
  };
}

function recomputeToday(state, sessionsOverride) {
  const date = todayKey();
  const currentLog = state.dailyLogs[date] || createEmptyLog(date, state.tasks);
  const sessions = sessionsOverride || currentLog.sessions || [];
  const dailyLogs = {
    ...state.dailyLogs,
    [date]: buildDailyLog(date, state.tasks, sessions),
  };

  return {
    ...state,
    dailyLogs,
    streak: recalculateStreak(dailyLogs, date),
  };
}

const initialState = normalizeSnapshot(localStorageRepository.load());

export const useFocusFlowStore = create((set, get) => ({
  ...initialState,

  completeOnboarding: () => set({ hasOnboarded: true, view: 'dashboard' }),
  setView: (view) => set({ view }),
  selectTask: (taskId) => set({ selectedTaskId: taskId }),

  addTask: ({ title, estimatedMinutes = 25, subject = DEFAULT_SUBJECT }) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    set((state) => {
      const task = {
        id: createId('task'),
        title: cleanTitle,
        estimatedMinutes: Math.max(1, Number(estimatedMinutes) || 25),
        subject: subject.trim() || DEFAULT_SUBJECT,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      return recomputeToday({
        ...state,
        tasks: [task, ...state.tasks],
        selectedTaskId: task.id,
      });
    });
  },

  updateTask: (taskId, patch) => {
    set((state) => recomputeToday({
      ...state,
      tasks: state.tasks.map((task) => (
        task.id === taskId
          ? {
              ...task,
              ...patch,
              title: patch.title === undefined ? task.title : patch.title.trim(),
              subject: patch.subject === undefined ? task.subject : (patch.subject.trim() || DEFAULT_SUBJECT),
              estimatedMinutes: patch.estimatedMinutes === undefined
                ? task.estimatedMinutes
                : Math.max(1, Number(patch.estimatedMinutes) || task.estimatedMinutes),
            }
          : task
      )),
    }));
  },

  deleteTask: (taskId) => {
    set((state) => {
      const tasks = state.tasks.filter((task) => task.id !== taskId);
      return recomputeToday({
        ...state,
        tasks,
        selectedTaskId: state.selectedTaskId === taskId
          ? tasks.find((task) => !task.completed)?.id || tasks[0]?.id || null
          : state.selectedTaskId,
      });
    });
  },

  toggleTask: (taskId, completed) => {
    set((state) => recomputeToday({
      ...state,
      tasks: state.tasks.map((task) => (
        task.id === taskId ? { ...task, completed: completed ?? !task.completed } : task
      )),
    }));
  },

  startSession: (taskId) => {
    const state = get();
    const fallbackTask = state.tasks.find((task) => !task.completed) || state.tasks[0];
    const task = state.tasks.find((item) => item.id === taskId) || fallbackTask;
    if (!task) return false;

    set({
      selectedTaskId: task.id,
      activeSession: {
        id: createId('session'),
        taskId: task.id,
        startTime: new Date().toISOString(),
        plannedMinutes: Math.max(1, task.estimatedMinutes || 25),
        elapsedSeconds: 0,
        distractionCount: 0,
        isRunning: true,
        awaitingCompletion: false,
      },
      view: 'focus',
    });

    return true;
  },

  pauseSession: () => {
    set((state) => state.activeSession
      ? { activeSession: { ...state.activeSession, isRunning: false } }
      : state);
  },

  resumeSession: () => {
    set((state) => state.activeSession
      ? { activeSession: { ...state.activeSession, isRunning: true, awaitingCompletion: false } }
      : state);
  },

  resetSession: () => {
    set((state) => state.activeSession
      ? {
          activeSession: {
            ...state.activeSession,
            elapsedSeconds: 0,
            distractionCount: 0,
            isRunning: false,
            awaitingCompletion: false,
          },
        }
      : state);
  },

  tick: () => {
    set((state) => {
      const session = state.activeSession;
      if (!session?.isRunning) return state;

      const plannedSeconds = session.plannedMinutes * 60;
      const elapsedSeconds = Math.min(plannedSeconds, session.elapsedSeconds + 1);
      const finished = elapsedSeconds >= plannedSeconds;

      return {
        activeSession: {
          ...session,
          elapsedSeconds,
          isRunning: !finished,
          awaitingCompletion: finished,
        },
      };
    });
  },

  logDistraction: () => {
    set((state) => state.activeSession?.isRunning
      ? {
          activeSession: {
            ...state.activeSession,
            distractionCount: state.activeSession.distractionCount + 1,
          },
        }
      : state);
  },

  finishSession: ({ tookBreak, markTaskDone }) => {
    const state = get();
    const active = state.activeSession;
    if (!active) return null;

    const date = todayKey();
    const task = state.tasks.find((item) => item.id === active.taskId);
    const actualMinutes = Math.max(1, Math.ceil(active.elapsedSeconds / 60));
    const abandonedEarly = active.elapsedSeconds < active.plannedMinutes * 60;
    const session = {
      id: active.id,
      taskId: active.taskId,
      startTime: active.startTime,
      endTime: new Date().toISOString(),
      plannedMinutes: active.plannedMinutes,
      actualMinutes,
      distractionCount: active.distractionCount,
      breaksTaken: tookBreak ? 1 : 0,
      breaksSkipped: tookBreak ? 0 : 1,
      abandonedEarly,
    };

    set((current) => {
      const currentLog = current.dailyLogs[date] || createEmptyLog(date, current.tasks);
      const sessions = [...(currentLog.sessions || []), session];
      const tasks = markTaskDone
        ? current.tasks.map((item) => item.id === active.taskId ? { ...item, completed: true } : item)
        : current.tasks;
      const subject = task?.subject || DEFAULT_SUBJECT;
      const subjectXp = {
        ...current.subjectXp,
        [subject]: (current.subjectXp[subject] || 0) + actualMinutes,
      };
      return recomputeToday({
        ...current,
        tasks,
        subjectXp,
        activeSession: null,
      }, sessions);
    });

    return session;
  },

  markScoreCelebrated: (score) => set({ lastCelebratedScore: score }),

  exportData: () => {
    const state = get();
    localStorageRepository.exportBackup(persistable(state));
  },

  importData: (importedData) => {
    try {
      const normalized = normalizeSnapshot(importedData);
      set(normalized);
      localStorageRepository.save(persistable(get()));
      return true;
    } catch {
      return false;
    }
  },

  resetData: () => {
    localStorageRepository.clear();
    const normalized = normalizeSnapshot(null);
    set(normalized);
  },
}));

useFocusFlowStore.subscribe((state) => {
  localStorageRepository.save(persistable(state));
});

