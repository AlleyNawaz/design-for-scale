import type {
  CatalogLesson,
  LearnerEvidence,
  LessonProgressEvidence,
  QuizAnalytics,
  QuizAttemptEvidence,
} from './types';
import { uniquePublishedLessons } from './progress-engine';

/**
 * Reconstruct at most one aggregate attempt from legacy bestQuizPct.
 * This does not invent a sequence of historical scores.
 */
export function hydrateQuizAttempts(
  progress: Record<string, LessonProgressEvidence>,
  quizAttempts: QuizAttemptEvidence[],
): QuizAttemptEvidence[] {
  if (quizAttempts.length > 0) return [...quizAttempts].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const reconstructed: QuizAttemptEvidence[] = [];
  for (const record of Object.values(progress)) {
    if (record.attempts <= 0 || record.bestQuizPct === null) continue;
    reconstructed.push({
      id: `legacy-${record.lessonId}`,
      lessonId: record.lessonId,
      scorePct: record.bestQuizPct,
      correctCount: null,
      totalCount: null,
      submittedAt: record.lastViewedAt,
      reconstructed: true,
    });
  }
  return reconstructed.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export function latestAttemptByLesson(
  attempts: QuizAttemptEvidence[],
): Record<string, QuizAttemptEvidence> {
  const latest: Record<string, QuizAttemptEvidence> = {};
  for (const attempt of attempts) {
    const current = latest[attempt.lessonId];
    if (!current || attempt.submittedAt > current.submittedAt) latest[attempt.lessonId] = attempt;
  }
  return latest;
}

export function bestScoreByLesson(attempts: QuizAttemptEvidence[]): Record<string, number> {
  const best: Record<string, number> = {};
  for (const attempt of attempts) {
    best[attempt.lessonId] = Math.max(best[attempt.lessonId] ?? 0, attempt.scorePct);
  }
  return best;
}

export function calculateQuizAnalytics(
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): QuizAnalytics {
  const published = uniquePublishedLessons(catalog);
  const publishedIds = new Set(published.map((lesson) => lesson.id));
  const attempts = hydrateQuizAttempts(evidence.progress, evidence.quizAttempts).filter((attempt) =>
    publishedIds.has(attempt.lessonId),
  );
  const latest = latestAttemptByLesson(attempts);
  const best = bestScoreByLesson(attempts);
  const latestScores = Object.values(latest).map((attempt) => attempt.scorePct);
  const bestScores = Object.values(best);
  const byCourseMap = new Map<string, { title: string; scores: number[]; attempts: number }>();

  for (const lesson of published) {
    const course = byCourseMap.get(lesson.courseId) ?? {
      title: lesson.courseTitle,
      scores: [],
      attempts: 0,
    };
    const lessonAttempts = attempts.filter((attempt) => attempt.lessonId === lesson.id);
    course.attempts += lessonAttempts.length;
    if (latest[lesson.id]) course.scores.push(latest[lesson.id].scorePct);
    byCourseMap.set(lesson.courseId, course);
  }

  const average = (values: number[]) =>
    values.length === 0 ? null : Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;

  let confidenceNote = 'No quiz attempts yet. Accuracy is not estimated without evidence.';
  if (attempts.length === 1) {
    confidenceNote = 'Only one quiz attempt is recorded. Treat this as a first signal, not a stable accuracy rate.';
  } else if (attempts.length > 1 && attempts.length < 5) {
    confidenceNote = 'A small number of attempts is recorded. Accuracy can still change quickly.';
  } else if (attempts.length >= 5) {
    confidenceNote = 'Accuracy uses recorded attempts only. Latest scores and best scores are shown separately.';
  }

  return {
    attemptCount: attempts.length,
    lessonCount: Object.keys(latest).length,
    averageLatestPct: average(latestScores),
    averageBestPct: average(bestScores),
    recentAttempts: attempts.slice(0, 8),
    byCourse: [...byCourseMap.entries()]
      .filter(([, value]) => value.attempts > 0)
      .map(([courseId, value]) => ({
        courseId,
        title: value.title,
        attempts: value.attempts,
        averageLatestPct: average(value.scores),
      })),
    confidenceNote,
  };
}
