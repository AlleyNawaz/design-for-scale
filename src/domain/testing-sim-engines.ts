// Deterministic pure simulation engines for Step 19: Software Testing & Quality Engineering labs.
// All functions are pure, bounded, side-effect-free, and safe for instant browser execution.

export function equivalencePartitionAge(age: number): 'invalid_negative' | 'minor' | 'adult' | 'senior' | 'invalid_high' {
  if (!Number.isFinite(age) || age < 0) return 'invalid_negative';
  if (age < 18) return 'minor';
  if (age < 65) return 'adult';
  if (age <= 120) return 'senior';
  return 'invalid_high';
}

export function boundaryValues(min: number, max: number): number[] {
  return [min - 1, min, min + 1, Math.round((min + max) / 2), max - 1, max, max + 1];
}

export function evaluateDecisionTable(isMember: boolean, cartTotal: number): { discountPct: number; freeShipping: boolean } {
  if (isMember && cartTotal >= 100) return { discountPct: 15, freeShipping: true };
  if (isMember) return { discountPct: 5, freeShipping: true };
  if (cartTotal >= 100) return { discountPct: 0, freeShipping: true };
  return { discountPct: 0, freeShipping: false };
}

export function transitionOrderState(
  state: 'draft' | 'paid' | 'shipped' | 'cancelled',
  event: 'pay' | 'ship' | 'cancel',
): { next: string; valid: boolean } {
  if (state === 'draft' && event === 'pay') return { next: 'paid', valid: true };
  if (state === 'draft' && event === 'cancel') return { next: 'cancelled', valid: true };
  if (state === 'paid' && event === 'ship') return { next: 'shipped', valid: true };
  if (state === 'paid' && event === 'cancel') return { next: 'cancelled', valid: true };
  return { next: state, valid: false };
}

export function computeMutationScore(killed: number, survived: number, equivalent = 0): {
  mutationScorePct: number;
  totalNonEquivalent: number;
} {
  const denom = Math.max(0, killed + survived);
  return {
    mutationScorePct: denom > 0 ? Number(((killed / denom) * 100).toFixed(1)) : 0,
    totalNonEquivalent: denom + Math.max(0, equivalent) - Math.max(0, equivalent),
  };
}

export function testPyramidMix(unitPct: number, integrationPct: number, e2ePct: number): {
  shape: 'pyramid' | 'ice_cream_cone' | 'diamond';
  feedbackSpeed: string;
} {
  if (unitPct >= 60 && e2ePct <= 15) return { shape: 'pyramid', feedbackSpeed: 'Fast, low maintenance, high isolation' };
  if (e2ePct >= 40) return { shape: 'ice_cream_cone', feedbackSpeed: 'Slow, brittle, expensive CI maintenance' };
  if (integrationPct >= 45) return { shape: 'diamond', feedbackSpeed: 'Testing-trophy integration emphasis' };
  return { shape: 'diamond', feedbackSpeed: 'Balanced service/integration emphasis' };
}

export function checkContractCompatibility(
  providerFields: string[],
  consumerRequired: string[],
): { compatible: boolean; missingFields: string[] } {
  const pSet = new Set(providerFields);
  const missingFields = consumerRequired.filter((f) => !pSet.has(f));
  return { compatible: missingFields.length === 0, missingFields };
}

export function modelLoadRps(concurrentUsers: number, avgResponseMs: number, thinkTimeSec: number): {
  rps: number;
  cycleSec: number;
} {
  const cycleSec = Math.max(0.05, avgResponseMs / 1000 + Math.max(0, thinkTimeSec));
  const rps = Math.max(0, concurrentUsers) / cycleSec;
  return { rps: Number(rps.toFixed(2)), cycleSec: Number(cycleSec.toFixed(3)) };
}

export function latencyPercentiles(samplesMs: number[]): { p50: number; p95: number; p99: number; max: number } {
  if (samplesMs.length === 0) return { p50: 0, p95: 0, p99: 0, max: 0 };
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const at = (p: number) => sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];
  return { p50: at(50), p95: at(95), p99: at(99), max: sorted[sorted.length - 1] };
}

export function computeFlakyRate(flakyRuns: number, totalRuns: number): { flakyPct: number; action: string } {
  const pct = totalRuns > 0 ? (flakyRuns / totalRuns) * 100 : 0;
  const action = pct >= 2 ? 'Quarantine & root-cause immediately' : pct > 0 ? 'Track trend and inspect timing/state' : 'Healthy deterministic suite';
  return { flakyPct: Number(pct.toFixed(2)), action };
}

export function defectEscapeRate(prodDefects: number, totalDefects: number): number {
  return totalDefects > 0 ? Number(((prodDefects / totalDefects) * 100).toFixed(1)) : 0;
}

export function riskPriorityScore(likelihood1to5: number, impact1to5: number): { score: number; tier: 'low' | 'medium' | 'high' | 'critical' } {
  const score = Math.max(1, Math.min(5, likelihood1to5)) * Math.max(1, Math.min(5, impact1to5));
  const tier = score >= 16 ? 'critical' : score >= 10 ? 'high' : score >= 5 ? 'medium' : 'low';
  return { score, tier };
}

export function evaluateQualityGate(input: {
  unitPassPct: number;
  branchCoveragePct: number;
  mutationScorePct: number;
  criticalVulns: number;
  p95Ms: number;
}): { passed: boolean; blockers: string[] } {
  const blockers: string[] = [];
  if (input.unitPassPct < 100) blockers.push('Unit tests failing');
  if (input.branchCoveragePct < 75) blockers.push('Branch coverage < 75%');
  if (input.mutationScorePct < 65) blockers.push('Mutation score < 65%');
  if (input.criticalVulns > 0) blockers.push('Unresolved critical vulnerabilities');
  if (input.p95Ms > 250) blockers.push('p95 latency > 250ms regression');
  return { passed: blockers.length === 0, blockers };
}

function relativeLuminance(rgb: [number, number, number]): number {
  const ch = rgb.map((v) => {
    const s = Math.max(0, Math.min(255, v)) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function wcagContrastRatio(fg: [number, number, number], bg: [number, number, number]): {
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
} {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return {
    ratio: Number(ratio.toFixed(2)),
    passesAA: ratio >= 4.5,
    passesAAA: ratio >= 7.0,
  };
}

export function checkHttpStatusExpectation(actual: number, expected: number): { ok: boolean; category: string } {
  const category = actual >= 500 ? '5xx server error' : actual >= 400 ? '4xx client error' : actual >= 300 ? '3xx redirect' : actual >= 200 ? '2xx success' : '1xx info';
  return { ok: actual === expected, category };
}

export function recommendTestStrategy(opts: {
  regulated: boolean;
  distributedEvents: boolean;
  aiProbabilistic: boolean;
}): { layers: string[]; notes: string[] } {
  const layers = ['Static analysis (ESLint/TS/SAST)', 'Fast unit + property tests', 'API & contract tests'];
  const notes: string[] = ['Keep E2E tests focused on critical revenue/auth journeys.'];
  if (opts.regulated) {
    layers.push('Traceability matrix & audit evidence');
    notes.push('Retain immutable sign-off logs and authorization verification.');
  }
  if (opts.distributedEvents) {
    layers.push('Duplicate/out-of-order replay & chaos tests');
    notes.push('Verify idempotency keys and dead-letter recovery.');
  }
  if (opts.aiProbabilistic) {
    layers.push('Golden eval CI, RAG faithfulness & OWASP LLM 2026 checks');
    notes.push('Test deterministic host tool gates separately from model outputs.');
  }
  return { layers, notes };
}
