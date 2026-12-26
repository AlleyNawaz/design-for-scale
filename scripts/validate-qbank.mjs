#!/usr/bin/env node
/**
 * Question Bank validator.
 * Loads TypeScript shards, checks identity, schema-like required fields,
 * publication status, lesson references, dashes, filler, and counts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const shardsDir = path.resolve('src/data/qbank/shards');
const lessonDir = path.resolve('src/data/lessons-v2/shards');
const files = fs.readdirSync(shardsDir).filter((f) => f.endsWith('.ts')).sort();

const banned = [
  "in today's digital world",
  "let's dive deep",
  'this is a very important concept',
  'as we all know',
  'it is worth noting that',
  'in conclusion',
];

const publishedLessonIds = new Set();
for (const file of fs.readdirSync(lessonDir).filter((f) => f.endsWith('.ts'))) {
  const mod = await import(pathToFileURL(path.join(lessonDir, file)).href);
  const lessons = Object.values(mod).find((value) => Array.isArray(value)) ?? [];
  for (const lesson of lessons) {
    if (lesson.status === 'published') publishedLessonIds.add(lesson.id);
  }
}

let total = 0;
let withCode = 0;
let withDiagram = 0;
const diffs = { beginner: 0, intermediate: 0, advanced: 0, expert: 0 };
const perSubject = {};
const seenIds = new Set();
const seenSlugs = new Set();
const errors = [];
const warnings = [];

for (const file of files) {
  const fullPath = path.join(shardsDir, file);
  const text = fs.readFileSync(fullPath, 'utf8');
  const subject = file.replace(/\.ts$/, '');
  const mod = await import(pathToFileURL(fullPath).href);
  const questions = Object.values(mod).find((value) => Array.isArray(value));
  if (!questions) {
    errors.push(`${file}: shard does not export a question array`);
    continue;
  }

  perSubject[subject] = questions.length;
  total += questions.length;

  if (text.includes('\u2014') || text.includes('\u2013')) {
    errors.push(`${file}: contains em dash or en dash`);
  }
  const lower = text.toLowerCase();
  for (const phrase of banned) {
    if (lower.includes(phrase)) errors.push(`${file}: contains banned phrase "${phrase}"`);
  }

  for (const q of questions) {
    if (!q.id) errors.push(`${file}: question missing id`);
    if (seenIds.has(q.id)) errors.push(`${file}: duplicate id ${q.id}`);
    seenIds.add(q.id);
    if (q.slug) {
      if (seenSlugs.has(q.slug)) errors.push(`${file}: duplicate slug ${q.slug}`);
      seenSlugs.add(q.slug);
    }
    if (!q.title || !q.prompt) errors.push(`${q.id}: missing title or prompt`);
    if (!q.answer?.directAnswer || !q.answer?.technicalExplanation) {
      errors.push(`${q.id}: missing explanation fields`);
    }
    if (!['beginner', 'intermediate', 'advanced', 'expert'].includes(q.difficulty)) {
      errors.push(`${q.id}: invalid difficulty ${q.difficulty}`);
    }
    if (q.status !== 'published') {
      errors.push(`${q.id}: unpublished question is present in a published shard (${q.status})`);
    }
    if (q.answer?.codeExample) withCode += 1;
    if (q.diagramMermaid) withDiagram += 1;
    if (diffs[q.difficulty] !== undefined) diffs[q.difficulty] += 1;

    const related = q.answer?.relatedLessonIds ?? [];
    if (related.length === 0) warnings.push(`${q.id}: no related lesson IDs`);
    for (const lessonId of related) {
      if (!publishedLessonIds.has(lessonId) && !/^[a-z0-9-]+$/.test(lessonId)) {
        errors.push(`${q.id}: broken lesson reference ${lessonId}`);
      } else if (/^LES-\d{3}$/.test(lessonId) && !publishedLessonIds.has(lessonId)) {
        errors.push(`${q.id}: related lesson ${lessonId} is not a published structured lesson`);
      }
    }
  }
}

console.log(JSON.stringify({ total, withCode, withDiagram, diffs, perSubject, errors, warnings }, null, 2));
if (errors.length > 0) process.exit(1);
