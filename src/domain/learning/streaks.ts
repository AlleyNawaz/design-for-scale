import { addLocalDays, localDateKey } from './time';
import type { StreakSummary } from './types';

export function uniqueSortedDays(days: string[]): string[] {
  return [...new Set(days.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)))].sort();
}

/**
 * A streak counts consecutive local calendar days with qualifying activity.
 * If today has no qualifying activity yet, yesterday can still keep the streak alive.
 */
export function calculateStreak(
  qualifyingDays: string[],
  now = new Date(),
  timeZone?: string,
): StreakSummary {
  const days = uniqueSortedDays(qualifyingDays);
  const today = localDateKey(now, timeZone);
  const set = new Set(days);
  const todayQualified = set.has(today);
  let cursor = todayQualified ? today : addLocalDays(today, -1);
  let current = 0;
  while (cursor && set.has(cursor)) {
    current += 1;
    cursor = addLocalDays(cursor, -1);
  }

  return {
    current,
    qualifyingDays: days,
    todayQualified,
    explanation:
      current === 0
        ? 'A streak starts after a lesson completion, quiz attempt, exercise mark, or revision. Opening a page is not enough.'
        : `Current streak is ${current} local day${current === 1 ? '' : 's'} with qualifying learning activity.`,
  };
}

export function inferQualifyingDaysFromProgress(
  existingDays: string[],
  completedAtValues: Array<string | null>,
  quizTimestamps: string[],
  timeZone?: string,
): string[] {
  const days = new Set(uniqueSortedDays(existingDays));
  for (const value of completedAtValues) {
    if (!value) continue;
    const key = localDateKey(value, timeZone);
    if (key) days.add(key);
  }
  for (const value of quizTimestamps) {
    const key = localDateKey(value, timeZone);
    if (key) days.add(key);
  }
  return [...days].sort();
}
