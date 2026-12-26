import { describe, expect, it } from 'vitest';
import {
  draftResumeBullets,
  evaluateCapstoneAssessment,
  isSafeHttpUrl,
  PortfolioEntrySchema,
} from '../projects-portfolio';

describe('Step 22 portfolio & assessment domain helpers', () => {
  it('validates safe HTTP(S) URLs and rejects javascript/data schemes', () => {
    expect(isSafeHttpUrl('')).toBe(true);
    expect(isSafeHttpUrl('https://github.com/example/repo')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:3000')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,hi')).toBe(false);
  });

  it('defaults portfolio visibility to private and validates schema', () => {
    const parsed = PortfolioEntrySchema.safeParse({
      id: 'p1',
      title: 'Order Engine MVP',
      summary: 'Local-first Node + SQLite commerce backend.',
      difficulty: 'Intermediate',
      repoUrl: 'https://github.com/org/orders',
      updatedAt: '2026-12-26T00:00:00Z',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.visibility).toBe('private');
      expect(parsed.data.status).toBe('in_progress');
    }
  });

  it('generates fact-only resume drafts without inventing metrics', () => {
    const withoutMetric = draftResumeBullets({
      title: 'Task Queue',
      problemSolved: 'retry failed jobs safely',
      technologies: ['Node.js', 'SQLite'],
      testingApproach: 'node:test integration tests',
      securityMeasures: '',
      measuredOutcome: '',
    });
    expect(withoutMetric.join(' ')).toMatch(/omitted/i);
    expect(withoutMetric.join(' ')).not.toMatch(/99\.9%|10x|1M users/i);
  });

  it('scores deterministic 15-criterion capstone rubrics cleanly', () => {
    const scores = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`c${i}`, 4]));
    const res = evaluateCapstoneAssessment(scores, 15);
    expect(res.pct).toBe(100);
    expect(res.band).toBe('Expert-ready portfolio evidence');
  });
});
