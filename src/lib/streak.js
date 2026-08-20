import { addDays, daysBetween } from './date';

export function hasCompletedSession(log) {
  return (log?.sessions || []).some((session) => !session.abandonedEarly && session.actualMinutes > 0);
}

export function recalculateStreak(dailyLogs, today) {
  let count = 0;
  let freezesSpent = 0;
  let freezeTokens = Math.floor(count / 7);
  const activeDates = Object.values(dailyLogs)
    .filter(hasCompletedSession)
    .map((log) => log.date)
    .sort();

  if (activeDates.length === 0) {
    return { count: 0, freezeTokens: 0, lastActiveDate: null };
  }

  const lastActiveDate = activeDates[activeDates.length - 1];
  const distanceFromToday = daysBetween(lastActiveDate, today);
  let cursor = distanceFromToday === 0 ? today : lastActiveDate;

  while (true) {
    const log = dailyLogs[cursor];
    if (hasCompletedSession(log)) {
      count += 1;
      freezeTokens = Math.floor(count / 7) - freezesSpent;
      cursor = addDays(cursor, -1);
      continue;
    }

    if (count >= 7 && freezeTokens > 0) {
      freezesSpent += 1;
      freezeTokens -= 1;
      cursor = addDays(cursor, -1);
      continue;
    }

    break;
  }

  return {
    count,
    freezeTokens: Math.max(0, Math.floor(count / 7) - freezesSpent),
    lastActiveDate,
  };
}
