import { lessonQuizToQuestion } from './evaluation';
import type { AssessmentQuestion, LearnerAnswer } from './types';
import type { LessonQuizItem } from '../lesson-v2-schema';

export function lessonCheckAssessmentId(lessonId: string): string {
  return `lesson-check:${lessonId}`;
}

export function structuredQuizQuestions(input: {
  lessonId: string;
  lessonTitle: string;
  difficulty: AssessmentQuestion['difficulty'];
  quiz: LessonQuizItem[];
}): AssessmentQuestion[] {
  return input.quiz.map((item) =>
    lessonQuizToQuestion({
      lessonId: input.lessonId,
      lessonTitle: input.lessonTitle,
      topic: input.lessonTitle,
      difficulty: input.difficulty,
      item,
      source: 'lesson_quiz',
    }),
  );
}

export function answersFromChoiceIndexes(
  questions: AssessmentQuestion[],
  indexes: Record<string, number>,
  lessonQuizIds: string[],
): Record<string, LearnerAnswer> {
  const answers: Record<string, LearnerAnswer> = {};
  for (const question of questions) {
    const quizId = lessonQuizIds.find((id) => question.id.endsWith(`:${id}`));
    const index = quizId ? indexes[quizId] : undefined;
    answers[question.id] =
      typeof index === 'number' ? { kind: 'choice', choiceIds: [`opt-${index}`] } : { kind: 'empty' };
  }
  return answers;
}

export function choiceIndexesFromSession(
  questions: AssessmentQuestion[],
  answers: Record<string, LearnerAnswer>,
  lessonQuizIds: string[],
): Record<string, number> {
  const indexes: Record<string, number> = {};
  for (const question of questions) {
    const answer = answers[question.id];
    if (answer?.kind !== 'choice' || answer.choiceIds.length !== 1) continue;
    const match = /^opt-(\d+)$/.exec(answer.choiceIds[0] ?? '');
    const quizId = lessonQuizIds.find((id) => question.id.endsWith(`:${id}`));
    if (match && quizId) indexes[quizId] = Number(match[1]);
  }
  return indexes;
}
