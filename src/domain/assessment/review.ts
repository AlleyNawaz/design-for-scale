import type { QuestionOutcome } from './types';

export interface ReviewBuckets {
  incorrect: string[];
  unanswered: string[];
  repeatedMistakes: string[];
  solved: string[];
}

export function buildReviewBuckets(outcomes: QuestionOutcome[]): ReviewBuckets {
  const latest = new Map<string, QuestionOutcome>();
  const misses = new Map<string, number>();
  for (const outcome of outcomes) {
    const current = latest.get(outcome.questionId);
    if (!current || outcome.submittedAt >= current.submittedAt) latest.set(outcome.questionId, outcome);
    if (!outcome.correct && !outcome.unanswered) {
      misses.set(outcome.questionId, (misses.get(outcome.questionId) ?? 0) + 1);
    }
  }

  const incorrect: string[] = [];
  const unanswered: string[] = [];
  const repeatedMistakes: string[] = [];
  const solved: string[] = [];

  for (const [questionId, outcome] of latest.entries()) {
    if (outcome.unanswered) unanswered.push(questionId);
    else if (!outcome.correct) incorrect.push(questionId);
    else solved.push(questionId);
    if ((misses.get(questionId) ?? 0) >= 2) repeatedMistakes.push(questionId);
  }

  return {
    incorrect: incorrect.sort(),
    unanswered: unanswered.sort(),
    repeatedMistakes: repeatedMistakes.sort(),
    solved: solved.sort(),
  };
}
