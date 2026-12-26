import type { CardSchedule, RecallRating } from './types';

const QUALITY: Record<RecallRating, number> = {
  again: 1,
  difficult: 3,
  good: 4,
  easy: 5,
};

export function emptySchedule(cardId: string, nowIso: string): CardSchedule {
  return {
    cardId,
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueAt: nowIso,
    lastReviewedAt: null,
    lastRating: null,
  };
}

/**
 * SM-2 variant.
 * Again maps to quality 1 and resets the interval to 1 day.
 * Difficult, Good, and Easy map to qualities 3, 4, and 5.
 * This schedules revisits. It does not guarantee retention.
 */
export function scheduleReview(schedule: CardSchedule, rating: RecallRating, now: Date): CardSchedule {
  const quality = QUALITY[rating];
  let ease = schedule.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (ease < 1.3) ease = 1.3;

  let repetitions = schedule.repetitions;
  let intervalDays = schedule.intervalDays;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * ease));
    repetitions += 1;
  }

  const due = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);
  return {
    cardId: schedule.cardId,
    ease: Math.round(ease * 100) / 100,
    intervalDays,
    repetitions,
    dueAt: due.toISOString(),
    lastReviewedAt: now.toISOString(),
    lastRating: rating,
  };
}

export function isDue(schedule: CardSchedule, nowIso: string): boolean {
  return Date.parse(schedule.dueAt) <= Date.parse(nowIso);
}

export function isOverdue(schedule: CardSchedule, nowIso: string): boolean {
  return Date.parse(schedule.dueAt) < Date.parse(nowIso) - 24 * 60 * 60 * 1000;
}
