import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '../components/Icon';
import { useFocusFlowStore } from '../store/useFocusFlowStore';
import { formatMinutes, todayKey } from '../lib/date';

const subjectColors = ['#00dce5', '#d1bcff', '#ffb1c3', '#f0a878', '#cec6be'];

function TaskForm() {
  const addTask = useFocusFlowStore((state) => state.addTask);
  const [title, setTitle] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(25);
  const [subject, setSubject] = useState('');

  const submit = (event) => {
    event.preventDefault();
    addTask({ title, estimatedMinutes, subject });
    setTitle('');
    setEstimatedMinutes(25);
    setSubject('');
  };

  return (
    <form onSubmit={submit} className="grid gap-3 border-t border-white/10 p-stack-md sm:grid-cols-[1fr_96px_150px_auto]">
      <div className="relative">
        <Icon name="add" className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="h-12 w-full rounded-lg border border-white/10 bg-surface-container pl-12 pr-4 text-on-surface outline-none transition placeholder:text-on-surface-variant/55 focus:border-primary-fixed-dim focus:ring-2 focus:ring-primary-fixed-dim/30"
          placeholder="Add new task..."
        />
      </div>
      <input
        type="number"
        min="1"
        value={estimatedMinutes}
        onChange={(event) => setEstimatedMinutes(event.target.value)}
        className="h-12 rounded-lg border border-white/10 bg-surface-container px-3 text-on-surface outline-none focus:border-primary-fixed-dim focus:ring-2 focus:ring-primary-fixed-dim/30"
        aria-label="Estimated minutes"
      />
      <input
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        className="h-12 rounded-lg border border-white/10 bg-surface-container px-3 text-on-surface outline-none placeholder:text-on-surface-variant/55 focus:border-primary-fixed-dim focus:ring-2 focus:ring-primary-fixed-dim/30"
        placeholder="Subject"
      />
      <button
        type="submit"
        className="h-12 rounded-lg bg-primary-fixed-dim px-5 font-bold text-black transition hover:bg-primary-fixed active:scale-[0.98]"
      >
        Save
      </button>
    </form>
  );
}

