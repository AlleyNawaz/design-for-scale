#!/usr/bin/env node
/**
 * Validates applied practice questions, coding traces, system design labs,
 * and published lesson quiz conversion inputs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const errors = [];
const lessonDir = path.resolve('src/data/lessons-v2/shards');
const publishedLessonIds = new Set();
let lessonQuizCount = 0;

for (const file of fs.readdirSync(lessonDir).filter((f) => f.endsWith('.ts'))) {
  const mod = await import(pathToFileURL(path.join(lessonDir, file)).href);
  const lessons = Object.values(mod).find((value) => Array.isArray(value)) ?? [];
  for (const lesson of lessons) {
    if (lesson.status !== 'published') {
      errors.push(`${lesson.id}: unpublished lesson appeared in assessment source shards`);
      continue;
    }
    publishedLessonIds.add(lesson.id);
    for (const item of lesson.quiz ?? []) {
      lessonQuizCount += 1;
      if (!item.question) errors.push(`${lesson.id}:${item.id}: missing question text`);
      if (!item.options || item.correctIndex < 0 || item.correctIndex >= item.options.length) {
        errors.push(`${lesson.id}:${item.id}: invalid answer reference`);
      }
      if (!item.explanation) errors.push(`${lesson.id}:${item.id}: missing explanation`);
    }
  }
}

const applied = await import(pathToFileURL(path.resolve('src/data/assessment/applied-questions.ts')).href);
const { validateAssessmentQuestions } = await import(
  pathToFileURL(path.resolve('src/domain/assessment/validation.ts')).href
);
const questions = applied.APPLIED_PRACTICE_QUESTIONS ?? [];
for (const issue of validateAssessmentQuestions(questions, publishedLessonIds)) {
  errors.push(`${issue.id}: ${issue.message}`);
}
const seen = new Set();
for (const q of questions) {
  if (seen.has(q.id)) errors.push(`${q.id}: duplicate identifier`);
  seen.add(q.id);
  if (!q.prompt) errors.push(`${q.id}: missing question text`);
  if (!q.explanation || q.explanation.length < 20) errors.push(`${q.id}: missing explanation`);
  if (q.status !== 'published') errors.push(`${q.id}: draft question would leak into practice`);
  if (q.lessonId && !publishedLessonIds.has(q.lessonId)) {
    errors.push(`${q.id}: broken lesson reference ${q.lessonId}`);
  }
  if (['single_choice', 'true_false', 'multiple_select', 'architecture', 'scenario', 'code_interpretation', 'output_prediction'].includes(q.type)) {
    if (!q.choices?.length) errors.push(`${q.id}: missing choices`);
    for (const answer of q.correctChoiceIds ?? []) {
      if (!q.choices.some((choice) => choice.id === answer)) {
        errors.push(`${q.id}: invalid answer reference ${answer}`);
      }
    }
  }
  if (q.type === 'ordering' && (!q.correctOrder || q.correctOrder.length < 2)) {
    errors.push(`${q.id}: missing evaluation rule for ordering`);
  }
  if (q.type === 'matching' && Object.keys(q.correctMatches ?? {}).length < 2) {
    errors.push(`${q.id}: missing evaluation rule for matching`);
  }
  if (q.type === 'short_answer' && !(q.acceptedAnswers ?? []).length) {
    errors.push(`${q.id}: missing accepted short answers`);
  }
  if (q.type === 'numerical' && !q.numerical) errors.push(`${q.id}: missing numerical rule`);
}

const labs = await import(pathToFileURL(path.resolve('src/data/assessment/system-design-labs.ts')).href);
for (const lab of labs.SYSTEM_DESIGN_PRACTICE_LABS ?? []) {
  if (!lab.problem || !lab.referenceDiscussion) errors.push(`${lab.id}: incomplete system design lab`);
  if (!lab.rubric || lab.rubric.length < 8) errors.push(`${lab.id}: rubric is incomplete`);
  for (const lessonId of lab.relatedLessonIds ?? []) {
    if (!publishedLessonIds.has(lessonId)) errors.push(`${lab.id}: broken lesson reference ${lessonId}`);
  }
}

try {
  const coding = await import(pathToFileURL(path.resolve('src/data/assessment/coding-challenges.ts')).href);
  for (const challenge of coding.PRACTICE_CODING_CHALLENGES ?? []) {
    if (!challenge.statement || !challenge.exampleOutput) errors.push(`${challenge.id}: incomplete coding challenge`);
    if (challenge.evaluationMode !== 'sample_trace' && challenge.evaluationMode !== 'non_execution') {
      errors.push(`${challenge.id}: coding evaluation mode claims unsupported execution`);
    }
    for (const lessonId of challenge.relatedLessonIds ?? []) {
      if (!publishedLessonIds.has(lessonId)) errors.push(`${challenge.id}: broken lesson reference ${lessonId}`);
    }
  }
} catch (error) {
  errors.push(`coding challenges failed to load: ${error instanceof Error ? error.message : String(error)}`);
}

console.log(JSON.stringify({ publishedLessons: publishedLessonIds.size, lessonQuizCount, applied: questions.length, errors }, null, 2));
if (errors.length > 0) process.exit(1);
