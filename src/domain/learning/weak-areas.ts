import { estimateTopicMastery } from './mastery-engine';
import type { CatalogLesson, LearnerEvidence, WeakArea } from './types';

/**
 * A topic is weak only when assessment evidence exists and the latest score is below 80.
 * Unassessed topics are omitted.
 */
export function identifyWeakAreas(catalog: CatalogLesson[], evidence: LearnerEvidence): WeakArea[] {
  return estimateTopicMastery(catalog, evidence)
    .filter((item) => item.state === 'needs_practice' || (item.latestScorePct !== null && item.latestScorePct < 80 && item.quizAttempts > 0))
    .sort((a, b) => (a.latestScorePct ?? 0) - (b.latestScorePct ?? 0))
    .map((item) => ({
      lessonId: item.lessonId,
      title: item.title,
      courseId: item.courseId,
      reason:
        item.quizAttempts > 1
          ? 'You have answered several questions incorrectly in this area.'
          : 'This topic may need another review.',
      evidence: `Latest recorded quiz score ${Math.round(item.latestScorePct ?? 0)}% across ${item.quizAttempts} attempt${item.quizAttempts === 1 ? '' : 's'}. Confidence: ${item.confidence}.`,
      suggestedAction: 'Re-read the lesson, then try the knowledge check again. The practice exercise is useful before moving on.',
      latestScorePct: item.latestScorePct ?? 0,
      attempts: item.quizAttempts,
    }));
}
