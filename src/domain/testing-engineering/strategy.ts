import { recommendTestStrategy, riskPriorityScore } from '@/domain/testing-sim-engines';

export interface StrategyInput {
  application: string;
  paymentRisk: boolean;
  publicApi: boolean;
  browserUi: boolean;
  database: boolean;
  distributed: boolean;
  regulated: boolean;
}

export function buildTestStrategy(input: StrategyInput) {
  const risks = [
    { name: 'Payment or money movement', likelihood: input.paymentRisk ? 4 : 2, impact: input.paymentRisk ? 5 : 2 },
    { name: 'Public API contract', likelihood: input.publicApi ? 4 : 2, impact: input.publicApi ? 4 : 2 },
    { name: 'Browser workflow', likelihood: input.browserUi ? 3 : 1, impact: input.browserUi ? 4 : 2 },
    { name: 'Database integrity', likelihood: input.database ? 3 : 1, impact: input.database ? 5 : 2 },
    { name: 'Distributed delivery', likelihood: input.distributed ? 4 : 1, impact: input.distributed ? 5 : 2 },
  ].map((risk) => ({ ...risk, ...riskPriorityScore(risk.likelihood, risk.impact) }));

  const base = recommendTestStrategy({
    regulated: input.regulated,
    distributedEvents: input.distributed,
    aiProbabilistic: false,
  });
  const levels = ['Unit tests for pure rules', 'Integration tests for the database or API boundary'];
  if (input.publicApi) levels.push('API contract and negative tests');
  if (input.browserUi) levels.push('A small end-to-end set for critical journeys');
  if (input.paymentRisk) levels.push('Idempotency and duplicate-request tests');
  if (input.distributed) levels.push('Retry, duplicate, and timeout tests');

  const gates = ['Unit tests must pass', 'No critical security finding on the changed surface'];
  if (input.paymentRisk) gates.push('Duplicate payment test must pass');
  if (input.database) gates.push('Migration and constraint tests must pass');
  if (input.browserUi) gates.push('Critical journey smoke test must pass');

  return {
    application: input.application.trim() || 'Unnamed application',
    risks: risks.sort((a, b) => b.score - a.score),
    levels,
    types: base.layers,
    automation: [
      'Automate fast unit and API checks on every pull request.',
      'Keep browser journeys few and stable.',
      'Run heavy load checks outside the fastest pull-request gate.',
    ],
    gates,
    environments: ['Local deterministic tests', 'Isolated integration environment', 'Staging for release smoke checks'],
    releaseCriteria: [
      'Required gates are green.',
      'Known flakes are quarantined with an owner, not hidden by unlimited retries.',
      'Release notes name remaining risk.',
    ],
    notes: base.notes,
    guidance: 'This strategy is a deterministic teaching checklist. It is not an unexplained score.',
  };
}
