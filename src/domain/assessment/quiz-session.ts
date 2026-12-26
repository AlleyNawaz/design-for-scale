import type { AssessmentQuestion, FeedbackMode, LearnerAnswer, QuizSessionState } from './types';
import { emptyAnswer, isAnswerComplete, isUnanswered } from './types';

export function createQuizSession(input: {
  assessmentId: string;
  kind: QuizSessionState['kind'];
  title: string;
  questionIds: string[];
  feedbackMode?: FeedbackMode;
  startedAt?: string;
}): QuizSessionState {
  return {
    assessmentId: input.assessmentId,
    kind: input.kind,
    title: input.title,
    questionIds: [...input.questionIds],
    answers: Object.fromEntries(input.questionIds.map((id) => [id, emptyAnswer()])),
    markedForReview: [],
    currentIndex: 0,
    startedAt: input.startedAt ?? new Date().toISOString(),
    submittedAt: null,
    feedbackMode: input.feedbackMode ?? 'end',
    hintCounts: {},
  };
}

export function restoreQuizSession(
  saved: QuizSessionState | undefined,
  fallback: QuizSessionState,
): QuizSessionState {
  if (!saved) return fallback;
  if (saved.assessmentId !== fallback.assessmentId) return fallback;
  const sameQuestions =
    saved.questionIds.length === fallback.questionIds.length &&
    saved.questionIds.every((id, index) => id === fallback.questionIds[index]);
  if (!sameQuestions) return fallback;
  return {
    ...saved,
    currentIndex: Math.min(Math.max(0, saved.currentIndex), Math.max(0, saved.questionIds.length - 1)),
  };
}

export function setSessionAnswer(
  session: QuizSessionState,
  questionId: string,
  answer: LearnerAnswer,
): QuizSessionState {
  if (session.submittedAt) return session;
  if (!session.questionIds.includes(questionId)) return session;
  return {
    ...session,
    answers: { ...session.answers, [questionId]: answer },
  };
}

export function toggleReviewMark(session: QuizSessionState, questionId: string): QuizSessionState {
  if (!session.questionIds.includes(questionId)) return session;
  const marked = session.markedForReview.includes(questionId)
    ? session.markedForReview.filter((id) => id !== questionId)
    : [...session.markedForReview, questionId];
  return { ...session, markedForReview: marked };
}

export function goToQuestion(session: QuizSessionState, index: number): QuizSessionState {
  if (session.questionIds.length === 0) return session;
  const next = Math.min(Math.max(0, index), session.questionIds.length - 1);
  return { ...session, currentIndex: next };
}

export function unansweredQuestionIds(
  session: QuizSessionState,
  questions?: AssessmentQuestion[],
): string[] {
  return session.questionIds.filter((id) => {
    const answer = session.answers[id];
    const question = questions?.find((item) => item.id === id);
    if (question) return !isAnswerComplete(question, answer);
    return isUnanswered(answer);
  });
}

export function recordHintUse(session: QuizSessionState, questionId: string): QuizSessionState {
  if (!session.questionIds.includes(questionId)) return session;
  return {
    ...session,
    hintCounts: {
      ...session.hintCounts,
      [questionId]: (session.hintCounts[questionId] ?? 0) + 1,
    },
  };
}

export function submitQuizSession(session: QuizSessionState, submittedAt = new Date().toISOString()): QuizSessionState {
  if (session.submittedAt) return session;
  return { ...session, submittedAt };
}

export function nextHint(hints: string[], revealedCount: number): { text: string | null; nextCount: number; exhausted: boolean } {
  if (hints.length === 0) return { text: null, nextCount: 0, exhausted: true };
  if (revealedCount >= hints.length) {
    return { text: hints[hints.length - 1] ?? null, nextCount: hints.length, exhausted: true };
  }
  return { text: hints[revealedCount] ?? null, nextCount: revealedCount + 1, exhausted: revealedCount + 1 >= hints.length };
}
