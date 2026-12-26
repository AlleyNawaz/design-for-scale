import { lessonIdFromExerciseId, structuredExerciseCount } from './exercises';
import type { CatalogLesson, ExerciseAnalytics, LearnerEvidence } from './types';

export function calculateExerciseAnalytics(
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): ExerciseAnalytics & { lessonsWithExercise: number; unmatchedMarks: number } {
  const publishedIds = new Set(catalog.filter((lesson) => lesson.published).map((lesson) => lesson.id));
  const structuredMarks = evidence.completedExercises.filter((id) => {
    const lessonId = lessonIdFromExerciseId(id);
    return lessonId !== null && publishedIds.has(lessonId);
  });
  const unmatchedMarks = evidence.completedExercises.length - structuredMarks.length;
  const lessonsWithExercise = new Set(
    structuredMarks.map((id) => lessonIdFromExerciseId(id)).filter((id): id is string => Boolean(id)),
  ).size;

  return {
    markedCompleteCount: structuredExerciseCount(evidence.completedExercises),
    evidenceKind: 'self_reported',
    note: 'Exercise marks are self-reported. They are not auto-graded, locally executed as production code, or server-executed.',
    lessonsWithExercise,
    unmatchedMarks,
  };
}
