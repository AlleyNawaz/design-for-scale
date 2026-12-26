import type { StudySession } from './types';

export const IDLE_TIMEOUT_MS = 5 * 60 * 1000;

export function sessionActiveMinutes(sessions: StudySession[]): number {
  const totalMs = sessions.reduce((sum, session) => sum + Math.max(0, session.activeMs), 0);
  return Math.round(totalMs / 60000);
}

export function todayActiveMinutes(sessions: StudySession[], todayKey: string, dateKeyFn: (iso: string) => string): number {
  const totalMs = sessions
    .filter((session) => dateKeyFn(session.startedAt) === todayKey)
    .reduce((sum, session) => sum + Math.max(0, session.activeMs), 0);
  return Math.round(totalMs / 60000);
}

export function clampActiveMs(activeMs: number, startedAt: string, endedAt: string): number {
  const start = Date.parse(startedAt);
  const end = Date.parse(endedAt);
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  const wall = end - start;
  return Math.max(0, Math.min(activeMs, wall));
}
