import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Icon from '../components/Icon';
import { useFocusFlowStore } from '../store/useFocusFlowStore';
import { addDays, formatMinutes, todayKey } from '../lib/date';
import { getInsight } from '../lib/insights';

function getLastSevenDays(logs) {
  const today = todayKey();
  return Array.from({ length: 7 }).map((_, index) => {
    const date = addDays(today, index - 6);
    const label = new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });
    return {
      date,
      label,
      minutes: logs[date]?.totalStudyMinutes || 0,
      score: logs[date]?.focusScore || 0,
    };
  });
}

function Segments({ filled }) {
  return (
    <div className="mt-6 flex h-2 gap-[2px]">
      {Array.from({ length: 10 }).map((_, index) => (
        <div
          key={index}
          className={`flex-1 ${index === 0 ? 'rounded-l-sm' : ''} ${index === 9 ? 'rounded-r-sm' : ''} ${
            index < filled ? 'bg-primary-fixed-dim' : 'bg-surface-container-highest'
          }`}
        />
      ))}
    </div>
  );
}

function StatCard({ title, icon, value, detail, filled = 0 }) {
  return (
    <div className="stat-card rounded-2xl p-stack-md text-white">
      <div className="relative z-10 flex justify-between">
        <span className="font-mono text-sm text-secondary">{title}</span>
        <Icon name={icon} className="text-primary-fixed-dim opacity-80" />
      </div>
      <div className="relative z-10 mt-5 font-mono text-4xl font-bold tracking-tight text-primary-fixed-dim">
        {value}
        {detail && <span className="ml-2 text-lg text-secondary">{detail}</span>}
      </div>
      <div className="relative z-10"><Segments filled={filled} /></div>
    </div>
  );
}

export default function Summary() {
  const dailyLogs = useFocusFlowStore((state) => state.dailyLogs);
  const todayLog = dailyLogs[todayKey()] || {
    sessions: [],
    totalStudyMinutes: 0,
    totalDistractions: 0,
    tasksCompleted: 0,
    tasksPlanned: 0,
    focusScore: 0,
  };
  const insight = getInsight(todayLog);
  const chartData = getLastSevenDays(dailyLogs);
  const plannedMinutes = todayLog.sessions.reduce((sum, session) => sum + session.plannedMinutes, 0);
  const studyFilled = plannedMinutes > 0 ? Math.round((todayLog.totalStudyMinutes / plannedMinutes) * 10) : 0;
  const taskFilled = todayLog.tasksPlanned > 0 ? Math.round((todayLog.tasksCompleted / todayLog.tasksPlanned) * 10) : 0;
  const interruptionFilled = Math.max(0, 10 - todayLog.totalDistractions);
  const scoreLabel = todayLog.focusScore >= 80 ? 'Excellent' : todayLog.focusScore >= 60 ? 'Strong' : todayLog.focusScore >= 35 ? 'Building' : 'Starting';

  return (
    <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-gutter pb-28 md:grid-cols-12 md:pb-0">
      <div className="hidden items-end justify-between border-b border-[#e2d8cc] pb-stack-md md:col-span-12 md:flex">
        <h1 className="font-display text-6xl font-bold text-primary-fixed-dim">Performance Summary</h1>
        <p className="font-mono text-sm font-bold uppercase tracking-[0.35em] text-on-surface-variant">Today's Audit</p>
      </div>

      <div className="flex flex-col gap-gutter md:col-span-8">
        <div className="grid grid-cols-1 gap-gutter sm:grid-cols-3">
          <StatCard title="Focus Time" icon="schedule" value={formatMinutes(todayLog.totalStudyMinutes)} filled={studyFilled} />
          <StatCard title="Tasks Completed" icon="task_alt" value={todayLog.tasksCompleted} detail={`/ ${todayLog.tasksPlanned}`} filled={taskFilled} />
          <StatCard title="Interruptions" icon="notifications_paused" value={todayLog.totalDistractions} filled={interruptionFilled} />
        </div>

        <section className="app-card min-h-[360px] rounded-2xl p-stack-md">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-mono text-sm text-on-surface-variant">7-Day Focus Trend</h3>
            <div className="rounded bg-surface-container-highest px-3 py-1 font-mono text-xs font-bold text-on-surface">W</div>
          </div>
          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: 4, right: 8, top: 12, bottom: 0 }}>
                <defs>
                  <linearGradient id="focusGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#00dce5" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#00dce5" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#605850', fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#605850', fontSize: 12 }} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  contentStyle={{ background: '#1a1d23', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }}
                  formatter={(value) => [`${value} min`, 'Study time']}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke="#00dce5"
                  strokeWidth={5}
                  fill="url(#focusGradient)"
                  dot={{ r: 5, fill: '#1a1d23', stroke: '#00dce5', strokeWidth: 4 }}
                  activeDot={{ r: 7 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="flex flex-col gap-gutter md:col-span-4">
        <section className="app-card grid min-h-[420px] place-items-center rounded-3xl p-stack-lg">
          <div className="text-center">
            <h3 className="mb-8 font-mono text-sm font-bold uppercase tracking-widest text-on-surface">Daily Focus Score</h3>
            <div className="relative mx-auto grid aspect-square w-full max-w-[260px] place-items-center rounded-full border border-white/10 bg-surface-container/40 cyan-glow">
              <svg className="h-[90%] w-[90%] -rotate-90" viewBox="0 0 36 36">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="rgba(0,220,229,0.12)"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#00dce5"
                  strokeDasharray={`${todayLog.focusScore}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-6xl font-bold text-primary">{todayLog.focusScore}</span>
                <span className="mt-1 font-mono text-xs uppercase tracking-widest text-primary-fixed-dim">{scoreLabel}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="stat-card rounded-2xl border-l-4 border-l-secondary-fixed-dim p-stack-md text-white">
          <div className="relative z-10 mb-3 flex items-center gap-3">
            <Icon name="lightbulb" filled className="text-secondary-fixed-dim" />
            <h4 className="font-mono text-sm text-on-surface-variant">Insight of the Day</h4>
          </div>
          <p className="relative z-10 text-lg leading-8 text-secondary-fixed-dim">{insight.message}</p>
        </section>
      </div>
    </div>
  );
}
