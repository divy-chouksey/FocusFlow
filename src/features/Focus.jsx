import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { useFocusFlowStore } from '../store/useFocusFlowStore';
import { formatTimer } from '../lib/date';
import { burstConfetti, playCompletionSound } from '../lib/effects';

export default function Focus() {
  const tasks = useFocusFlowStore((state) => state.tasks);
  const selectedTaskId = useFocusFlowStore((state) => state.selectedTaskId);
  const selectTask = useFocusFlowStore((state) => state.selectTask);
  const activeSession = useFocusFlowStore((state) => state.activeSession);
  const startSession = useFocusFlowStore((state) => state.startSession);
  const pauseSession = useFocusFlowStore((state) => state.pauseSession);
  const resumeSession = useFocusFlowStore((state) => state.resumeSession);
  const resetSession = useFocusFlowStore((state) => state.resetSession);
  const logDistraction = useFocusFlowStore((state) => state.logDistraction);
  const tick = useFocusFlowStore((state) => state.tick);
  const finishSession = useFocusFlowStore((state) => state.finishSession);
  const [finishOpen, setFinishOpen] = useState(false);
  const [tookBreak, setTookBreak] = useState(true);
  const [taskDoneChoice, setTaskDoneChoice] = useState(null);

  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === (activeSession?.taskId || selectedTaskId)) || tasks.find((task) => !task.completed) || tasks[0],
    [activeSession?.taskId, selectedTaskId, tasks],
  );

  useEffect(() => {
    if (!activeSession?.isRunning) return undefined;
    const id = window.setInterval(() => tick(), 1000);
    return () => window.clearInterval(id);
  }, [activeSession?.isRunning, tick]);

  const plannedSeconds = (activeSession?.plannedMinutes || selectedTask?.estimatedMinutes || 25) * 60;
  const elapsedSeconds = activeSession?.elapsedSeconds || 0;
  const remainingSeconds = Math.max(0, plannedSeconds - elapsedSeconds);
  const progress = Math.min(1, elapsedSeconds / plannedSeconds);
  const dashOffset = 283 - 283 * progress;
  const modalOpen = finishOpen || Boolean(activeSession?.awaitingCompletion);
  const markTaskDone = taskDoneChoice ?? progress >= 1;

  const handlePrimary = () => {
    if (!activeSession) {
      startSession(selectedTask?.id);
      return;
    }
    if (activeSession.isRunning) pauseSession();
    else resumeSession();
  };

  const requestFinish = () => {
    pauseSession();
    setTaskDoneChoice(progress >= 1);
    setFinishOpen(true);
  };

  const complete = () => {
    const session = finishSession({ tookBreak, markTaskDone });
    if (session) {
      burstConfetti();
      playCompletionSound();
    }
    setFinishOpen(false);
    setTookBreak(true);
    setTaskDoneChoice(null);
  };

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-96px)] max-w-5xl flex-col items-center justify-center pb-28 md:pb-0">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(240,168,120,0.12),transparent_65%)]" />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex w-full flex-col items-center gap-stack-lg"
      >
        <div className="w-full text-center">
          {!activeSession && (
            <select
              value={selectedTask?.id || ''}
              onChange={(event) => selectTask(event.target.value)}
              className="mb-6 w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-3 text-on-surface outline-none focus:border-primary"
            >
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>{task.title}</option>
              ))}
            </select>
          )}
          <h2 className="font-display text-3xl font-bold tracking-tight text-primary md:text-4xl">
            {selectedTask?.title || 'Add a task to begin'}
          </h2>
          <div className="mx-auto mt-stack-md max-w-2xl space-y-2">
            <div className="flex items-end justify-between px-1">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-tertiary-fixed-dim">Boss Health</span>
              <Icon name="sentiment_very_dissatisfied" className="text-2xl text-tertiary-fixed-dim" />
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div
                className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-tertiary-container to-tertiary-fixed-dim transition-all duration-500"
                style={{ width: `${100 - progress * 100}%` }}
              />
              <div className="absolute inset-0 flex justify-between px-1">
                {Array.from({ length: 9 }).map((_, index) => <div key={index} className="h-full w-[2px] bg-background" />)}
              </div>
            </div>
          </div>
        </div>

        <div className="relative grid place-items-center">
          <svg className="h-72 w-72 -rotate-90 md:h-96 md:w-96" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#eee7dc" strokeWidth="6" />
            <circle
              className="timer-glow transition-all duration-500"
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#f0a878"
              strokeDasharray="283"
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              strokeWidth="6"
            />
          </svg>
          <div className="absolute text-center">
            <div className="font-display text-6xl font-bold tracking-tight text-primary md:text-7xl">{formatTimer(remainingSeconds)}</div>
            <div className="mt-3 font-mono text-sm uppercase tracking-widest text-primary-fixed-dim">
              {activeSession?.isRunning ? 'Remaining' : activeSession ? 'Paused' : 'Ready'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-gutter">
          <button
            type="button"
            onClick={resetSession}
            disabled={!activeSession}
            className="grid h-12 w-12 place-items-center rounded-full bg-surface-container text-on-surface-variant transition hover:text-on-surface disabled:opacity-40"
            aria-label="Reset timer"
          >
            <Icon name="restart_alt" className="text-2xl" />
          </button>
          <button
            type="button"
            onClick={handlePrimary}
            disabled={!selectedTask}
            className="grid h-20 w-20 place-items-center rounded-full bg-primary-fixed-dim text-on-primary-fixed warm-glow transition hover:bg-primary-fixed active:scale-95 disabled:opacity-50"
            aria-label={activeSession?.isRunning ? 'Pause timer' : 'Start timer'}
          >
            <Icon name={activeSession?.isRunning ? 'pause' : 'play_arrow'} filled className="text-4xl" />
          </button>
          <button
            type="button"
            onClick={requestFinish}
            disabled={!activeSession}
            className="grid h-12 w-12 place-items-center rounded-full bg-surface-container text-on-surface-variant transition hover:text-on-surface disabled:opacity-40"
            aria-label="End session"
          >
            <Icon name="stop" className="text-2xl" />
          </button>
        </div>

        {activeSession?.isRunning && (
          <button
            type="button"
            onClick={logDistraction}
            className="relative flex items-center gap-3 rounded-xl border border-outline-variant/40 bg-surface-container-high px-6 py-3 transition hover:border-outline active:scale-[0.98]"
          >
            <Icon name="edit_note" className="text-outline" />
            <span className="font-mono text-sm text-on-surface-variant">Log Distraction</span>
            <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border-2 border-background bg-error-container font-mono text-xs text-on-error-container">
              {activeSession.distractionCount}
            </span>
          </button>
        )}
      </motion.div>

      {modalOpen && (
        <Modal title={progress >= 1 ? 'Session Complete' : 'End Session?'}>
          <div className="space-y-5">
            <p className="text-on-surface-variant">
              Log this session with {Math.max(1, Math.ceil(elapsedSeconds / 60))} focused minute{Math.ceil(elapsedSeconds / 60) === 1 ? '' : 's'}.
            </p>
            <label className="flex items-center gap-3 rounded-lg bg-surface-container p-3">
              <input type="checkbox" checked={markTaskDone} onChange={(event) => setTaskDoneChoice(event.target.checked)} className="h-5 w-5 rounded text-primary" />
              <span>Mark task complete</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTookBreak(true)}
                className={`rounded-lg border px-4 py-3 font-semibold ${tookBreak ? 'border-primary bg-primary-fixed text-primary' : 'border-outline-variant bg-white'}`}
              >
                Took Break
              </button>
              <button
                type="button"
                onClick={() => setTookBreak(false)}
                className={`rounded-lg border px-4 py-3 font-semibold ${!tookBreak ? 'border-primary bg-primary-fixed text-primary' : 'border-outline-variant bg-white'}`}
              >
                Skipped
              </button>
            </div>
            <div className="flex justify-end gap-3">
              {!activeSession?.awaitingCompletion && (
                <button type="button" onClick={() => setFinishOpen(false)} className="rounded-lg border border-outline-variant px-4 py-2 font-semibold">
                  Cancel
                </button>
              )}
              <button type="button" onClick={complete} className="rounded-lg bg-primary-fixed-dim px-5 py-2 font-bold text-black">
                Log Session
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
