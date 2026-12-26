import { describe, expect, it } from 'vitest';
import { APPLIED_PRACTICE_QUESTIONS } from '@/data/assessment/applied-questions';
import { PRACTICE_CODING_CHALLENGES } from '@/data/assessment/coding-challenges';
import { selectAdaptiveQuestions } from '@/domain/assessment/adaptive';
import { calculateAssessmentAnalytics } from '@/domain/assessment/analytics';
import { evaluateCodingTrace } from '@/domain/assessment/coding';
import { evaluateQuestion, scoreAssessment } from '@/domain/assessment/evaluation';
import { isAnswerComplete } from '@/domain/assessment/types';
import {
  createQuizSession,
  restoreQuizSession,
  setSessionAnswer,
  submitQuizSession,
  unansweredQuestionIds,
} from '@/domain/assessment/quiz-session';
import { buildReviewBuckets } from '@/domain/assessment/review';
import { scoreSystemDesignSelfAssessment, submissionHasSubstance } from '@/domain/assessment/system-design';
import { validateAssessmentQuestions } from '@/domain/assessment/validation';
import type { AssessmentQuestion, QuestionOutcome } from '@/domain/assessment/types';

function outcome(partial: Partial<QuestionOutcome> & Pick<QuestionOutcome, 'questionId' | 'correct'>): QuestionOutcome {
  return {
    lessonId: 'LES-088',
    topic: 'Replication',
    difficulty: 'intermediate',
    unanswered: false,
    credit: partial.correct ? 1 : 0,
    assessmentId: 'practice',
    submittedAt: '2026-12-20T10:00:00.000Z',
    ...partial,
  };
}

describe('assessment evaluation', () => {
  it('scores single choice, unanswered, and small samples honestly', () => {
    const question = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-lb-1')!;
    expect(evaluateQuestion(question, { kind: 'choice', choiceIds: ['b'] }).correct).toBe(true);
    expect(evaluateQuestion(question, { kind: 'empty' }).unanswered).toBe(true);
    const score = scoreAssessment([question], { [question.id]: { kind: 'choice', choiceIds: ['a'] } });
    expect(score.correctCount).toBe(0);
    expect(score.incorrectCount).toBe(1);
    expect(score.smallSample).toBe(true);
  });

  it('gives partial credit for multiple select, ordering, and matching', () => {
    const multi = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-repl-roles-1')!;
    const partial = evaluateQuestion(multi, { kind: 'choice', choiceIds: ['a', 'b'] });
    expect(partial.credit).toBeGreaterThan(0);
    expect(partial.credit).toBeLessThan(1);

    const order = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-cache-aside-1')!;
    expect(evaluateQuestion(order, { kind: 'order', order: order.correctOrder }).correct).toBe(true);
    const almost = evaluateQuestion(order, { kind: 'order', order: ['lookup', 'fill', 'db', 'return'] });
    expect(almost.credit).toBeGreaterThan(0);
    expect(almost.correct).toBe(false);

    const matching = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-queue-delivery-1')!;
    expect(evaluateQuestion(matching, { kind: 'match', pairs: matching.correctMatches }).correct).toBe(true);
  });

  it('evaluates short answers and numerical tolerance', () => {
    const short = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-short-1')!;
    expect(evaluateQuestion(short, { kind: 'text', text: 'Stale Read' }).correct).toBe(true);
    const numeric = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-rate-limit-1')!;
    expect(evaluateQuestion(numeric, { kind: 'number', value: 0 }).correct).toBe(true);
    expect(evaluateQuestion(numeric, { kind: 'number', value: 2 }).correct).toBe(false);
  });

  it('treats an unconfirmed order and a partial match as unanswered', () => {
    const order = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-cache-aside-1')!;
    expect(isAnswerComplete(order, { kind: 'empty' })).toBe(false);
    expect(evaluateQuestion(order, { kind: 'empty' }).unanswered).toBe(true);
    expect(evaluateQuestion(order, { kind: 'order', order: order.correctOrder }).correct).toBe(true);

    const matching = APPLIED_PRACTICE_QUESTIONS.find((item) => item.id === 'ap-queue-delivery-1')!;
    const partial = evaluateQuestion(matching, { kind: 'match', pairs: { alo: 'dup' } });
    expect(partial.unanswered).toBe(true);
    expect(partial.credit).toBe(0);
  });
});

