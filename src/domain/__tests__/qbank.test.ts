import { describe, expect, it } from 'vitest';
import { COMPANY_PREP_PROFILES } from '@/data/qbank/companies';
import { loadAllQBankQuestions } from '@/data/qbank';
import { QBANK_DIFFICULTIES, QBANK_SUBJECTS, QBANK_TOTAL_TARGET } from '@/data/qbank/taxonomy';
import { validateQuestionBank } from '@/domain/qbank-validator';

describe('Question Bank taxonomy, companies, and quality gate', () => {
  it('defines 19 subjects and 4 difficulties covering at least the 10,000 target', () => {
    expect(QBANK_SUBJECTS).toHaveLength(19);
    expect(QBANK_TOTAL_TARGET).toBe(10200);
    const diffSum = QBANK_DIFFICULTIES.reduce((sum, d) => sum + d.targetCount, 0);
    expect(diffSum).toBe(10000);
    expect(COMPANY_PREP_PROFILES).toHaveLength(27);
  });

  it('validates every authored question against schema, depth, code, style, and duplicate gates', async () => {
    const questions = await loadAllQBankQuestions();
    const report = validateQuestionBank(questions);

    expect(report.total).toBeGreaterThanOrEqual(65);
    expect(report.duplicates).toEqual([]);
    expect(report.issues).toEqual([]);
    expect(report.errorCount).toBe(0);
    expect(Object.keys(report.bySubject)).toHaveLength(19);
    expect(report.byDifficulty.beginner).toBeGreaterThan(0);
    expect(report.byDifficulty.intermediate).toBeGreaterThan(0);
    expect(report.byDifficulty.advanced).toBeGreaterThan(0);
    expect(report.byDifficulty.expert).toBeGreaterThan(0);
  });
});
