// Deterministic pure simulation engines for Step 20: Enterprise Architecture, DDD, Governance & Leadership.
// Zero external dependencies, side-effect-free, clearly educational simulations (no fabricated benchmarks).

export function evaluateMonolithVsMicroservices(input: {
  teamCount: number;
  needsIndependentDeploy: boolean;
  strongOpsMaturity: boolean;
  tightAcidTransactions: boolean;
}): { recommendation: 'Modular Monolith' | 'Hybrid (Modular Core + Extracted Services)' | 'Microservices'; score: number; tradeoffs: string[] } {
  let score = 0;
  if (input.teamCount >= 6) score += 2;
  else if (input.teamCount <= 2) score -= 2;
  if (input.needsIndependentDeploy) score += 2;
  if (input.strongOpsMaturity) score += 2;
  else score -= 2;
  if (input.tightAcidTransactions) score -= 2;

  if (score >= 3) {
    return {
      recommendation: 'Microservices',
      score,
      tradeoffs: [
        'Independent deploys and bounded failure isolation gain leverage across larger teams.',
        'Adds network latency, distributed tracing, contract testing, and eventual consistency overhead.',
      ],
    };
  }
  if (score >= 1) {
    return {
      recommendation: 'Hybrid (Modular Core + Extracted Services)',
      score,
      tradeoffs: [
        'Keeps tightly coupled ACID domains inside a modular monolith while isolating hot-scaling workloads.',
        'Avoids paying distributed-systems tax on every early feature.',
      ],
    };
  }
  return {
    recommendation: 'Modular Monolith',
    score,
    tradeoffs: [
      'Fast local refactors, simple ACID transactions, single deployable unit, lowest ops cost.',
      'Enforce strict module boundaries via fitness functions so future extraction stays viable.',
    ],
  };
}

export function evaluateMultiTenancy(model: 'silo' | 'pool' | 'bridge'): {
  isolation: string;
  costEfficiency: string;
  noisyNeighborRisk: string;
  opsComplexity: string;
  bestFor: string;
} {
  if (model === 'silo') {
    return {
      isolation: 'Highest (dedicated DB/infra per tenant)',
      costEfficiency: 'Low (idle overhead per tenant)',
      noisyNeighborRisk: 'Minimal',
      opsComplexity: 'High (fleet-wide migrations & upgrades)',
      bestFor: 'Regulated enterprise/healthcare/banking accounts paying premium tiers',
    };
  }
  if (model === 'pool') {
    return {
      isolation: 'Logical (RLS + tenant_id + mandatory pre-filters)',
      costEfficiency: 'Highest (maximum shared resource utilization)',
      noisyNeighborRisk: 'High without quotas & rate limiting',
      opsComplexity: 'Low (single schema migration)',
      bestFor: 'Self-serve SMB SaaS with thousands of small tenants',
    };
  }
  return {
    isolation: 'Hybrid (separate schema or silo for whales, pool for SMB)',
    costEfficiency: 'Balanced',
    noisyNeighborRisk: 'Low-to-Moderate with tier isolation',
    opsComplexity: 'Moderate (routing catalog + dual ops paths)',
    bestFor: 'Growing B2B SaaS serving both SMB and strict enterprise tiers',
  };
}

export function computeInstabilityMetric(afferentCa: number, efferentCe: number): {
  instability: number;
  classification: 'stable_core' | 'balanced' | 'unstable_edge';
} {
  const ca = Math.max(0, afferentCa);
  const ce = Math.max(0, efferentCe);
  const total = ca + ce;
  const instability = total > 0 ? Number((ce / total).toFixed(3)) : 0;
  const classification = instability <= 0.3 ? 'stable_core' : instability >= 0.7 ? 'unstable_edge' : 'balanced';
  return { instability, classification };
}

export function checkFitnessRules(
  edges: Array<[string, string]>,
  forbiddenRules: Array<{ from: string; to: string; reason: string }>,
): Array<{ from: string; to: string; reason: string }> {
  const violations: Array<{ from: string; to: string; reason: string }> = [];
  for (const [src, dst] of edges) {
    for (const rule of forbiddenRules) {
      if (src === rule.from && dst === rule.to) {
        violations.push({ from: src, to: dst, reason: rule.reason });
      }
    }
  }
  return violations;
}