describe('quiz session recovery', () => {
  it('keeps unanswered questions visible and restores an active attempt', () => {
    const session = createQuizSession({
      assessmentId: 'demo',
      kind: 'practice',
      title: 'Demo',
      questionIds: ['q1', 'q2'],
    });
    const answered = setSessionAnswer(session, 'q1', { kind: 'choice', choiceIds: ['a'] });
    expect(unansweredQuestionIds(answered)).toEqual(['q2']);
    const restored = restoreQuizSession(answered, session);
    expect(restored.answers.q1).toEqual({ kind: 'choice', choiceIds: ['a'] });
    const submitted = submitQuizSession(answered);
    expect(restoreQuizSession(submitted, session).submittedAt).toBe(submitted.submittedAt);
    expect(restoreQuizSession(submitted, session).answers.q1).toEqual({ kind: 'choice', choiceIds: ['a'] });
  });
});

describe('adaptive selection', () => {
  const bank = APPLIED_PRACTICE_QUESTIONS;

  it('does not treat missing history as weakness', () => {
    const result = selectAdaptiveQuestions(bank, { outcomes: [], recentLessonIds: ['LES-088'] });
    expect(result.missingHistory).toBe(true);
    expect(result.usedEvidence).toBe(false);
    expect(result.reasons.join(' ')).toMatch(/Missing history is not treated as weak performance/);
    expect(result.questionIds.length).toBeGreaterThan(0);
    expect(result.questionIds.every((id) => bank.find((question) => question.id === id)?.lessonId === 'LES-088')).toBe(true);
  });

  it('uses repeated mistakes and explains the reason', () => {
    const outcomes = [
      outcome({ questionId: 'ap-repl-lag-1', correct: false, submittedAt: '2026-12-18T10:00:00.000Z' }),
      outcome({ questionId: 'ap-repl-lag-1', correct: false, submittedAt: '2026-12-19T10:00:00.000Z' }),
    ];
    const result = selectAdaptiveQuestions(bank, { outcomes, recentLessonIds: [] });
    expect(result.usedEvidence).toBe(true);
    expect(result.questionIds).toContain('ap-repl-lag-1');
    expect(result.reasons.some((reason) => /missed it 2 times/.test(reason))).toBe(true);
  });

  it('fills remaining slots from practiced topics before unrelated coverage', () => {
    const outcomes = [outcome({ questionId: 'ap-repl-lag-1', correct: false })];
    const result = selectAdaptiveQuestions(bank, { outcomes, recentLessonIds: [] });
    const selected = result.questionIds.map((id) => bank.find((question) => question.id === id)!);
    expect(selected[0]?.id).toBe('ap-repl-lag-1');
    expect(selected.some((question) => question.topic === 'Replication')).toBe(true);
    expect(result.reasons.join(' ')).not.toMatch(/weak performance/i);
  });

  it('recommends a harder question after consistent success', () => {
    const easy = { ...APPLIED_PRACTICE_QUESTIONS[0], id: 'easy-repl', difficulty: 'beginner' as const };
    const hard = { ...APPLIED_PRACTICE_QUESTIONS[0], id: 'hard-repl', difficulty: 'advanced' as const };
    const outcomes = [
      outcome({ questionId: 'easy-repl', correct: true, difficulty: 'beginner', submittedAt: '2026-12-18T10:00:00.000Z' }),
      outcome({ questionId: 'easy-repl', correct: true, difficulty: 'beginner', submittedAt: '2026-12-19T10:00:00.000Z' }),
    ];
    const result = selectAdaptiveQuestions([easy, hard], { outcomes, recentLessonIds: [] });
    expect(result.reasons.some((reason) => /harder challenge/i.test(reason))).toBe(true);
    expect(result.questionIds).toContain('hard-repl');
  });

  it('does not call a leftover easier question a harder challenge', () => {
    const outcomes = [
      outcome({ questionId: 'ap-repl-lag-1', correct: true, difficulty: 'intermediate', submittedAt: '2026-12-24T10:00:00.000Z' }),
      outcome({ questionId: 'ap-repl-roles-1', correct: true, difficulty: 'beginner', submittedAt: '2026-12-25T10:00:00.000Z' }),
    ];
    const result = selectAdaptiveQuestions(bank, { outcomes, recentLessonIds: [], nowIso: '2026-12-26T10:00:00.000Z' });
    expect(result.reasons.some((reason) => /harder challenge/i.test(reason))).toBe(false);
  });
});

