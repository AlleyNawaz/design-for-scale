import type { AssessmentAttemptRecord, QuestionOutcome } from './types';

export interface AssessmentAnalytics {
  attemptCount: number;
  completionRate: number | null;
  accuracy: number | null;
  repeatedMistakeCount: number;
  hintUsageCount: number;
  topics: Array<{ topic: string; attempts: number; accuracy: number }>;
  note: string;
}

export function calculateAssessmentAnalytics(
  attempts: AssessmentAttemptRecord[],
  outcomes: QuestionOutcome[],
): AssessmentAnalytics {
  if (attempts.length === 0 && outcomes.length === 0) {
    return {
      attemptCount: 0,
      completionRate: null,
      accuracy: null,
      repeatedMistakeCount: 0,
      hintUsageCount: 0,
      topics: [],
      note: 'No scored assessment attempts yet. Lesson completion is not used as a substitute for assessment evidence.',
    };
  }

  const scored = outcomes.filter((item) => !item.unanswered);
  const accuracy =
    scored.length === 0 ? null : Math.round((scored.filter((item) => item.correct).length / scored.length) * 1000) / 10;

  const missMap = new Map<string, number>();
  for (const outcome of outcomes) {
    if (!outcome.correct && !outcome.unanswered) {
      missMap.set(outcome.questionId, (missMap.get(outcome.questionId) ?? 0) + 1);
    }
  }

  const topicMap = new Map<string, { attempts: number; correct: number }>();
  for (const outcome of scored) {
    const current = topicMap.get(outcome.topic) ?? { attempts: 0, correct: 0 };
    current.attempts += 1;
    if (outcome.correct) current.correct += 1;
    topicMap.set(outcome.topic, current);
  }

  return {
    attemptCount: attempts.length,
    completionRate: null,
    accuracy,
    repeatedMistakeCount: [...missMap.values()].filter((count) => count >= 2).length,
    hintUsageCount: attempts.reduce((sum, attempt) => sum + (attempt.hintCount ?? 0), 0),
    topics: [...topicMap.entries()].map(([topic, stats]) => ({
      topic,
      attempts: stats.attempts,
      accuracy: Math.round((stats.correct / stats.attempts) * 1000) / 10,
    })),
    note: 'Accuracy uses scored question outcomes. A completed quiz is practice activity, not proof of mastery.',
  };
}
