#!/usr/bin/env node
// Canonical validator for docs/curriculum/curriculum-data.json
import fs from 'node:fs';
import path from 'node:path';

const dataPath = path.resolve(process.cwd(), 'docs/curriculum/curriculum-data.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

const errors = [];
const warnings = [];

const checkUnique = (items, label) => {
  const seen = new Set();
  for (const item of items) {
    if (!item.id) errors.push(`${label}: missing id`);
    if (seen.has(item.id)) errors.push(`${label}: duplicate id ${item.id}`);
    seen.add(item.id);
  }
  return seen;
};

const kahnSort = (nodes, getPrereqs, label) => {
  const ids = new Set(nodes.map((n) => n.id));
  const indeg = new Map();
  const adj = new Map();
  let edgeCount = 0;

  for (const n of nodes) {
    indeg.set(n.id, 0);
    adj.set(n.id, []);
  }
  for (const n of nodes) {
    for (const p of getPrereqs(n)) {
      if (!ids.has(p)) {
        errors.push(`${label}: ${n.id} references missing prerequisite ${p}`);
        continue;
      }
      adj.get(p).push(n.id);
      indeg.set(n.id, indeg.get(n.id) + 1);
      edgeCount += 1;
    }
  }
  const q = [];
  for (const [id, d] of indeg.entries()) if (d === 0) q.push(id);
  let visited = 0;
  while (q.length > 0) {
    const cur = q.shift();
    visited += 1;
    for (const nxt of adj.get(cur)) {
      const nd = indeg.get(nxt) - 1;
      indeg.set(nxt, nd);
      if (nd === 0) q.push(nxt);
    }
  }
  if (visited !== nodes.length) {
    const stuck = [...indeg.entries()].filter(([, d]) => d > 0).map(([id]) => id);
    errors.push(`${label}: cycle detected involving ${stuck.join(', ')}`);
  }
  return { edgeCount, acyclic: visited === nodes.length };
};

const domainIds = checkUnique(data.domains, 'Domain');
const courseIds = checkUnique(data.courses, 'Course');
const allModules = data.courses.flatMap((c) => c.modules.map((m) => ({ ...m, courseId: c.id })));
checkUnique(allModules, 'Module');
const allLessons = allModules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, courseId: m.courseId })));
const lessonIds = checkUnique(allLessons, 'Lesson');
checkUnique(data.learningPaths, 'LearningPath');

// Domain -> Course membership checks
for (const d of data.domains) {
  if (!d.courses.length) errors.push(`Domain ${d.id} has no courses`);
  for (const cid of d.courses) {
    if (!courseIds.has(cid)) errors.push(`Domain ${d.id} lists missing course ${cid}`);
  }
}
for (const c of data.courses) {
  if (!domainIds.has(c.domainId)) errors.push(`Course ${c.id} has invalid domainId ${c.domainId}`);
  if (!c.modules.length) errors.push(`Course ${c.id} has no modules`);
  for (const m of c.modules) {
    if (!m.lessons.length) errors.push(`Module ${m.id} (${c.id}) is empty`);
  }
  for (const rel of c.relatedCourses || []) {
    if (!courseIds.has(rel)) warnings.push(`Course ${c.id} relatedCourses missing ${rel}`);
  }
  if (c.nextCourse && !courseIds.has(c.nextCourse)) {
    errors.push(`Course ${c.id} nextCourse missing ${c.nextCourse}`);
  }
}

// Learning path checks + orphan course check
const coursesInPaths = new Set();
for (const p of data.learningPaths) {
  if (!p.courses.length) errors.push(`Path ${p.id} has no courses`);
  for (const cid of p.courses) {
    if (!courseIds.has(cid)) errors.push(`Path ${p.id} lists missing course ${cid}`);
    coursesInPaths.add(cid);
  }
  // Ensure every path preserves course prerequisites (either already earlier in path or noted external)
  const seen = new Set();
  for (const cid of p.courses) {
    const c = data.courses.find((x) => x.id === cid);
    if (c) {
      for (const pre of c.prerequisites) {
        if (!seen.has(pre)) {
          warnings.push(`Path ${p.id}: ${cid} depends on ${pre} which appears later or outside this path`);
        }
      }
    }
    seen.add(cid);
  }
}
for (const c of data.courses) {
  if (!coursesInPaths.has(c.id)) errors.push(`Orphan course not in any learning path: ${c.id}`);
}