describe('review, analytics, coding, and design', () => {
  it('separates incorrect, unanswered, repeated, and later solved questions', () => {
    const buckets = buildReviewBuckets([
      outcome({ questionId: 'q1', correct: false, submittedAt: '2026-12-18T10:00:00.000Z' }),
      outcome({ questionId: 'q1', correct: false, submittedAt: '2026-12-19T10:00:00.000Z' }),
      outcome({ questionId: 'q2', correct: false, unanswered: true }),
      outcome({ questionId: 'q3', correct: true }),
    ]);
    expect(buckets.incorrect).toContain('q1');
    expect(buckets.repeatedMistakes).toContain('q1');
    expect(buckets.unanswered).toContain('q2');
    expect(buckets.solved).toContain('q3');
  });

  it('does not invent analytics when no attempts exist', () => {
    const analytics = calculateAssessmentAnalytics([], []);
    expect(analytics.attemptCount).toBe(0);
    expect(analytics.accuracy).toBeNull();
    expect(analytics.note).toMatch(/not used as a substitute/);
  });

  it('does not let unanswered questions lower topic accuracy', () => {
    const analytics = calculateAssessmentAnalytics(
      [
        {
          id: 'a1',
          assessmentId: 'practice',
          kind: 'practice',
          title: 'Practice',
          scorePct: 50,
          correctCount: 1,
          totalCount: 2,
          unansweredCount: 1,
          submittedAt: '2026-12-20T10:00:00.000Z',
          durationMs: 1000,
          hintCount: 0,
        },
      ],
      [
        outcome({ questionId: 'q1', correct: true }),
        outcome({ questionId: 'q2', correct: false, unanswered: true }),
      ],
    );
    expect(analytics.accuracy).toBe(100);
    expect(analytics.topics[0]?.accuracy).toBe(100);
    expect(analytics.topics[0]?.attempts).toBe(1);
  });

  it('keeps coding evaluation in sample-trace mode', () => {
    const challenge = PRACTICE_CODING_CHALLENGES[0];
    const result = evaluateCodingTrace(challenge, {
      predictedOutput: challenge.exampleOutput,
      approach: 'Store seen values in a map and look up the complement.',
      complexity: 'O(N) time',
    });
    expect(result.correctOutput).toBe(true);
    expect(result.note).toMatch(/does not compile|not executed/);
    expect(challenge.evaluationMode).toBe('sample_trace');
  });

  it('refuses empty design submissions and does not auto-grade architecture', () => {
    expect(submissionHasSubstance({ requirements: '', architecture: '', tradeoffs: '' })).toBe(false);
    const score = scoreSystemDesignSelfAssessment({});
    expect(score.average).toBeNull();
    expect(score.note).toMatch(/does not claim automated judgment|not auto-graded/);
  });
});

describe('assessment validation', () => {
  it('flags missing explanations and duplicate ids', () => {
    const broken: AssessmentQuestion = {
      ...APPLIED_PRACTICE_QUESTIONS[0],
      id: 'dup',
      explanation: 'short',
    };
    const issues = validateAssessmentQuestions([broken, { ...broken }], new Set(['LES-088']));
    expect(issues.some((issue) => issue.code === 'MISSING_EXPLANATION')).toBe(true);
    expect(issues.some((issue) => issue.code === 'DUPLICATE_ID')).toBe(true);
  });

  it('accepts the published applied practice set', () => {
    const issues = validateAssessmentQuestions(
      APPLIED_PRACTICE_QUESTIONS,
      new Set(APPLIED_PRACTICE_QUESTIONS.map((question) => question.lessonId!).filter(Boolean)),
    );
    expect(issues).toEqual([]);
  });
});
