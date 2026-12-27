export type AdrStatus = 'proposed' | 'accepted' | 'superseded' | 'deprecated';

export interface AdrDraft {
  title: string;
  context: string;
  problem: string;
  alternatives: string[];
  decision: string;
  consequences: string;
  status: AdrStatus | '';
}

export const SAMPLE_ADRS: AdrDraft[] = [
  {
    title: 'Keep checkout inside a modular monolith',
    context: 'Checkout, orders, and billing currently share one deployable and one team.',
    problem: 'A microservice split would add network failure modes before the team can operate them.',
    alternatives: ['Split checkout into a new service now.', 'Keep one deployable and enforce module facades.'],
    decision: 'Keep a modular monolith and publish module facades.',
    consequences: 'Local transactions stay simple. Independent deploys wait until ownership or scale requires them.',
    status: 'accepted',
  },
];

export function validateAdr(draft: AdrDraft): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  if (draft.title.trim().length < 8) issues.push('Title is too short.');
  if (draft.context.trim().length < 20) issues.push('Context must name the situation.');
  if (draft.problem.trim().length < 16) issues.push('Problem must name the decision that is hard.');
  if (draft.alternatives.filter((item) => item.trim().length >= 8).length < 2) issues.push('Record at least two alternatives.');
  if (draft.decision.trim().length < 12) issues.push('Decision must say what was chosen.');
  if (draft.consequences.trim().length < 16) issues.push('Consequences must name a cost or a follow-up.');
  if (!draft.status) issues.push('Status is required.');
  return { ok: issues.length === 0, issues };
}
