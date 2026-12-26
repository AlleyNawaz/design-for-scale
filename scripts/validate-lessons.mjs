#!/usr/bin/env node
/**
 * Automated validator for Step 04 structured lessons (src/data/lessons-v2/shards/*.ts).
 * Uses Node TypeScript strip-types or esbuild/tsx via Vite? Node v26 supports direct TS import with type stripping!
 * Also writes docs/content/content-inventory.json for exact honest coverage tracking.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const curriculumPath = path.join(root, 'docs/curriculum/curriculum-data.json');
const shardsDir = path.join(root, 'src/data/lessons-v2/shards');
const inventoryOut = path.join(root, 'docs/content/content-inventory.json');

const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));
const approvedLessons = new Map();
for (const c of curriculum.courses) {
  for (const m of c.modules) {
    for (const l of m.lessons) {
      approvedLessons.set(l.id, { ...l, courseId: c.id, domainId: c.domainId, moduleId: m.id });
    }
  }
}

const shardFiles = fs.existsSync(shardsDir)
  ? fs.readdirSync(shardsDir).filter((f) => f.endsWith('.ts')).sort()
  : [];

const lessons = [];
const errors = [];
const warnings = [];

for (const file of shardFiles) {
  const fullPath = path.join(shardsDir, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const em = (raw.match(/—/g) || []).length;
  const en = (raw.match(/–/g) || []).length;
  if (em > 0 || en > 0) {
    errors.push(`LV-14 [${file}]: found ${em} em dashes and ${en} en dashes`);
  }
  const mod = await import(pathToFileURL(fullPath).href);
  const exported = Object.values(mod).find((v) => Array.isArray(v));
  if (!exported) {
    errors.push(`Shard ${file} does not export a lesson array`);
    continue;
  }
  for (const l of exported) {
    lessons.push({ file, lesson: l });
  }
}

const seenIds = new Set();
const statusCounts = {
  not_started: 0,
  draft: 0,
  in_review: 0,
  approved: 0,
  published: 0,
  needs_revision: 0,
  archived: 0,
};
const validStatuses = new Set(['draft', 'in_review', 'approved', 'published', 'needs_revision', 'archived']);
const validDiffs = new Set(['Beginner', 'Intermediate', 'Advanced', 'Expert']);
const validTypes = new Set([
  'conceptual', 'programming', 'algorithm', 'database', 'os',
  'networking', 'distributed', 'system-design', 'architecture', 'lab', 'case-study',
]);

let totalCodeExamples = 0;
let verifiedCodeExamples = 0;
let totalDiagrams = 0;
let totalExercises = 0;
let totalQuizItems = 0;

const writtenById = new Map();

for (const { file, lesson: l } of lessons) {
  const tag = `[${file}:${l.id || 'UNKNOWN'}]`;
  // LV-01 & LV-02
  if (!l.id || !approvedLessons.has(l.id)) {
    errors.push(`LV-01 ${tag}: ID not found in approved Step 03 curriculum-data.json`);
    continue;
  }
  if (seenIds.has(l.id)) {
    errors.push(`LV-02 ${tag}: duplicate lesson ID`);
    continue;
  }
  seenIds.add(l.id);
  writtenById.set(l.id, l);

  const canon = approvedLessons.get(l.id);
  // LV-03
  if (l.domainId !== canon.domainId) errors.push(`LV-03 ${tag}: domainId ${l.domainId} != ${canon.domainId}`);
  if (l.courseId !== canon.courseId) errors.push(`LV-03 ${tag}: courseId ${l.courseId} != ${canon.courseId}`);
  if (l.moduleId !== canon.moduleId) errors.push(`LV-03 ${tag}: moduleId ${l.moduleId} != ${canon.moduleId}`);

  // LV-04
  if (!validStatuses.has(l.status)) errors.push(`LV-04 ${tag}: invalid status ${l.status}`);
  if (!validDiffs.has(l.difficulty)) errors.push(`LV-04 ${tag}: invalid difficulty ${l.difficulty}`);
  if (!validTypes.has(l.lessonType)) errors.push(`LV-04 ${tag}: invalid lessonType ${l.lessonType}`);

  // LV-05
  for (const field of ['title', 'summary', 'whyItMatters']) {
    if (!l[field] || String(l[field]).trim().length < 10) errors.push(`LV-05 ${tag}: missing/short ${field}`);
  }
  if (!l.coreExplanation?.intuition || !l.coreExplanation?.definition || !l.coreExplanation?.mechanics?.length) {
    errors.push(`LV-05 ${tag}: incomplete coreExplanation`);
  }
  if (!l.practicalApplication?.realSystems?.length) errors.push(`LV-05 ${tag}: missing practicalApplication.realSystems`);
  if (!l.tradeoffs?.alternatives?.length) errors.push(`LV-05 ${tag}: missing tradeoffs.alternatives`);

  // LV-06
  if (!Array.isArray(l.learningObjectives) || l.learningObjectives.length < 2) {
    errors.push(`LV-06 ${tag}: needs >= 2 learningObjectives`);
  } else {
    for (const o of l.learningObjectives) {
      if (/^understand\b/i.test(o.trim())) {
        errors.push(`LV-06 ${tag}: vague objective starting with "Understand": ${o}`);
      }
    }
  }

  // LV-07
  for (const ref of [...(l.prerequisites || []), ...(l.relatedLessonIds || [])]) {
    if (!approvedLessons.has(ref)) errors.push(`LV-07 ${tag}: invalid lesson ref ${ref}`);
  }
  if (l.nextLessonId && !approvedLessons.has(l.nextLessonId)) errors.push(`LV-07 ${tag}: invalid nextLessonId ${l.nextLessonId}`);
  if (l.prevLessonId && !approvedLessons.has(l.prevLessonId)) errors.push(`LV-07 ${tag}: invalid prevLessonId ${l.prevLessonId}`);

  // LV-08
  for (const cb of l.codeExamples || []) {
    totalCodeExamples += 1;
    if (cb.executionVerified) verifiedCodeExamples += 1;
    if (!cb.title || !cb.language || !cb.runtimeVersion || !cb.dependencies || !cb.code || !cb.expectedOutput || !cb.explanation?.length || typeof cb.executionVerified !== 'boolean') {
      errors.push(`LV-08 ${tag}: incomplete codeExample metadata (${cb.title || 'untitled'})`);
    }
    if (cb.executionVerified === false) {
      warnings.push(`LV-08W ${tag}: code example is not execution-verified (${cb.title || 'untitled'})`);
    }
    if (cb.executionVerified === false && /\bverified\b/i.test(cb.title || '')) {
      errors.push(`LV-15 ${tag}: unverified code example title claims verification (${cb.title})`);
    }
  }

  // LV-09
  if (!Array.isArray(l.diagrams) || l.diagrams.length < 1) {
    errors.push(`LV-09 ${tag}: needs >= 1 diagram`);
  } else {
    for (const d of l.diagrams) {
      totalDiagrams += 1;
      const hasPayload = (d.items?.length || 0) > 0 || (d.messages?.length || 0) > 0 || (d.table?.rows?.length || 0) > 0;
      if (!d.id || !d.kind || !d.title || !d.caption || !d.explanation || !hasPayload) {
        errors.push(`LV-09 ${tag}: incomplete diagram ${d.id || 'unnamed'}`);
      }
    }
  }

  // LV-10
  if (!Array.isArray(l.workedExamples) || l.workedExamples.length < 1) {
    errors.push(`LV-10 ${tag}: needs >= 1 workedExample`);
  } else {
    for (const w of l.workedExamples) {
      if (!w.title || !w.scenario || !w.conclusion || (w.steps?.length || 0) < 2) {
        errors.push(`LV-10 ${tag}: incomplete workedExample ${w.title || 'unnamed'}`);
      }
    }
  }

  // LV-11
  if (!Array.isArray(l.quiz) || l.quiz.length < 2) {
    errors.push(`LV-11 ${tag}: needs >= 2 quiz items`);
  } else {
    for (const q of l.quiz) {
      totalQuizItems += 1;
      if (!q.options || q.options.length < 3 || q.correctIndex < 0 || q.correctIndex >= q.options.length || !q.explanation) {
        errors.push(`LV-11 ${tag}: invalid quiz item ${q.id}`);
      }
      if (q.explanation && String(q.explanation).trim().length < 40) {
        errors.push(`LV-11 ${tag}: quiz ${q.id} explanation is too short to teach the concept`);
      }
      const joke = (q.options || []).filter((opt, idx) => idx !== q.correctIndex && /\b(saves css|slow dns|stores rows in css|improves css|only in css|slow css|faster css|html parser|disk rpm|large jpeg|typescript only checks css|network cable speed|cpu cache halves|breaks git|json rejects strings|arm64 cannot read ram|env vars are encrypted)\b/i.test(String(opt)));
      if (joke.length > 0) {
        errors.push(`LV-11 ${tag}: quiz ${q.id} has weak distractors: ${joke.join(' | ')}`);
      }
    }
  }

  // LV-12
  if (!Array.isArray(l.exercises) || l.exercises.length < 1) {
    errors.push(`LV-12 ${tag}: needs >= 1 exercise`);
  } else {
    for (const ex of l.exercises) {
      totalExercises += 1;
      if (!ex.prompt || !ex.requirements?.length || !ex.hints?.length || !ex.evaluationCriteria?.length || !ex.solution) {
        errors.push(`LV-12 ${tag}: incomplete exercise ${ex.id}`);
      }
    }
  }

  // LV-13
  if (!Array.isArray(l.interviewConnection?.commonPrompts) || l.interviewConnection.commonPrompts.length < 2) {
    errors.push(`LV-11 ${tag}: needs >= 2 interviewConnection.commonPrompts`);
  }
  if (!Array.isArray(l.references) || l.references.length < 2) {
    errors.push(`LV-13 ${tag}: needs >= 2 references`);
  } else {
    for (const r of l.references) {
      if (!/^https?:\/\//.test(r.url || '')) errors.push(`LV-13 ${tag}: non-http reference URL ${r.url}`);
    }
  }

  if ((l.coreExplanation?.mechanics?.length || 0) < 3) {
    warnings.push(`LV-16W ${tag}: mechanics has fewer than 3 paragraphs`);
  }
}

const publishedIds = new Set(
  [...writtenById.entries()].filter(([, lesson]) => lesson.status === 'published').map(([id]) => id),
);

for (const [id, lesson] of writtenById.entries()) {
  if (lesson.status !== 'published') continue;
  const tag = `[${id}]`;
  const refs = [
    ...(lesson.prerequisites || []),
    ...(lesson.relatedLessonIds || []),
    lesson.nextLessonId,
    lesson.prevLessonId,
    ...(lesson.furtherLearning || []).map((item) => item.lessonId),
    ...(lesson.prerequisiteReview || []).map((item) => item.lessonId),
  ].filter(Boolean);
  for (const ref of refs) {
    if (!approvedLessons.has(ref)) {
      errors.push(`LV-17 ${tag}: relationship points at unknown lesson ${ref}`);
    } else if (!publishedIds.has(ref)) {
      errors.push(`LV-17 ${tag}: published lesson points at unpublished lesson ${ref}`);
    }
  }
}

try {
  const glossaryMod = await import(pathToFileURL(path.join(root, 'src/data/curriculum/glossary.ts')).href);
  const glossary = glossaryMod.CURRICULUM_GLOSSARY;
  if (!Array.isArray(glossary) || glossary.length < 20) {
    errors.push('LV-18: curriculum glossary is missing or too small');
  } else {
    const seenTerms = new Set();
    for (const entry of glossary) {
      const term = String(entry.term || '').toLowerCase();
      if (!entry.term || !entry.definition || !entry.explanation || !entry.example) {
        errors.push(`LV-18: incomplete glossary entry ${entry.term || 'untitled'}`);
      }
      if (seenTerms.has(term)) errors.push(`LV-18: duplicate glossary term ${entry.term}`);
      seenTerms.add(term);
      for (const lessonId of entry.lessonIds || []) {
        if (!publishedIds.has(lessonId)) {
          errors.push(`LV-18: glossary ${entry.term} points at unpublished or missing lesson ${lessonId}`);
        }
      }
    }
  }
} catch (error) {
  errors.push(`LV-18: failed to load curriculum glossary (${error.message})`);
}

try {
  const indexMod = await import(pathToFileURL(path.join(root, 'src/data/lessons-v2/published-search-index.ts')).href);
  const index = indexMod.PUBLISHED_LESSON_SEARCH_INDEX;
  const indexIds = new Set((index || []).map((row) => row.id));
  if (!Array.isArray(index) || index.length !== publishedIds.size) {
    errors.push(`LV-19: published search index has ${index?.length ?? 0} rows, expected ${publishedIds.size}`);
  }
  for (const id of publishedIds) {
    if (!indexIds.has(id)) errors.push(`LV-19: published lesson ${id} missing from search index`);
  }
  for (const id of indexIds) {
    if (!publishedIds.has(id)) errors.push(`LV-19: search index contains unpublished lesson ${id}`);
  }
} catch (error) {
  errors.push(`LV-19: failed to load published search index (${error.message})`);
}

// Compute complete inventory across all 160 approved Step 03 lessons
const rows = [];
for (const [id, canon] of approvedLessons.entries()) {
  const written = writtenById.get(id);
  const status = written ? written.status : 'not_started';
  statusCounts[status] = (statusCounts[status] || 0) + 1;
  rows.push({
    id,
    title: canon.title,
    courseId: canon.courseId,
    domainId: canon.domainId,
    difficulty: canon.difficulty,
    status,
    hasLegacyLesson: Boolean(canon.existingLessonId),
    legacyLessonId: canon.existingLessonId || null,
    codeExamples: written ? written.codeExamples.length : 0,
    verifiedCodeExamples: written ? written.codeExamples.filter((c) => c.executionVerified).length : 0,
    diagrams: written ? written.diagrams.length : 0,
    exercises: written ? written.exercises.length : 0,
    quizQuestions: written ? written.quiz.length : 0,
  });
}

const inventory = {
  generatedAt: new Date().toISOString().slice(0, 10),
  approvedCurriculumLessons: approvedLessons.size,
  legacyLevel4Lessons: 13,
  statusCounts,
  totalsWritten: {
    lessons: writtenById.size,
    codeExamples: totalCodeExamples,
    verifiedCodeExamples,
    diagrams: totalDiagrams,
    exercises: totalExercises,
    quizQuestions: totalQuizItems,
  },
  lessons: rows,
};

fs.mkdirSync(path.dirname(inventoryOut), { recursive: true });
fs.writeFileSync(inventoryOut, JSON.stringify(inventory, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  shards: shardFiles.length,
  approvedCurriculumLessons: approvedLessons.size,
  writtenLessons: writtenById.size,
  statusCounts,
  totalCodeExamples,
  verifiedCodeExamples,
  totalDiagrams,
  totalExercises,
  totalQuizItems,
  errors: errors.length,
  warnings: warnings.length,
}, null, 2));

if (warnings.length) {
  console.warn('\nValidation warnings:');
  for (const w of warnings) console.warn('  WARNING:', w);
}

if (errors.length) {
  console.error('\nValidation errors:');
  for (const e of errors) console.error('  ERROR:', e);
  process.exit(1);
}
console.log('\nLesson v2 validation PASSED with 0 errors.');
