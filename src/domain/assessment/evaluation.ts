import {
  SMALL_SAMPLE_THRESHOLD,
  isAnswerComplete,
  isUnanswered,
  type AssessmentQuestion,
  type AssessmentScore,
  type LearnerAnswer,
  type QuestionEvaluation,
} from './types';

export function normalizeShortAnswer(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`'"“”]/g, '')
    .replace(/[^a-z0-9.+-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((value, index) => value === right[index]);
}

function jaccard(a: string[], b: string[]): number {
  const left = new Set(a);
  const right = new Set(b);
  if (left.size === 0 && right.size === 0) return 1;
  let inter = 0;
  for (const value of left) {
    if (right.has(value)) inter += 1;
  }
  const union = left.size + right.size - inter;
  return union === 0 ? 0 : inter / union;
}

function summarizeAnswer(question: AssessmentQuestion, answer: LearnerAnswer | undefined): string {
  if (!answer || isUnanswered(answer)) return 'Unanswered';
  if (answer.kind === 'choice') {
    return answer.choiceIds
      .map((id) => question.choices.find((choice) => choice.id === id)?.text ?? id)
      .join('; ');
  }
  if (answer.kind === 'order') {
    return answer.order
      .map((id) => question.choices.find((choice) => choice.id === id)?.text ?? id)
      .join(' -> ');
  }
  if (answer.kind === 'match') {
    return Object.entries(answer.pairs)
      .map(([promptId, targetId]) => {
        const prompt = question.matchingPrompts.find((item) => item.id === promptId)?.text ?? promptId;
        const target = question.matchingTargets.find((item) => item.id === targetId)?.text ?? targetId;
        return `${prompt} = ${target}`;
      })
      .join('; ');
  }
  if (answer.kind === 'text') return answer.text.trim();
  if (answer.kind === 'number') return answer.value === null ? 'Unanswered' : String(answer.value);
  return 'Unanswered';
}

export function evaluateQuestion(
  question: AssessmentQuestion,
  answer: LearnerAnswer | undefined,
): QuestionEvaluation {
  const selectedSummary = summarizeAnswer(question, answer);
  if (!answer || !isAnswerComplete(question, answer)) {
    return {
      questionId: question.id,
      unanswered: true,
      correct: false,
      credit: 0,
      explanation: question.explanation,
      selectedSummary,
    };
  }

  let credit = 0;

  if (
    question.type === 'single_choice' ||
    question.type === 'true_false' ||
    question.type === 'code_interpretation' ||
    question.type === 'output_prediction' ||
    question.type === 'architecture' ||
    question.type === 'scenario'
  ) {
    const selected = answer.kind === 'choice' ? answer.choiceIds : [];
    credit = selected.length === 1 && question.correctChoiceIds.includes(selected[0]) ? 1 : 0;
  } else if (question.type === 'multiple_select') {
    const selected = answer.kind === 'choice' ? answer.choiceIds : [];
    if (question.partialCredit) {
      credit = jaccard(selected, question.correctChoiceIds);
    } else {
      credit = sameSet(selected, question.correctChoiceIds) ? 1 : 0;
    }
  } else if (question.type === 'ordering') {
    const selected = answer.kind === 'order' ? answer.order : [];
    if (selected.length !== question.correctOrder.length) {
      credit = 0;
    } else if (selected.every((id, index) => id === question.correctOrder[index])) {
      credit = 1;
    } else if (question.partialCredit) {
      const matches = selected.filter((id, index) => id === question.correctOrder[index]).length;
      credit = matches / question.correctOrder.length;
    }
  } else if (question.type === 'matching') {
    const pairs = answer.kind === 'match' ? answer.pairs : {};
    const keys = Object.keys(question.correctMatches);
    if (keys.length === 0) {
      credit = 0;
    } else {
      const hits = keys.filter((key) => pairs[key] === question.correctMatches[key]).length;
      credit = question.partialCredit ? hits / keys.length : hits === keys.length ? 1 : 0;
    }
  } else if (question.type === 'short_answer') {
    const text = answer.kind === 'text' ? normalizeShortAnswer(answer.text) : '';
    credit = question.acceptedAnswers.some((accepted) => normalizeShortAnswer(accepted) === text) ? 1 : 0;
  } else if (question.type === 'numerical') {
    const value = answer.kind === 'number' ? answer.value : null;
    if (value === null || !question.numerical) {
      credit = 0;
    } else {
      credit = Math.abs(value - question.numerical.value) <= question.numerical.tolerance ? 1 : 0;
    }
  }

  const correct = credit >= 0.999;
  return {
    questionId: question.id,
    unanswered: false,
    correct,
    credit: Number(credit.toFixed(4)),
    explanation: question.explanation,
    selectedSummary,
  };
}

export function scoreAssessment(
  questions: AssessmentQuestion[],
  answers: Record<string, LearnerAnswer>,
): AssessmentScore {
  const evaluations = questions.map((question) => evaluateQuestion(question, answers[question.id]));
  const unansweredCount = evaluations.filter((item) => item.unanswered).length;
  const correctCount = evaluations.filter((item) => item.correct).length;
  const answeredCount = questions.length - unansweredCount;
  const incorrectCount = answeredCount - correctCount;
  const earnedCredit = evaluations.reduce((sum, item) => sum + item.credit, 0);
  const scorePct = questions.length === 0 ? 0 : Math.round((earnedCredit / questions.length) * 10000) / 100;

  const topicMap = new Map<string, { correct: number; total: number }>();
  const difficultyMap = new Map<string, { correct: number; total: number }>();
  for (const question of questions) {
    const evaluation = evaluations.find((item) => item.questionId === question.id)!;
    const topic = topicMap.get(question.topic) ?? { correct: 0, total: 0 };
    topic.total += 1;
    if (evaluation.correct) topic.correct += 1;
    topicMap.set(question.topic, topic);

    const difficulty = difficultyMap.get(question.difficulty) ?? { correct: 0, total: 0 };
    difficulty.total += 1;
    if (evaluation.correct) difficulty.correct += 1;
    difficultyMap.set(question.difficulty, difficulty);
  }

  return {
    totalQuestions: questions.length,
    answeredCount,
    unansweredCount,
    correctCount,
    incorrectCount,
    earnedCredit: Number(earnedCredit.toFixed(4)),
    scorePct,
    smallSample: questions.length > 0 && questions.length < SMALL_SAMPLE_THRESHOLD,
    byTopic: [...topicMap.entries()].map(([topic, stats]) => ({ topic, ...stats })),
    byDifficulty: [...difficultyMap.entries()].map(([difficulty, stats]) => ({
      difficulty: difficulty as AssessmentQuestion['difficulty'],
      ...stats,
    })),
    evaluations,
  };
}

export function lessonQuizToQuestion(input: {
  lessonId: string;
  lessonTitle: string;
  topic: string;
  difficulty: AssessmentQuestion['difficulty'];
  item: { id: string; question: string; options: string[]; correctIndex: number; explanation: string };
  source: 'lesson_quiz' | 'legacy_quiz';
}): AssessmentQuestion {
  const choices = input.item.options.map((text, index) => ({ id: `opt-${index}`, text }));
  return {
    id: `${input.lessonId}:${input.item.id}`,
    title: input.item.question,
    prompt: input.item.question,
    subject: input.topic,
    topic: input.topic,
    lessonId: input.lessonId,
    learningObjective: `Check understanding of ${input.lessonTitle}.`,
    difficulty: input.difficulty,
    type: 'single_choice',
    choices,
    matchingPrompts: [],
    matchingTargets: [],
    correctChoiceIds: [`opt-${input.item.correctIndex}`],
    correctOrder: [],
    correctMatches: {},
    acceptedAnswers: [],
    numerical: null,
    explanation: input.item.explanation,
    whyIncorrect: {},
    misconceptions: [],
    hints: [],
    estimatedSeconds: 45,
    lessonSection: 'Knowledge check',
    status: 'published',
    source: input.source,
    partialCredit: false,
  };
}