function TaskRow({ task }) {
  const selectedTaskId = useFocusFlowStore((state) => state.selectedTaskId);
  const selectTask = useFocusFlowStore((state) => state.selectTask);
  const toggleTask = useFocusFlowStore((state) => state.toggleTask);
  const updateTask = useFocusFlowStore((state) => state.updateTask);
  const deleteTask = useFocusFlowStore((state) => state.deleteTask);
  const startSession = useFocusFlowStore((state) => state.startSession);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: task.title,
    estimatedMinutes: task.estimatedMinutes,
    subject: task.subject,
  });

  const active = selectedTaskId === task.id;

  const save = () => {
    updateTask(task.id, draft);
    setEditing(false);
  };

  return (
    <motion.div
      layout
      className={`rounded-lg border p-4 transition ${
        task.completed
          ? 'border-transparent bg-white/28 opacity-60'
          : active
            ? 'border-primary-fixed-dim/70 bg-surface-container shadow-[0_0_18px_rgba(240,168,120,0.18)]'
            : 'border-transparent bg-surface-container hover:border-white/20'
      }`}
    >
      {editing ? (
        <div className="grid gap-3 sm:grid-cols-[1fr_96px_140px_auto]">
          <input
            value={draft.title}
            onChange={(event) => setDraft((value) => ({ ...value, title: event.target.value }))}
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 outline-none focus:border-primary"
          />
          <input
            type="number"
            min="1"
            value={draft.estimatedMinutes}
            onChange={(event) => setDraft((value) => ({ ...value, estimatedMinutes: event.target.value }))}
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 outline-none focus:border-primary"
          />
          <input
            value={draft.subject}
            onChange={(event) => setDraft((value) => ({ ...value, subject: event.target.value }))}
            className="rounded-lg border border-outline-variant bg-white px-3 py-2 outline-none focus:border-primary"
          />
          <button type="button" onClick={save} className="rounded-lg bg-primary-fixed-dim px-4 py-2 font-bold text-black">
            Save
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-stack-sm">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={(event) => toggleTask(task.id, event.target.checked)}
              className="h-5 w-5 rounded border-surface-variant text-primary-fixed-dim focus:ring-primary-fixed-dim"
            />
            <button
              type="button"
              onClick={() => selectTask(task.id)}
              className={`min-w-0 flex-1 text-left text-base ${task.completed ? 'line-through' : ''}`}
            >
              <span className="block truncate font-semibold">{task.title}</span>
              <span className="mt-1 block font-mono text-xs text-on-surface-variant">{task.subject}</span>
            </button>
          </label>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="flex items-center gap-2 font-mono text-sm text-on-surface-variant">
              <Icon name="schedule" className="text-base" />
              {task.estimatedMinutes}m
            </div>
            <button
              type="button"
              onClick={() => startSession(task.id)}
              className="rounded-full bg-primary-fixed-dim px-3 py-2 text-sm font-bold text-black transition hover:bg-primary-fixed"
            >
              Focus
            </button>
            <button type="button" onClick={() => setEditing(true)} className="grid h-9 w-9 place-items-center rounded-full bg-white/55 text-on-surface-variant hover:text-primary" aria-label="Edit task">
              <Icon name="edit" />
            </button>
            <button type="button" onClick={() => deleteTask(task.id)} className="grid h-9 w-9 place-items-center rounded-full bg-white/55 text-on-surface-variant hover:text-error" aria-label="Delete task">
              <Icon name="delete" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function SubjectMastery() {
  const subjectXp = useFocusFlowStore((state) => state.subjectXp);
  const tasks = useFocusFlowStore((state) => state.tasks);
  const subjects = useMemo(() => {
    const names = Array.from(new Set([...tasks.map((task) => task.subject), ...Object.keys(subjectXp)]));
    return names.length ? names : ['General'];
  }, [subjectXp, tasks]);

  return (
    <section className="app-card rounded-xl p-stack-md">
      <div className="flex items-end justify-between border-b border-white/10 pb-3">
        <h3 className="font-display text-3xl font-bold text-on-surface">Subject Mastery</h3>
        <span className="font-mono text-xs font-bold uppercase tracking-widest text-primary-fixed-dim">XP</span>
      </div>
      <div className="mt-5 flex flex-col gap-5">
        {subjects.slice(0, 5).map((subject, index) => {
          const xp = subjectXp[subject] || 0;
          const level = Math.max(1, Math.floor(xp / 60) + 1);
          const filled = Math.min(10, Math.floor((xp % 60) / 6));
          const color = subjectColors[index % subjectColors.length];
          return (
            <div key={subject}>
              <div className="mb-2 flex items-center justify-between font-mono text-sm">
                <span className="flex items-center gap-2 text-on-surface">
                  <span style={{ color }}><Icon name="auto_stories" className="text-base" /></span>
                  {subject}
                </span>
                <span className="text-on-surface-variant">Lvl {level}</span>
              </div>
              <div className="flex h-2 gap-[2px]">
                {Array.from({ length: 10 }).map((_, segment) => (
                  <div
                    key={segment}
                    className={`xp-segment ${segment < filled ? 'filled' : ''}`}
                    style={segment < filled ? { background: `linear-gradient(90deg, ${color}, #fbe8d8)` } : undefined}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const tasks = useFocusFlowStore((state) => state.tasks);
  const dailyLog = useFocusFlowStore((state) => state.dailyLogs[todayKey()]);
  const streak = useFocusFlowStore((state) => state.streak);
  const remaining = tasks.filter((task) => !task.completed).length;
  const progress = dailyLog?.totalStudyMinutes && dailyLog?.sessions?.length
    ? Math.min(1, dailyLog.totalStudyMinutes / dailyLog.sessions.reduce((sum, session) => sum + session.plannedMinutes, 0))
    : 0;

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter pb-28 md:grid-cols-12 md:pb-stack-lg">
      <div className="flex flex-col gap-gutter md:col-span-8">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="app-card relative flex items-center justify-between overflow-hidden rounded-xl p-stack-md"
        >
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary-fixed-dim/20 blur-3xl" />
          <div className="z-10 flex items-center gap-stack-md">
            <div className="grid h-16 w-16 place-items-center rounded-full border border-primary-fixed-dim/35 bg-surface-container-high warm-glow">
              <Icon name="local_fire_department" filled className="text-4xl text-primary-fixed-dim" />
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold text-on-surface">{streak.count} Day Streak</h2>
              <p className="mt-1 font-mono text-sm uppercase tracking-widest text-primary-fixed-dim">
                {streak.freezeTokens} Freeze Token{streak.freezeTokens === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <div className="hidden h-14 items-end gap-1 sm:flex">
            {[25, 42, 58, 75, 96].map((height) => (
              <div key={height} className="w-3 rounded-t bg-primary-fixed-dim/80" style={{ height: `${height}%` }} />
            ))}
          </div>
        </motion.section>

        <section className="app-card overflow-hidden rounded-xl">
          <div className="flex items-center justify-between border-b border-white/10 p-stack-md">
            <h3 className="font-display text-3xl font-bold text-on-surface">Today's Tasks</h3>
            <span className="rounded-full bg-surface-container-high px-4 py-2 font-mono text-sm text-on-surface-variant">
              {remaining} Remaining
            </span>
          </div>
          <div className="flex flex-col gap-unit p-stack-md">
            {tasks.length === 0 ? (
              <div className="rounded-lg bg-surface-container p-6 text-center text-on-surface-variant">
                Add your first task to begin a focus session.
              </div>
            ) : (
              tasks.map((task) => <TaskRow key={task.id} task={task} />)
            )}
          </div>
          <TaskForm />
        </section>
      </div>

      <div className="flex flex-col gap-gutter md:col-span-4">
        <SubjectMastery />
        <section className="app-card flex min-h-[280px] flex-col items-center justify-center overflow-hidden rounded-xl p-stack-md">
          <div className="relative grid h-56 w-56 place-items-center rounded-full border-[9px] border-surface-container-highest cyan-glow">
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(0,220,229,0.12)" strokeWidth="7" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#00dce5"
                strokeDasharray="283"
                strokeDashoffset={283 - 283 * progress}
                strokeLinecap="round"
                strokeWidth="7"
              />
            </svg>
            <div className="text-center">
              <span className="block font-display text-4xl font-bold text-on-surface">
                {formatMinutes(dailyLog?.totalStudyMinutes || 0)}
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-on-surface-variant">Deep Work Today</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
