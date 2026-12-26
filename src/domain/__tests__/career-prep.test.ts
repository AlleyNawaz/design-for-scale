import { describe, expect, it } from 'vitest';
import {
  evaluateDiagnostic,
  exportResumeMarkdown,
  generateStoryFollowUps,
  JobApplicationSchema,
  validateResumeDraft,
} from '../career-prep';

describe('Step 23 career prep domain helpers', () => {
  it('validates job application URLs and defaults safely', () => {
    expect(
      JobApplicationSchema.safeParse({
        id: 'j1',
        company: 'Acme',
        role: 'Backend Engineer',
        jobUrl: 'javascript:alert(1)',
        updatedAt: '2026-12-26T00:00:00Z',
      }).success,
    ).toBe(false);
    const ok = JobApplicationSchema.safeParse({
      id: 'j2',
      company: 'Acme',
      role: 'Backend Engineer',
      jobUrl: 'https://example.com/jobs/1',
      updatedAt: '2026-12-26T00:00:00Z',
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.status).toBe('interested');
  });

  it('flags buzzwords, secrets, and missing fields inside resume validation without ATS guarantees', () => {
    const res = validateResumeDraft({
      fullName: '',
      contactLine: '',
      targetRole: 'Backend Engineer',
      summary: 'I am a passionate technology enthusiast with api_key leaked',
      skills: '',
      education: '',
      experience: '',
      projects: '',
      measuredOutcome: '',
    });
    expect(res.warnings.length).toBeGreaterThanOrEqual(4);
    expect(res.warnings.join(' ')).toMatch(/Security warning/i);
    expect(res.strengthNote).not.toMatch(/guaranteed/i);

    const md = exportResumeMarkdown({
      fullName: 'Ada Example',
      contactLine: 'ada@example.com',
      targetRole: 'Software Engineer',
      summary: 'Builds local-first Node and SQL tools.',
      skills: 'TypeScript, SQL',
      education: 'B.S. CS',
      experience: '',
      projects: 'Capstone Commerce Core',
      measuredOutcome: '',
    });
    expect(md).toContain('# Ada Example');
    expect(md).not.toContain('99.9%');
  });

  it('generates fact-only story follow-ups and grounded diagnostic gaps', () => {
    const qs = generateStoryFollowUps({
      title: 'Outbox Fix',
      problem: 'Dropped order events during broker restart',
      action: 'Moved event inserts into local SQL txn',
      result: '',
    });
    expect(qs).toHaveLength(4);
    expect(qs[2]).toMatch(/without inventing numbers/i);

    const diag = evaluateDiagnostic({ Arrays: true, Graphs: false, Databases: false });
    expect(diag.score).toBe(1);
    expect(diag.focusTopics).toEqual(['Graphs', 'Databases']);
  });
});
