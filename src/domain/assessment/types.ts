export type AssessmentDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type AssessmentQuestionType =
  | 'single_choice'
  | 'multiple_select'
  | 'true_false'
  | 'ordering'
  | 'matching'
  | 'short_answer'
  | 'numerical'
  | 'code_interpretation'
  | 'output_prediction'
  | 'architecture'
  | 'scenario';

export type AssessmentKind = 'practice' | 'lesson_check' | 'adaptive';

export type FeedbackMode = 'end' | 'immediate';

export interface AssessmentChoice {
  id: string;
  text: string;
}

export interface MatchingPrompt {
  id: string;
  text: string;
}

export interface AssessmentQuestion {
  id: string;
  title: string;
  prompt: string;
  subject: string;
  topic: string;
  lessonId: string | null;
  learningObjective: string;
  difficulty: AssessmentDifficulty;
  type: AssessmentQuestionType;
  choices: AssessmentChoice[];
  matchingPrompts: MatchingPrompt[];
  matchingTargets: AssessmentChoice[];
  correctChoiceIds: string[];
  correctOrder: string[];
  correctMatches: Record<string, string>;
  acceptedAnswers: string[];
  numerical: { value: number; tolerance: number } | null;
  explanation: string;
  whyIncorrect: Record<string, string>;
  misconceptions: string[];
  hints: string[];
  estimatedSeconds: number;
  lessonSection: string | null;
  status: 'published' | 'draft';
  source: 'lesson_quiz' | 'legacy_quiz' | 'applied_practice' | 'coding_trace';
  partialCredit: boolean;
}

export type LearnerAnswer =
  | { kind: 'choice'; choiceIds: string[] }
  | { kind: 'order'; order: string[] }
  | { kind: 'match'; pairs: Record<string, string> }
  | { kind: 'text'; text: string }
  | { kind: 'number'; value: number | null }
  | { kind: 'empty' };

export interface QuestionEvaluation {
  questionId: string;
  unanswered: boolean;
  correct: boolean;
  credit: number;
  explanation: string;
  selectedSummary: string;
}

export interface AssessmentScore {
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  incorrectCount: number;
  earnedCredit: number;
  scorePct: number;
  smallSample: boolean;
  byTopic: Array<{ topic: string; correct: number; total: number }>;
  byDifficulty: Array<{ difficulty: AssessmentDifficulty; correct: number; total: number }>;
  evaluations: QuestionEvaluation[];
}

export interface QuizSessionState {
  assessmentId: string;
  kind: AssessmentKind;
  title: string;
  questionIds: string[];
  answers: Record<string, LearnerAnswer>;
  markedForReview: string[];
  currentIndex: number;
  startedAt: string;
  submittedAt: string | null;
  feedbackMode: FeedbackMode;
  hintCounts: Record<string, number>;
}

export interface QuestionOutcome {
  questionId: string;
  lessonId: string | null;
  topic: string;
  difficulty: AssessmentDifficulty;
  correct: boolean;
  unanswered: boolean;
  credit: number;
  assessmentId: string;
  submittedAt: string;
}

export interface AssessmentAttemptRecord {
  id: string;
  assessmentId: string;
  kind: AssessmentKind;
  title: string;
  scorePct: number;
  correctCount: number;
  totalCount: number;
  unansweredCount: number;
  submittedAt: string;
  durationMs: number | null;
  hintCount: number;
}

export interface AdaptiveRecommendation {
  questionIds: string[];
  reasons: string[];
  usedEvidence: boolean;
  missingHistory: boolean;
}

export const SMALL_SAMPLE_THRESHOLD = 5;

export function emptyAnswer(): LearnerAnswer {
  return { kind: 'empty' };
}

export function isUnanswered(answer: LearnerAnswer | undefined): boolean {
  if (!answer || answer.kind === 'empty') return true;
  if (answer.kind === 'choice') return answer.choiceIds.length === 0;
  if (answer.kind === 'order') return answer.order.length === 0;
  if (answer.kind === 'match') return Object.keys(answer.pairs).length === 0;
  if (answer.kind === 'text') return answer.text.trim().length === 0;
  if (answer.kind === 'number') return answer.value === null || Number.isNaN(answer.value);
  return true;
}

export function isAnswerComplete(question: AssessmentQuestion, answer: LearnerAnswer | undefined): boolean {
  if (!answer || isUnanswered(answer)) return false;
  if (question.type === 'ordering') {
    if (answer.kind !== 'order') return false;
    const unique = new Set(answer.order);
    return answer.order.length === question.choices.length && unique.size === question.choices.length;
  }
  if (question.type === 'matching') {
    if (answer.kind !== 'match') return false;
    return question.matchingPrompts.every((prompt) => Boolean(answer.pairs[prompt.id]));
  }
  if (
    question.type === 'single_choice' ||
    question.type === 'true_false' ||
    question.type === 'code_interpretation' ||
    question.type === 'output_prediction' ||
    question.type === 'architecture' ||
    question.type === 'scenario'
  ) {
    return answer.kind === 'choice' && answer.choiceIds.length === 1;
  }
  if (question.type === 'multiple_select') {
    return answer.kind === 'choice' && answer.choiceIds.length > 0;
  }
  if (question.type === 'short_answer') {
    return answer.kind === 'text' && answer.text.trim().length > 0;
  }
  if (question.type === 'numerical') {
    return answer.kind === 'number' && answer.value !== null && !Number.isNaN(answer.value);
  }
  return false;
}
