import type { Blueprint } from './schema';

/**
 * Dev-only realistic worst-case fixture (?data=worst) for break-ui stress testing.
 * Covers long names, unbreakable domains, 1-letter labels, huge numbers, missing
 * optionals, and tight SLA budgets without nonsense strings.
 */
export const WORST_CASE_BLUEPRINT: Blueprint = {
  id: 'worst-case-platform',
  name: 'Multi-Region Financial Settlement & Reconciliation Platform (v4-Enterprise)',
  summary:
    'High-throughput cross-border payment ledger serving regulated European, APAC, and North American clearing partners with strict serializable isolation, immutable audit archival, and zero-data-loss failover.',
  domain: 'Distributed Financial Clearing Infrastructure',
  targetSla: 99.999,
  targetP95Ms: 45,
  updatedAt: '2026-12-25T18:00:00.000Z',
  capacity: {
    dau: 999_999_999,
    requestsPerUserPerDay: 240,
    readPercent: 99,
    peakMultiplier: 12,
    avgRequestKb: 4.2,
    avgResponseKb: 38.5,
    writeRecordKb: 16.4,
    retentionYears: 10,
    replicationFactor: 5,
    cacheHitPercent: 94.5,
    workingSetPercent: 35,
    compressionRatio: 0.9,
  },
  nodes: [
    {
      id: 'wc-1',
      kind: 'client',
      label: 'X',
      x: 60,
      y: 180,
      replicas: 1,
      maxRpsPerReplica: 10_000_000,
      latencyMs: 0,
      availability: 0.99999,
      multiAz: true,
    },
    {
      id: 'wc-2',
      kind: 'api_gateway',
      label: 'settlement-gateway-eu-central-1.northwind-industries-holdings.internal',
      x: 310,
      y: 180,
      replicas: 1,
      maxRpsPerReplica: 500,
      latencyMs: 14,
      availability: 0.999,
      multiAz: false,
    },
    {
      id: 'wc-3',
      kind: 'database',
      label: 'Aleksandra Wiśniewska-Kowalczyk Ledger Shard Primary 01 (日本語)',
      subtitle: 'Strict serializable consensus across 5 regions',
      x: 610,
      y: 180,
      replicas: 1,
      maxRpsPerReplica: 1_200,
      latencyMs: 38,
      availability: 0.9985,
      multiAz: false,
    },
  ],
  edges: [
    { id: 'wce-1', sourceId: 'wc-1', targetId: 'wc-2', protocol: 'HTTPS', trafficShare: 1, sync: true },
    { id: 'wce-2', sourceId: 'wc-2', targetId: 'wc-3', label: 'idempotent-write', protocol: 'SQL', trafficShare: 1, sync: true },
  ],
  decisions: [
    {
      id: 'wc-adr-1',
      title: 'Cross-Region Consensus Protocol Selection for Zero-RPO Financial Ledger Replication',
      status: 'proposed',
      context:
        'Regulatory mandates require durable quorum commits across geographically separated jurisdictions while maintaining predictable p95 latency during network partitions.',
      decision: '',
      consequences: '',
      updatedAt: '2026-12-25T18:00:00.000Z',
      criteria: [
        { id: 'c1', label: 'Linearizability under partition', weight: 5 },
        { id: 'c2', label: 'Cross-AZ failover latency', weight: 4 },
      ],
      options: [
        {
          id: 'o1',
          label: 'Raft Quorum with Witness Node',
          summary: 'Bounded latency using regional read leases and fast leader election.',
          scores: { c1: 5, c2: 4 },
        },
      ],
    },
  ],
};
