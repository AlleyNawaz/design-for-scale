#!/usr/bin/env node
/**
 * Standalone CLI checker verifying all Question Bank shards for:
 * - ID uniqueness
 * - Em dash / en dash violations (strict plain punctuation rule)
 * - Banned AI filler phrases
 * - Exact counts by subject, difficulty, code examples, and diagrams
 */
import fs from 'node:fs';
import path from 'node:path';

const shardsDir = path.resolve('src/data/qbank/shards');
const files = fs.readdirSync(shardsDir).filter((f) => f.endsWith('.ts')).sort();

const banned = [
  "in today's digital world",
  "let's dive deep",
  'this is a very important concept',
  'as we all know',
  'it is worth noting that',
  'in conclusion',
];

let total = 0;
let withCode = 0;
let withDiagram = 0;
const diffs = { beginner: 0, intermediate: 0, advanced: 0, expert: 0 };
const perSubject = {};
const seenIds = new Set();
const errors = [];

for (const file of files) {
  const fullPath = path.join(shardsDir, file);
  const text = fs.readFileSync(fullPath, 'utf8');
  const subject = file.replace(/\.ts$/, '');

  const idMatches = [...text.matchAll(/^\s{4}id:\s*'([^']+)'/gm)];
  perSubject[subject] = idMatches.length;
  total += idMatches.length;

  for (const m of idMatches) {
    if (seenIds.has(m[1])) {
      errors.push(`${file}: duplicate id ${m[1]}`);
    }
    seenIds.add(m[1]);
  }

  withCode += (text.match(/codeExample:\s*\{/g) || []).length;
  withDiagram += (text.match(/diagramMermaid:\s*`/g) || []).length;

  for (const key of Object.keys(diffs)) {
    diffs[key] += (text.match(new RegExp(`difficulty:\\s*'${key}'`, 'g')) || []).length;
  }

  if (text.includes('\u2014') || text.includes('\u2013')) {
    errors.push(`${file}: contains em dash or en dash`);
  }

  const lower = text.toLowerCase();
  for (const phrase of banned) {
    if (lower.includes(phrase)) {
      errors.push(`${file}: contains banned phrase "${phrase}"`);
    }
  }
}

console.log(JSON.stringify({ total, withCode, withDiagram, diffs, perSubject, errors }, null, 2));
if (errors.length > 0) {
  process.exit(1);
}
