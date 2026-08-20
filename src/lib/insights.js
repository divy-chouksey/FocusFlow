import { percentOfDayElapsed } from './date';

export function getInsight(log, now = new Date()) {
  const sessions = log.sessions || [];
  const totalSessions = sessions.length;
  const distractions = log.totalDistractions || 0;
  const breaksSkipped = sessions.reduce((sum, session) => sum + (session.breaksSkipped || 0), 0);
  const abandonedCount = sessions.filter((session) => session.abandonedEarly).length;
  const tasksRatio = log.tasksPlanned > 0 ? log.tasksCompleted / log.tasksPlanned : 0;

  if (totalSessions > 0 && distractions / totalSessions > 3) {
    return {
      id: 'shorter-sessions',
      tone: 'coach',
      message: "Try 15-20 min sessions instead of 25+ - you're getting distracted often today.",
    };
  }

  if (totalSessions > 0 && breaksSkipped / totalSessions > 0.5) {
    return {
      id: 'take-breaks',
      tone: 'rest',
      message: 'Take the scheduled breaks today. Your brain is doing real work and needs recovery windows.',
    };
  }

  if (abandonedCount >= 2) {
    return {
      id: 'reduce-load',
      tone: 'coach',
      message: 'Reduce planned session duration or trim the task load so the next session feels winnable.',
    };
  }

  if ((log.focusScore || 0) >= 80) {
    return {
      id: 'high-score',
      tone: 'celebrate',
      message: 'Excellent focus today. You crossed the 80-point threshold and earned the victory lap.',
    };
  }

  if (log.tasksPlanned > 0 && tasksRatio < 0.3 && percentOfDayElapsed(now) > 0.6) {
    return {
      id: 'reprioritize',
      tone: 'coach',
      message: 'Re-prioritize the remaining tasks and protect the one that matters most before the day closes.',
    };
  }

  return {
    id: 'steady',
    tone: 'neutral',
    message: 'Stay steady. One focused session is enough to shift the shape of the day.',
  };
}