// Lesson completeness checks
const requiredLessonIds = [
  'cpu-memory-storage', 'estimation-littles-law', 'processes-threads-virtual-memory',
  'life-of-a-web-request', 'api-idempotency-rate-limiting', 'load-balancing-scaling',
  'btree-lsm-indexes', 'acid-mvcc-isolation', 'caching-eviction-stampedes',
  'replication-quorums-cap', 'consensus-raft-split-brain', 'serving-llms-kv-cache',
  'writing-rfcs-and-adrs',
];
const mappedLessons = new Set();
const mappedCases = new Set();
let totalConcepts = 0;

for (const l of allLessons) {
  if (!l.title || l.title.length < 10) errors.push(`Lesson ${l.id} title too short`);
  if (!l.objectives?.length) errors.push(`Lesson ${l.id} missing learning objectives`);
  if (!l.concepts?.length) errors.push(`Lesson ${l.id} missing concepts`);
  if (!l.relevance) errors.push(`Lesson ${l.id} missing practical relevance`);
  if (!l.check) errors.push(`Lesson ${l.id} missing knowledge check`);
  if (!l.interview?.length) errors.push(`Lesson ${l.id} missing interview mapping`);
  if (!l.glossary?.length) errors.push(`Lesson ${l.id} missing glossary mapping`);
  totalConcepts += (l.concepts || []).length;
  if (l.existingLessonId) mappedLessons.add(l.existingLessonId);
  if (l.existingCaseId) mappedCases.add(l.existingCaseId);
}

for (const eid of requiredLessonIds) {
  if (!mappedLessons.has(eid)) errors.push(`Existing Level 4 lesson not mapped: ${eid}`);
}
const requiredDeepCases = [
  'deep-url-shortener', 'deep-rate-limiter', 'deep-notification', 'deep-whatsapp',
  'deep-video-streaming', 'deep-uber', 'deep-ecommerce', 'deep-ai-rag',
];
for (const cid of requiredDeepCases) {
  if (!mappedCases.has(cid)) errors.push(`Existing deep case study not mapped: ${cid}`);
}

// Cycle detection
const courseDag = kahnSort(data.courses, (c) => c.prerequisites || [], 'CourseDAG');
const lessonDag = kahnSort(allLessons, (l) => l.prereqs || [], 'LessonDAG');

// Punctuation audit
const rawText = fs.readFileSync(dataPath, 'utf8');
const emCount = (rawText.match(/—/g) || []).length;
const enCount = (rawText.match(/–/g) || []).length;
if (emCount > 0 || enCount > 0) errors.push(`Found ${emCount} em dashes and ${enCount} en dashes in curriculum-data.json`);

const difficultyCounts = { Beginner: 0, Intermediate: 0, Advanced: 0, Expert: 0 };
for (const l of allLessons) difficultyCounts[l.difficulty] = (difficultyCounts[l.difficulty] || 0) + 1;

const summary = {
  domains: data.domains.length,
  courses: data.courses.length,
  modules: allModules.length,
  lessons: allLessons.length,
  subtopicsAndConcepts: totalConcepts,
  learningPaths: data.learningPaths.length,
  totalEstimatedHours: data.courses.reduce((s, c) => s + c.estimatedHours, 0),
  coursePrereqEdges: courseDag.edgeCount,
  courseDagAcyclic: courseDag.acyclic,
  lessonPrereqEdges: lessonDag.edgeCount,
  lessonDagAcyclic: lessonDag.acyclic,
  mappedExistingLessons: mappedLessons.size,
  mappedExistingDeepCases: mappedCases.size,
  difficultyCounts,
  errors: errors.length,
  warnings: warnings.length,
};

console.log(JSON.stringify(summary, null, 2));
if (warnings.length) {
  console.log('\nWarnings:');
  for (const w of warnings) console.log('  WARN:', w);
}
if (errors.length) {
  console.error('\nErrors:');
  for (const e of errors) console.error('  ERROR:', e);
  process.exit(1);
}
console.log('\nCurriculum validation PASSED with 0 errors.');
