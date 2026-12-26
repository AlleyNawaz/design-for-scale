import { exerciseCompletedForLesson } from './exercises';
import { hydrateQuizAttempts, latestAttemptByLesson } from './quiz-analytics';
import { uniquePublishedLessons } from './progress-engine';
import type {
  CatalogLesson,
  LearnerEvidence,
  MasteryConfidence,
  MasteryState,
  TopicMastery,
} from './types';

function confidenceFor(attempts: number, exerciseCompleted: boolean): MasteryConfidence {
  if (attempts <= 0 && !exerciseCompleted) return 'none';
  if (attempts >= 3) return 'high';
  if (attempts >= 2 || (attempts >= 1 && exerciseCompleted)) return 'medium';
  return 'low';
}

/**
 * Mastery is estimated from assessment evidence, never from lesson completion alone.
 * One successful quiz is not treated as proficiency.
 */
export function estimateTopicMastery(
  catalog: CatalogLesson[],
  evidence: LearnerEvidence,
): TopicMastery[] {
  const published = uniquePublishedLessons(catalog);
  const attempts = hydrateQuizAttempts(evidence.progress, evidence.quizAttempts);
  const latest = latestAttemptByLesson(attempts);

  return published.map((lesson) => {
    const lessonAttempts = attempts.filter((attempt) => attempt.lessonId === lesson.id);
    const latestAttempt = latest[lesson.id] ?? null;
    const bestScorePct =
      lessonAttempts.length === 0
        ? evidence.progress[lesson.id]?.bestQuizPct ?? null
        : Math.max(...lessonAttempts.map((attempt) => attempt.scorePct));
    const exerciseCompleted = exerciseCompletedForLesson(lesson.id, evidence.completedExercises);
    const quizAttempts = Math.max(lessonAttempts.length, evidence.progress[lesson.id]?.attempts ?? 0);
    const latestScorePct = latestAttempt?.scorePct ?? evidence.progress[lesson.id]?.bestQuizPct ?? null;
    const lastAssessedAt = latestAttempt?.submittedAt ?? null;

    let state: MasteryState = 'not_assessed';
    let explanation = 'No quiz or exercise evidence yet. Completion alone is not treated as understanding.';

    if (quizAttempts === 0 && !exerciseCompleted) {
      state = 'not_assessed';
    } else if (latestScorePct !== null && latestScorePct < 60) {
      state = 'needs_practice';
      explanation = `Latest quiz score is ${Math.round(latestScorePct)}%. This topic may need another review.`;
    } else if (latestScorePct !== null && latestScorePct < 80) {
      state = 'developing';
      explanation = `Latest quiz score is ${Math.round(latestScorePct)}%. Understanding is developing.`;
    } else if (quizAttempts <= 1) {
      state = 'developing';
      explanation =
        latestScorePct === null
          ? 'An exercise was marked done, but no quiz score is recorded yet.'
          : `One quiz attempt scored ${Math.round(latestScorePct)}%. A single success is not treated as proficiency.`;
    } else if (latestScorePct !== null && latestScorePct >= 90 && quizAttempts >= 2) {
      state = 'strong';
      explanation = `Latest quiz score is ${Math.round(latestScorePct)}% across ${quizAttempts} attempts.`;
    } else if (latestScorePct !== null && latestScorePct >= 80 && quizAttempts >= 2) {
      state = 'proficient';
      explanation = `Latest quiz score is ${Math.round(latestScorePct)}% with repeated attempts.`;
    } else {
      state = 'developing';
      explanation = 'Some practice evidence exists, but it is not yet enough for a stronger estimate.';
    }

    return {
      lessonId: lesson.id,
      title: lesson.title,
      courseId: lesson.courseId,
      state,
      confidence: confidenceFor(quizAttempts, exerciseCompleted),
      quizAttempts,
      latestScorePct,
      bestScorePct,
      exerciseCompleted,
      lastAssessedAt,
      explanation,
    };
  });
}

export function masteryDistribution(mastery: TopicMastery[]): Record<MasteryState, number> {
  const counts: Record<MasteryState, number> = {
    not_assessed: 0,
    needs_practice: 0,
    developing: 0,
    proficient: 0,
    strong: 0,
  };
  for (const item of mastery) counts[item.state] += 1;
  return counts;
}
