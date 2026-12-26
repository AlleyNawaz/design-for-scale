/**
 * Pure, deterministic simulation & calculation engines for Step 12 Cloud Computing labs.
 * All cost/pricing outputs use clearly labeled editable SAMPLE values (NOT live provider quotes).
 * Zero real cloud SDK calls or credentials.
 */

/* -------------------------------------------------------------------------- */
/* 1. VPC CIDR Parser & Overlap Detector                                      */
/* -------------------------------------------------------------------------- */

export interface ParsedCidr {
  cidr: string;
  start: number;
  end: number;
  prefix: number;
  totalIps: number;
  usableCloudIps: number; // reserves 5 typical AWS/cloud addresses (4 or 5 depending on provider)
}

export function parseCidr(cidr: string): ParsedCidr | null {
  const m = cidr.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!m) return null;
  const octets = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  const prefix = Number(m[5]);
  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) return null;
  const ip = (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const start = (ip & mask) >>> 0;
  const totalIps = Math.pow(2, 32 - prefix);
  const end = (start + totalIps - 1) >>> 0;
  return {
    cidr: cidr.trim(),
    start,
    end,
    prefix,
    totalIps,
    usableCloudIps: Math.max(0, totalIps - 5),
  };
}

export function cidrOverlaps(a: ParsedCidr, b: ParsedCidr): boolean {
  return a.start <= b.end && b.start <= a.end;
}

/* -------------------------------------------------------------------------- */
/* 2. Route Table Longest-Prefix Match                                        */
/* -------------------------------------------------------------------------- */

export interface RouteRule {
  destination: string;
  target: string;
}

export function matchRoute(routes: RouteRule[], destIp: string): RouteRule | null {
  const target = parseCidr(`${destIp}/32`);
  if (!target) return null;
  let best: { rule: RouteRule; prefix: number } | null = null;
  for (const r of routes) {
    const parsed = parseCidr(r.destination);
    if (!parsed) continue;
    if (target.start >= parsed.start && target.start <= parsed.end) {
      if (!best || parsed.prefix > best.prefix) best = { rule: r, prefix: parsed.prefix };
    }
  }
  return best?.rule ?? null;
}

/* -------------------------------------------------------------------------- */
/* 3. Security Group Rule Evaluator                                           */
/* -------------------------------------------------------------------------- */

export interface SgRule {
  port: number;
  sourceCidr: string;
  label: string;
}

export function evaluateSg(rules: SgRule[], sourceIp: string, port: number): { allowed: boolean; warnings: string[] } {
  const src = parseCidr(`${sourceIp}/32`);
  const warnings: string[] = [];
  let allowed = false;
  for (const r of rules) {
    if (r.sourceCidr === '0.0.0.0/0' && (r.port === 22 || r.port === 3389 || r.port === 5432 || r.port === 3306)) {
      warnings.push(`Overly open rule: ${r.label} exposes sensitive port ${r.port} to 0.0.0.0/0.`);
    }
    const parsed = parseCidr(r.sourceCidr);
    if (src && parsed && r.port === port && src.start >= parsed.start && src.start <= parsed.end) {
      allowed = true;
    }
  }
  return { allowed, warnings };
}

/* -------------------------------------------------------------------------- */
/* 4. IAM Policy Evaluator (Explicit Deny > Allow)                            */
/* -------------------------------------------------------------------------- */

export interface IamStatement {
  effect: 'Allow' | 'Deny';
  actions: string[];
  resource: string;
}

function wildcardMatch(pattern: string, value: string): boolean {
  if (pattern === '*') return true;
  if (pattern.endsWith('*')) return value.startsWith(pattern.slice(0, -1));
  return pattern === value;
}