export function simulateStranglerFig(
  modules: Array<{ name: string; migrated: boolean; trafficWeight: number }>,
): { migratedPct: number; legacyRemaining: string[]; modernActive: string[] } {
  const total = modules.reduce((s, m) => s + Math.max(0, m.trafficWeight), 0);
  const done = modules.filter((m) => m.migrated).reduce((s, m) => s + Math.max(0, m.trafficWeight), 0);
  return {
    migratedPct: total > 0 ? Math.round((done / total) * 100) : 0,
    legacyRemaining: modules.filter((m) => !m.migrated).map((m) => m.name),
    modernActive: modules.filter((m) => m.migrated).map((m) => m.name),
  };
}

export function scoreTechDebtItem(costOfDelay: number, riskReduction: number, effortWeeks: number): {
  wsjfScore: number;
  priority: 'immediate' | 'next_quarter' | 'backlog';
} {
  const effort = Math.max(0.5, effortWeeks);
  const wsjfScore = Number(((costOfDelay + riskReduction) / effort).toFixed(2));
  const priority = wsjfScore >= 4 ? 'immediate' : wsjfScore >= 2 ? 'next_quarter' : 'backlog';
  return { wsjfScore, priority };
}

export function generateAdrMarkdown(input: {
  id: string;
  title: string;
  status: 'Proposed' | 'Accepted' | 'Superseded';
  context: string;
  decision: string;
  options: string[];
  consequences: string;
}): string {
  return [
    `# ${input.id}: ${input.title}`,
    `- Status: ${input.status}`,
    `- Context: ${input.context}`,
    `- Considered Options: ${input.options.join('; ')}`,
    `- Decision: ${input.decision}`,
    `- Consequences: ${input.consequences}`,
  ].join('\n');
}

export function validateQualityScenario(s: {
  stimulus: string;
  environment: string;
  response: string;
  measure: string;
}): { valid: boolean; missing: string[] } {
  const missing: string[] = [];
  if (!s.stimulus.trim()) missing.push('stimulus');
  if (!s.environment.trim()) missing.push('environment');
  if (!s.response.trim()) missing.push('response');
  if (!s.measure.trim()) missing.push('measure');
  return { valid: missing.length === 0, missing };
}

export function classifyContextMapRelation(rel: 'ACL' | 'OHS' | 'SharedKernel' | 'Conformist' | 'PublishedLanguage'): {
  coupling: 'low' | 'medium' | 'high';
  note: string;
} {
  const table: Record<typeof rel, { coupling: 'low' | 'medium' | 'high'; note: string }> = {
    ACL: { coupling: 'low', note: 'Translates upstream legacy models so core domain stays pure.' },
    OHS: { coupling: 'low', note: 'Provides stable documented public protocol serving multiple consumers.' },
    PublishedLanguage: { coupling: 'low', note: 'Shared versioned interchange schema (OpenAPI, Avro, CloudEvents).' },
    SharedKernel: { coupling: 'high', note: 'Shared code/model requiring tight cross-team coordination.' },
    Conformist: { coupling: 'medium', note: 'Downstream adopts upstream model verbatim; low translation cost, high upstream power.' },
  };
  return table[rel];
}

export function evaluateAtamPoint(affectsMultipleAttributes: boolean, changesOneAttributeSharply: boolean): 'tradeoff_point' | 'sensitivity_point' | 'non_risk' {
  if (affectsMultipleAttributes) return 'tradeoff_point';
  if (changesOneAttributeSharply) return 'sensitivity_point';
  return 'non_risk';
}

export function detectDistributedMonolithRisk(input: {
  sharedDatabase: boolean;
  synchronizedDeploys: boolean;
  longSyncCallChains: boolean;
}): { riskLevel: 'low' | 'moderate' | 'high'; signals: string[] } {
  const signals: string[] = [];
  if (input.sharedDatabase) signals.push('Shared database couples schemas directly across services');
  if (input.synchronizedDeploys) signals.push('Lockstep coordinated deploys defeat independent service velocity');
  if (input.longSyncCallChains) signals.push('Deep sync HTTP/RPC chains compound tail latency and cascading outages');
  const riskLevel = signals.length >= 2 ? 'high' : signals.length === 1 ? 'moderate' : 'low';
  return { riskLevel, signals };
}
