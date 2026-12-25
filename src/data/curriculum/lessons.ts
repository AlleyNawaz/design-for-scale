import { FOUNDATIONS_LESSONS } from './lessons-foundations';
import { SYSTEMS_LESSONS } from './lessons-systems';
import type { Lesson } from './types';

export const ALL_LESSONS: Lesson[] = [...FOUNDATIONS_LESSONS, ...SYSTEMS_LESSONS];

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson]),
);

export function getLessonById(id: string | null | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSON_MAP[id];
}
