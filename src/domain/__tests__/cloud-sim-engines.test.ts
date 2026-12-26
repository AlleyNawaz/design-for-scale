import { describe, expect, it } from 'vitest';
import {
  cidrOverlaps,
  computeAutoscale,
  diffIacState,
  estimateSampleCloudCost,
  evaluateIam,
  evaluateSg,
  matchRoute,
  parallelAzAvailability,
  parseCidr,
} from '../cloud-sim-engines';

describe('Step 12 cloud simulation and cost engines', () => {
  it('parses valid CIDRs, rejects invalid ones, and detects overlaps', () => {
    const a = parseCidr('10.0.1.0/24')!;
    const b = parseCidr('10.0.1.128/25')!;
    const c = parseCidr('10.0.2.0/24')!;
    expect(a.totalIps).toBe(256);
    expect(a.usableCloudIps).toBe(251);
    expect(cidrOverlaps(a, b)).toBe(true);
    expect(cidrOverlaps(a, c)).toBe(false);
    expect(parseCidr('999.0.0.0/24')).toBeNull();
    expect(parseCidr('10.0.0.0/33')).toBeNull();
  });

  it('picks longest-prefix route and flags open SSH/DB security group rules', () => {
    const routes = [
      { destination: '0.0.0.0/0', target: 'igw-1' },
      { destination: '10.0.0.0/16', target: 'local' },
    ];
    expect(matchRoute(routes, '10.0.5.9')?.target).toBe('local');
    expect(matchRoute(routes, '8.8.8.8')?.target).toBe('igw-1');

    const sg = evaluateSg([{ port: 22, sourceCidr: '0.0.0.0/0', label: 'ssh' }], '1.2.3.4', 22);
    expect(sg.allowed).toBe(true);
    expect(sg.warnings.length).toBe(1);
  });

  it('enforces explicit IAM Deny over Allow and flags wildcard policies', () => {
    const res = evaluateIam(
      [
        { effect: 'Allow', actions: ['*'], resource: '*' },
        { effect: 'Deny', actions: ['s3:DeleteBucket'], resource: 'arn:aws:s3:::prod' },
      ],
      's3:DeleteBucket',
      'arn:aws:s3:::prod',
    );
    expect(res.decision).toBe('EXPLICIT_DENY');
    expect(res.excessiveWarnings.length).toBe(1);
    expect(evaluateIam([], 's3:GetObject', 'arn:aws:s3:::logs').decision).toBe('IMPLICIT_DENY');
  });

  it('computes autoscaling caps, multi-AZ availability, IaC drift, and sample costs', () => {
    expect(computeAutoscale(2, 90, 50, 1, 6)).toBe(4);
    expect(computeAutoscale(4, 95, 20, 1, 6)).toBe(6);
    expect(parallelAzAvailability(0.99, 2)).toBeCloseTo(0.9999, 4);

    const diff = diffIacState({ vpc: 'v1', db: 'pg16' }, { vpc: 'v1', db: 'pg15', old: 'x' });
    expect(diff).toEqual([
      { key: 'db', op: 'change', before: 'pg15', after: 'pg16' },
      { key: 'old', op: 'destroy', before: 'x' },
    ]);

    const cost = estimateSampleCloudCost({
      instances: 2,
      instanceHourlySampleUsd: 0.1,
      storageGb: 100,
      storagePerGbSampleUsd: 0.023,
      egressGb: 50,
      egressPerGbSampleUsd: 0.09,
      lambdaMillions: 1,
      lambdaPerMillionSampleUsd: 0.2,
      monthlyUsers: 1000,
    });
    expect(cost.computeUsd).toBe(146);
    expect(cost.totalUsd).toBeCloseTo(153, 2);
    expect(cost.costPerUserUsd).toBeCloseTo(0.153, 4);
  });
});
