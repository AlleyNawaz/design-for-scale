import { QBANK_DIFFICULTIES } from '@/data/qbank/taxonomy';
import { QBankQuestionSchema, type QBankQuestion } from '@/domain/qbank-schema';

const BANNED_PHRASES = [
  "in today's digital world",
  "let's dive deep",
  'this is a very important concept',
  'as we all know',
  'it is worth noting that',
  'in conclusion',
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'to', 'of', 'in', 'for', 'on', 'with',
  'and', 'or', 'how', 'what', 'why', 'when', 'where', 'does', 'do', 'you', 'your', 'can',
  'between', 'vs', 'versus', 'explain', 'describe', 'design', 'write', 'implement',
]);

const CODE_REQUIRED_TYPES = new Set(['coding', 'algorithm', 'sql']);

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function normalizeTokens(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
  return new Set(words);
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const token of a) {
    if (b.has(token)) inter += 1;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

export interface QBankIssue {
  id: string;
  severity: 'error' | 'warning';
  code: string;
  message: string;
}

export interface QBankDuplicatePair {
  idA: string;
  idB: string;
  similarity: number;
}

export interface QBankValidationReport {
  total: number;
  byStatus: Record<string, number>;
  bySubject: Record<string, number>;
  byDifficulty: Record<string, number>;
  withCode: number;
  withDiagram: number;
  errorCount: number;
  warningCount: number;
  duplicates: QBankDuplicatePair[];
  issues: QBankIssue[];
}

export function validateQuestionBank(questions: QBankQuestion[]): QBankValidationReport {
  const issues: QBankIssue[] = [];
  const duplicates: QBankDuplicatePair[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const byStatus: Record<string, number> = {};
  const bySubject: Record<string, number> = {};
  const byDifficulty: Record<string, number> = {};
  let withCode = 0;
  let withDiagram = 0;

  const minWordsMap = Object.fromEntries(
    QBANK_DIFFICULTIES.map((d) => [d.id, d.minExplanationWords]),
  );

  const tokenSets = questions.map((q) => ({
    id: q.id,
    tokens: normalizeTokens(`${q.title} ${q.prompt}`),
  }));

  for (const q of questions) {
    byStatus[q.status] = (byStatus[q.status] ?? 0) + 1;
    bySubject[q.subject] = (bySubject[q.subject] ?? 0) + 1;
    byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] ?? 0) + 1;
    if (q.answer.codeExample) withCode += 1;
    if (q.diagramMermaid) withDiagram += 1;

    if (seenIds.has(q.id)) {
      issues.push({ id: q.id, severity: 'error', code: 'DUPLICATE_ID', message: `Duplicate ID: ${q.id}` });
    }
    seenIds.add(q.id);

    if (seenSlugs.has(q.slug)) {
      issues.push({ id: q.id, severity: 'error', code: 'DUPLICATE_SLUG', message: `Duplicate slug: ${q.slug}` });
    }
    seenSlugs.add(q.slug);

    const parsed = QBankQuestionSchema.safeParse(q);
    if (!parsed.success) {
      issues.push({
        id: q.id,
        severity: 'error',
        code: 'SCHEMA_INVALID',
        message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
      });
    }

    const totalExpWords =
      wordCount(q.answer.directAnswer) +
      wordCount(q.answer.simpleExplanation) +
      wordCount(q.answer.technicalExplanation);
    const minWords = minWordsMap[q.difficulty] ?? 90;
    if (totalExpWords < minWords) {
      issues.push({
        id: q.id,
        severity: 'error',
        code: 'SHALLOW_ANSWER',
        message: `Explanation has ${totalExpWords} words; minimum for ${q.difficulty} is ${minWords}.`,
      });
    }

    if (CODE_REQUIRED_TYPES.has(q.questionType) && !q.answer.codeExample) {
      issues.push({
        id: q.id,
        severity: 'error',
        code: 'MISSING_CODE',
        message: `Question type "${q.questionType}" requires a working code example.`,
      });
    }

    if (
      (q.provenance === 'publicly_documented' || q.provenance === 'candidate_reported') &&
      q.sources.length === 0
    ) {
      issues.push({
        id: q.id,
        severity: 'error',
        code: 'MISSING_SOURCE',
        message: `Provenance "${q.provenance}" requires at least one verified source URL.`,
      });
    }

    const combinedText = [
      q.title,
      q.prompt,
      q.answer.directAnswer,
      q.answer.simpleExplanation,
      q.answer.technicalExplanation,
      q.answer.realWorldExample,
      q.answer.interviewReadyAnswer,
      q.answer.internalMechanics ?? '',
      ...q.answer.commonMistakes,
      ...q.answer.edgeCases,
      ...q.answer.followUps.flatMap((f) => [f.question, f.answer]),
    ].join(' ');

    if (combinedText.includes('\u2014') || combinedText.includes('\u2013')) {
      issues.push({
        id: q.id,
        severity: 'error',
        code: 'DASH_STYLE',
        message: 'Contains em dash or en dash character; use standard punctuation.',
      });
    }

    const lower = combinedText.toLowerCase();
    for (const phrase of BANNED_PHRASES) {
      if (lower.includes(phrase)) {
        issues.push({
          id: q.id,
          severity: 'error',
          code: 'BANNED_PHRASE',
          message: `Contains banned filler phrase: "${phrase}"`,
        });
      }
    }
  }

  for (let i = 0; i < tokenSets.length; i++) {
    for (let j = i + 1; j < tokenSets.length; j++) {
      const sim = jaccardSimilarity(tokenSets[i].tokens, tokenSets[j].tokens);
      if (sim > 0.78) {
        duplicates.push({
          idA: tokenSets[i].id,
          idB: tokenSets[j].id,
          similarity: Number(sim.toFixed(2)),
        });
        issues.push({
          id: tokenSets[j].id,
          severity: 'error',
          code: 'NEAR_DUPLICATE',
          message: `Near-duplicate of ${tokenSets[i].id} (Jaccard ${sim.toFixed(2)})`,
        });
      }
    }
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return {
    total: questions.length,
    byStatus,
    bySubject,
    byDifficulty,
    withCode,
    withDiagram,
    errorCount,
    warningCount,
    duplicates,
    issues,
  };
}
