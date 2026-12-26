import type { AssessmentQuestion } from './types';

export interface AssessmentValidationIssue {
  id: string;
  code: string;
  message: string;
}

const JOKE_DISTRACTOR = /\b(css|slow dns|dns cache|html parser|disk rpm|large jpeg|speeds tls|saves css)\b/i;

export function validateAssessmentQuestions(
  questions: AssessmentQuestion[],
  publishedLessonIds: Set<string>,
): AssessmentValidationIssue[] {
  const issues: AssessmentValidationIssue[] = [];
  const seen = new Set<string>();
  const prompts = new Map<string, string>();

  for (const question of questions) {
    if (seen.has(question.id)) {
      issues.push({ id: question.id, code: 'DUPLICATE_ID', message: `Duplicate assessment id ${question.id}` });
    }
    seen.add(question.id);

    if (!question.prompt.trim()) {
      issues.push({ id: question.id, code: 'MISSING_PROMPT', message: `${question.id} is missing question text` });
    }
    if (!question.explanation.trim() || question.explanation.trim().length < 20) {
      issues.push({
        id: question.id,
        code: 'MISSING_EXPLANATION',
        message: `${question.id} needs an explanation of at least 20 characters`,
      });
    }
    if (!['beginner', 'intermediate', 'advanced', 'expert'].includes(question.difficulty)) {
      issues.push({ id: question.id, code: 'INVALID_DIFFICULTY', message: `${question.id} has invalid difficulty` });
    }
    if (question.lessonId && !publishedLessonIds.has(question.lessonId) && question.source !== 'legacy_quiz') {
      issues.push({
        id: question.id,
        code: 'BROKEN_LESSON_REF',
        message: `${question.id} references unpublished or unknown lesson ${question.lessonId}`,
      });
    }
    if (question.status !== 'published' && question.status !== 'draft') {
      issues.push({ id: question.id, code: 'INVALID_STATUS', message: `${question.id} has invalid status` });
    }

    if (
      question.type === 'single_choice' ||
      question.type === 'true_false' ||
      question.type === 'multiple_select' ||
      question.type === 'code_interpretation' ||
      question.type === 'output_prediction' ||
      question.type === 'architecture' ||
      question.type === 'scenario'
    ) {
      if (question.choices.length < 2) {
        issues.push({ id: question.id, code: 'CHOICE_COUNT', message: `${question.id} needs at least 2 choices` });
      }
      const choiceIds = new Set(question.choices.map((choice) => choice.id));
      if (question.correctChoiceIds.length === 0) {
        issues.push({ id: question.id, code: 'MISSING_ANSWER', message: `${question.id} is missing a correct answer` });
      }
      for (const id of question.correctChoiceIds) {
        if (!choiceIds.has(id)) {
          issues.push({
            id: question.id,
            code: 'INVALID_ANSWER_REF',
            message: `${question.id} correct answer ${id} is not a choice`,
          });
        }
      }
      if (question.type !== 'multiple_select' && question.correctChoiceIds.length !== 1) {
        issues.push({
          id: question.id,
          code: 'SINGLE_ANSWER',
          message: `${question.id} must have exactly one correct choice`,
        });
      }
      for (const choice of question.choices) {
        if (JOKE_DISTRACTOR.test(choice.text) && !question.correctChoiceIds.includes(choice.id)) {
          issues.push({
            id: question.id,
            code: 'WEAK_DISTRACTOR',
            message: `${question.id} has a weak distractor: ${choice.text}`,
          });
        }
      }
    }

    if (question.type === 'ordering') {
      if (question.correctOrder.length < 2) {
        issues.push({ id: question.id, code: 'MISSING_ORDER', message: `${question.id} needs a correct order` });
      }
      const choiceIds = new Set(question.choices.map((choice) => choice.id));
      for (const id of question.correctOrder) {
        if (!choiceIds.has(id)) {
          issues.push({
            id: question.id,
            code: 'INVALID_ANSWER_REF',
            message: `${question.id} order item ${id} is not a choice`,
          });
        }
      }
    }
    if (question.type === 'matching') {
      if (Object.keys(question.correctMatches).length < 2) {
        issues.push({ id: question.id, code: 'MISSING_MATCHES', message: `${question.id} needs matching pairs` });
      }
      const promptIds = new Set(question.matchingPrompts.map((prompt) => prompt.id));
      const targetIds = new Set(question.matchingTargets.map((target) => target.id));
      for (const [promptId, targetId] of Object.entries(question.correctMatches)) {
        if (!promptIds.has(promptId) || !targetIds.has(targetId)) {
          issues.push({
            id: question.id,
            code: 'INVALID_ANSWER_REF',
            message: `${question.id} has an invalid match ${promptId} -> ${targetId}`,
          });
        }
      }
    }
    if (question.type === 'short_answer' && question.acceptedAnswers.length === 0) {
      issues.push({ id: question.id, code: 'MISSING_ACCEPTED', message: `${question.id} needs accepted short answers` });
    }
    if (question.type === 'numerical' && !question.numerical) {
      issues.push({ id: question.id, code: 'MISSING_NUMERIC', message: `${question.id} needs a numerical answer` });
    }

    const promptKey = question.prompt.trim().toLowerCase();
    const previous = prompts.get(promptKey);
    if (previous) {
      issues.push({
        id: question.id,
        code: 'DUPLICATE_CONTENT',
        message: `${question.id} duplicates prompt text from ${previous}`,
      });
    } else {
      prompts.set(promptKey, question.id);
    }
  }

  return issues;
}
