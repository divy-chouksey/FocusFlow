export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function calculateFocusScore(log) {
  const sessions = log.sessions || [];
  const studyMinutesCompleted = log.totalStudyMinutes || 0;
  const studyMinutesPlanned = sessions.reduce((sum, session) => sum + (session.plannedMinutes || 0), 0);
  const totalSessionsToday = sessions.length;
  const sessionsCompletedWithoutAbandon = sessions.filter((session) => !session.abandonedEarly).length;

  const studyTerm = studyMinutesPlanned > 0
    ? Math.min((studyMinutesCompleted / studyMinutesPlanned) * 40, 40)
    : 0;
  const taskTerm = log.tasksPlanned > 0
    ? Math.min((log.tasksCompleted / log.tasksPlanned) * 30, 30)
    : 0;
  const distractionTerm = Math.max(0, 20 - (log.totalDistractions || 0) * 4);
  const completionTerm = totalSessionsToday > 0
    ? (sessionsCompletedWithoutAbandon / totalSessionsToday) * 10
    : 0;

  return Math.round(clamp(studyTerm + taskTerm + distractionTerm + completionTerm, 0, 100));
}

export function buildDailyLog(date, tasks, sessions) {
  const totalStudyMinutes = sessions.reduce((sum, session) => sum + (session.actualMinutes || 0), 0);
  const totalDistractions = sessions.reduce((sum, session) => sum + (session.distractionCount || 0), 0);
  const baseLog = {
    date,
    tasksPlanned: tasks.length,
    tasksCompleted: tasks.filter((task) => task.completed).length,
    totalStudyMinutes,
    totalDistractions,
    focusScore: 0,
    sessions,
  };

  return {
    ...baseLog,
    focusScore: calculateFocusScore(baseLog),
  };
}
