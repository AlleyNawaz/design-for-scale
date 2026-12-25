import { FOUNDATIONS_ENRICHMENTS, type LessonEnrichment } from './enrichments-foundations';
import { SYSTEMS_ENRICHMENTS } from './enrichments-systems';
import { FOUNDATIONS_LESSONS } from './lessons-foundations';
import { SYSTEMS_LESSONS } from './lessons-systems';
import type { Lesson } from './types';

const ALL_ENRICHMENTS: Record<string, LessonEnrichment> = {
  ...FOUNDATIONS_ENRICHMENTS,
  ...SYSTEMS_ENRICHMENTS,
};

function mergeLesson(lesson: Lesson): Lesson {
  const enrich = ALL_ENRICHMENTS[lesson.id];
  if (!enrich) return { ...lesson, status: lesson.status ?? 'draft' };

  return {
    ...lesson,
    status: 'published',
    diagramId: enrich.diagramId,
    workedExample: enrich.workedExample,
    practicalExample: {
      ...lesson.practicalExample,
      expectedOutput: enrich.expectedOutput,
    },
    misconceptions: enrich.misconceptions,
    commonMistakes: enrich.commonMistakes,
    exercises: enrich.exercises,
    quiz: [...lesson.quiz, ...enrich.extraQuiz],
    interviewQuestions: [...lesson.interviewQuestions, ...enrich.extraInterviews],
    references: [...lesson.references, ...(enrich.extraReferences ?? [])],
  };
}

export const ALL_LESSONS: Lesson[] = [
  ...FOUNDATIONS_LESSONS,
  ...SYSTEMS_LESSONS,
].map(mergeLesson);

export const LESSON_MAP: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson]),
);

export function getLessonById(id: string | null | undefined): Lesson | undefined {
  if (!id) return undefined;
  return LESSON_MAP[id];
}