export function evaluateIam(statements: IamStatement[], action: string, resource: string): {
  decision: 'ALLOW' | 'EXPLICIT_DENY' | 'IMPLICIT_DENY';
  excessiveWarnings: string[];
} {
  let matchedAllow = false;
  let matchedDeny = false;
  const excessiveWarnings: string[] = [];
  for (const s of statements) {
    if (s.effect === 'Allow' && (s.actions.includes('*') || s.resource === '*')) {
      excessiveWarnings.push(`Overly broad Allow statement detected (action=${s.actions.join(',')}, resource=${s.resource}).`);
    }
    const actHit = s.actions.some((a) => wildcardMatch(a, action));
    const resHit = wildcardMatch(s.resource, resource);
    if (actHit && resHit) {
      if (s.effect === 'Deny') matchedDeny = true;
      else matchedAllow = true;
    }
  }
  const decision = matchedDeny ? 'EXPLICIT_DENY' : matchedAllow ? 'ALLOW' : 'IMPLICIT_DENY';
  return { decision, excessiveWarnings };
}

/* -------------------------------------------------------------------------- */
/* 5. Autoscaling & Multi-AZ Availability                                     */
/* -------------------------------------------------------------------------- */

export function computeAutoscale(current: number, cpuPct: number, targetCpuPct: number, minCap: number, maxCap: number): number {
  if (targetCpuPct <= 0) return current;
  const desired = Math.ceil(current * (cpuPct / targetCpuPct));
  return Math.max(minCap, Math.min(maxCap, desired));
}

export function parallelAzAvailability(azUptime: number, zones: number): number {
  return 1 - Math.pow(1 - azUptime, Math.max(1, zones));
}

/* -------------------------------------------------------------------------- */
/* 6. Terraform/IaC Drift & Plan Diff                                         */
/* -------------------------------------------------------------------------- */

export interface IacChange {
  key: string;
  op: 'add' | 'change' | 'destroy';
  before?: string;
  after?: string;
}

export function diffIacState(desired: Record<string, string>, actual: Record<string, string>): IacChange[] {
  const keys = Array.from(new Set([...Object.keys(desired), ...Object.keys(actual)])).sort();
  const changes: IacChange[] = [];
  for (const key of keys) {
    const d = desired[key];
    const a = actual[key];
    if (a === undefined && d !== undefined) changes.push({ key, op: 'add', after: d });
    else if (d === undefined && a !== undefined) changes.push({ key, op: 'destroy', before: a });
    else if (d !== a) changes.push({ key, op: 'change', before: a, after: d });
  }
  return changes;
}

/* -------------------------------------------------------------------------- */
/* 7. Sample-Rate Cloud Cost Estimator (Explicitly Non-Live Assumptions)      */
/* -------------------------------------------------------------------------- */

export interface SampleCostInput {
  instances: number;
  instanceHourlySampleUsd: number;
  storageGb: number;
  storagePerGbSampleUsd: number;
  egressGb: number;
  egressPerGbSampleUsd: number;
  lambdaMillions: number;
  lambdaPerMillionSampleUsd: number;
  monthlyUsers: number;
}

export function estimateSampleCloudCost(input: SampleCostInput): {
  computeUsd: number;
  storageUsd: number;
  egressUsd: number;
  serverlessUsd: number;
  totalUsd: number;
  costPerUserUsd: number;
} {
  const hrs = 730;
  const computeUsd = Math.max(0, input.instances) * Math.max(0, input.instanceHourlySampleUsd) * hrs;
  const storageUsd = Math.max(0, input.storageGb) * Math.max(0, input.storagePerGbSampleUsd);
  const egressUsd = Math.max(0, input.egressGb) * Math.max(0, input.egressPerGbSampleUsd);
  const serverlessUsd = Math.max(0, input.lambdaMillions) * Math.max(0, input.lambdaPerMillionSampleUsd);
  const totalUsd = computeUsd + storageUsd + egressUsd + serverlessUsd;
  const costPerUserUsd = input.monthlyUsers > 0 ? totalUsd / input.monthlyUsers : 0;
  return {
    computeUsd: Number(computeUsd.toFixed(2)),
    storageUsd: Number(storageUsd.toFixed(2)),
    egressUsd: Number(egressUsd.toFixed(2)),
    serverlessUsd: Number(serverlessUsd.toFixed(2)),
    totalUsd: Number(totalUsd.toFixed(2)),
    costPerUserUsd: Number(costPerUserUsd.toFixed(4)),
  };
}
