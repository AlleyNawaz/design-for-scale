import { beforeEach, describe, expect, it } from 'vitest';
import {
  evaluateWorkbenchResponse,
  exportDocumentMarkdown,
  GrowthGoalSchema,
  LEADERSHIP_STORAGE_KEY,
  loadLeadershipStore,
  OpenSourceRecordSchema,
  saveLeadershipStore,
} from '../engineering-leadership';

describe('engineering-leadership domain', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('defaults growth goals and open-source records to private and blocks unsafe URLs', () => {
    const badGoal = GrowthGoalSchema.safeParse({
      id: 'g-1',
      title: 'Lead API review',
      skillArea: 'leadership',
      targetStage: 'senior',
      evidenceUrl: 'javascript:alert(1)',
      updatedAt: '2026-12-26',
    });
    expect(badGoal.success).toBe(false);

    const goodGoal = GrowthGoalSchema.parse({
      id: 'g-2',
      title: 'Write RFC for cache invalidation',
      skillArea: 'architecture',
      targetStage: 'staff',
      evidenceUrl: 'https://example.com/rfc/1',
      updatedAt: '2026-12-26',
    });
    expect(goodGoal.visibility).toBe('private');

    const badOss = OpenSourceRecordSchema.safeParse({
      id: 'o-1',
      project: 'sample-lib',
      contributionType: 'bugfix',
      url: 'data:text/html,<script>',
      updatedAt: '2026-12-26',
    });
    expect(badOss.success).toBe(false);
  });

  it('persists and loads store safely from localStorage', () => {
    const store = {
      goals: [],
      documents: [
        {
          id: 'd-1',
          templateId: 'adr',
          title: 'ADR 001 Caching',
          body: 'Decision context and trade-offs.',
          visibility: 'private' as const,
          updatedAt: '2026-12-26',
        },
      ],
      openSource: [],
      workbenchResponses: {},
      completedLabIds: ['lab-01'],
      selfScores: { crit_01: 2 },
    };
    saveLeadershipStore(store);
    expect(window.localStorage.getItem(LEADERSHIP_STORAGE_KEY)).toBeTruthy();
    expect(loadLeadershipStore().documents).toHaveLength(1);
    expect(exportDocumentMarkdown(store.documents[0])).toContain('# ADR 001 Caching');
  });

  it('evaluates workbench responses deterministically without fake AI scores', () => {
    const weak = evaluateWorkbenchResponse({
      scenarioId: 'st-1',
      problemFraming: 'Too short',
      optionsAndTradeoffs: '',
      executionAndRisk: '',
      stakeholderPlan: '',
      updatedAt: '2026-12-26',
    });
    expect(weak.dimensionsMet).toBe(0);
    expect(weak.feedback.length).toBeGreaterThan(0);

    const strong = evaluateWorkbenchResponse({
      scenarioId: 'st-1',
      problemFraming: 'Define multi-team API contract scope, non-goals, and latency constraints across 3 services.',
      optionsAndTradeoffs: 'Option A: shared versioned schema. Option B: adapter gateway. Option C: do nothing yet and accept drift cost.',
      executionAndRisk: 'Phased rollout with shadow reads, rollback trigger if error budget burns, monitoring overhead tracked.',
      stakeholderPlan: 'Align payments, orders, and platform leads with written ADR and clear escalation owner.',
      updatedAt: '2026-12-26',
    });
    expect(strong.dimensionsMet).toBe(6);
    expect(strong.feedback).toHaveLength(0);
  });
});
