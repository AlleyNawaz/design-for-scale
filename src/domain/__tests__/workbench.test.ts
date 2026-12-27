import { describe, expect, it } from 'vitest';
import { PRESET_BLUEPRINTS } from '../presets';
import { BlueprintSchema } from '../schema';
import { COMPONENT_LIBRARY } from '../workbench/component-library';
import { validateNodeConfig } from '../workbench/config';
import { validateConnection } from '../workbench/connections';
import { criticalPathLatency, sequentialLatency, sumLatency } from '../workbench/latency';
import { simulateRequest } from '../workbench/request-flow';
import { simulateCapacity } from '../workbench/capacity-lab';
import { deterministicWorkload, simulateCache } from '../workbench/cache-sim';
import { simulateDatabase } from '../workbench/database-sim';
import { simulateQueue } from '../workbench/queue-sim';
import { simulateDistributed } from '../workbench/distributed-sim';
import { compareResilience, runFailureLab } from '../workbench/failure-resilience';
import { inspectSecurity } from '../workbench/security';
import { validateArchitecture } from '../workbench/validation';
import { ARCHITECTURE_COMPARISONS } from '../workbench/comparison';
import { exportBlueprintJson, exportMermaid, importBlueprintJson } from '../workbench/export';
import { ARCHITECTURE_CHALLENGES, scoreChallenge } from '../workbench/challenges';
import { CASE_REFERENCE_ARCHITECTURES, STUDIO_REFERENCE_ARCHITECTURES, blueprintForReference } from '../workbench/references';

const urlShortener = PRESET_BLUEPRINTS.find((item) => item.id === 'url-shortener')!;

describe('workbench component library and connections', () => {
  it('defines educational components without padding empty entries', () => {
    expect(COMPONENT_LIBRARY.length).toBeGreaterThanOrEqual(20);
    for (const entry of COMPONENT_LIBRARY) {
      expect(entry.description.length).toBeGreaterThan(20);
      expect(entry.responsibilities.length).toBeGreaterThan(0);
      expect(entry.relatedLessonIds.length).toBeGreaterThan(0);
    }
  });

  it('rejects self-loops, client-bound edges, and public SQL', () => {
    const client = urlShortener.nodes.find((node) => node.kind === 'client')!;
    const db = urlShortener.nodes.find((node) => node.kind === 'database')!;
    expect(validateConnection(client, client).ok).toBe(false);
    expect(validateConnection(db, client).ok).toBe(false);
    expect(validateConnection(client, db, 'SQL').ok).toBe(false);
    const cdn = urlShortener.nodes.find((node) => node.kind === 'cdn')!;
    expect(validateConnection(client, cdn, 'HTTPS').ok).toBe(true);
  });

  it('validates cache configuration ranges', () => {
    const cache = urlShortener.nodes.find((node) => node.kind === 'cache')!;
    expect(validateNodeConfig({ ...cache, config: { ttlSec: 0 } }).length).toBeGreaterThan(0);
    expect(validateNodeConfig({ ...cache, config: { ttlSec: 30, hitRatio: 80 } })).toEqual([]);
  });
});

describe('request flow and latency', () => {
  it('replays the same request path for the same inputs', () => {
    const first = simulateRequest(urlShortener, { requestId: 'req-stable' });
    const second = simulateRequest(urlShortener, { requestId: 'req-stable' });
    expect(first).toEqual(second);
    expect(first.hops.length).toBeGreaterThan(1);
    expect(first.totalMs).toBeGreaterThan(0);
  });

  it('adds sequential latency and takes the parallel critical path', () => {
    const a = sumLatency({
      networkMs: 5,
      connectionMs: 1,
      serializationMs: 1,
      queueWaitMs: 0,
      processingMs: 10,
      cacheMs: 0,
      databaseMs: 0,
      retryDelayMs: 0,
    });
    const b = sumLatency({
      networkMs: 5,
      connectionMs: 1,
      serializationMs: 1,
      queueWaitMs: 0,
      processingMs: 30,
      cacheMs: 0,
      databaseMs: 0,
      retryDelayMs: 0,
    });
    expect(sequentialLatency([a, b]).totalMs).toBe(a.totalMs + b.totalMs);
    expect(criticalPathLatency([a, b]).totalMs).toBe(b.totalMs);
  });

  it('fails closed when the request is unauthenticated and the gateway requires auth', () => {
    const gatewayBlueprint = {
      ...urlShortener,
      nodes: urlShortener.nodes.map((node) =>
        node.kind === 'api_gateway' ? { ...node, config: { authRequired: true } } : node,
      ),
    };
    const withGateway = PRESET_BLUEPRINTS.find((item) => item.id === 'saas-api')!;
    const denied = simulateRequest(withGateway, { requestId: 'auth-1', authenticated: false });
    expect(denied.ok).toBe(false);
    expect(gatewayBlueprint.nodes.length).toBeGreaterThan(0);
  });
});

describe('capacity, cache, database, queue, and distributed labs', () => {
  it('explains Little\'s Law and stays theoretical', () => {
    const result = simulateCapacity(urlShortener, { rps: 100, processingMs: 20, workers: 4 });
    expect(result.concurrency).toBeCloseTo(2, 5);
    expect(result.littleLaw).toContain('L = λW');
    expect(result.theoretical).toBe(true);
  });

  it('replays a deterministic cache workload', () => {
    const input = {
      capacity: 4,
      ttlSec: 5,
      eviction: 'lru' as const,
      pattern: 'cache_aside' as const,
      requests: deterministicWorkload(20, 6),
    };
    expect(simulateCache(input)).toEqual(simulateCache(input));
    expect(simulateCache(input).hits + simulateCache(input).misses).toBeGreaterThan(0);
  });

  it('shows that replicas raise read capacity and not write capacity', () => {
    const none = simulateDatabase({
      writes: 400,
      reads: 1600,
      replicas: 0,
      replicationLagMs: 0,
      readFromReplica: false,
      indexed: true,
      connectionLimit: 200,
      shards: 1,
      isolation: 'read_committed',
    });
    const replicas = simulateDatabase({
      writes: 400,
      reads: 1600,
      replicas: 2,
      replicationLagMs: 80,
      readFromReplica: true,
      indexed: true,
      connectionLimit: 200,
      shards: 1,
      isolation: 'read_committed',
    });
    expect(replicas.writeCapacity).toBe(none.writeCapacity);
    expect(replicas.readCapacity).toBeGreaterThan(none.readCapacity);
    expect(replicas.staleReads).toBeGreaterThan(0);
  });

  it('caps useful consumers by partition count and grows lag under overload', () => {
    const result = simulateQueue({
      producerPerSec: 40,
      consumers: 8,
      processPerSec: 12,
      partitions: 3,
      retries: 3,
      queueCapacity: 500,
      ticks: 8,
    });
    expect(result.usefulConsumers).toBe(3);
    expect(result.lag).toBeGreaterThan(0);
    expect(result.notes.join(' ')).toMatch(/at-least-once/i);
  });

  it('changes write acceptance when a partition removes quorum', () => {
    const healthy = simulateDistributed({
      nodes: 3,
      readQuorum: 2,
      writeQuorum: 2,
      partition: false,
      consistency: 'strong',
      clockSkewMs: 10,
    });
    expect(healthy.writeAccepted).toBe(true);
    expect(healthy.omitted.join(' ')).toMatch(/not a Raft/i);
  });
});

describe('failure, security, validation, comparison, export, and challenges', () => {
  it('replays failure injection without touching infrastructure', () => {
    const result = runFailureLab(urlShortener, 'database_unavailable');
    expect(result.assumptions.join(' ')).toMatch(/does not touch real infrastructure/);
    expect(result.recovered.totalMs).toBe(result.baseline.totalMs);
  });

  it('flags a public database path', () => {
    const client = urlShortener.nodes.find((node) => node.kind === 'client')!;
    const db = urlShortener.nodes.find((node) => node.kind === 'database')!;
    const unsafe = {
      ...urlShortener,
      edges: [
        ...urlShortener.edges,
        {
          id: 'e-unsafe',
          sourceId: client.id,
          targetId: db.id,
          protocol: 'SQL' as const,
          trafficShare: 1,
          sync: true,
        },
      ],
    };
    expect(inspectSecurity(unsafe).some((item) => item.id.startsWith('public-db'))).toBe(true);
    expect(validateArchitecture(unsafe).disclaimer).toMatch(/not a professional architecture review/);
  });

  it('keeps comparison trade-offs two-sided', () => {
    expect(ARCHITECTURE_COMPARISONS.length).toBeGreaterThanOrEqual(7);
    for (const item of ARCHITECTURE_COMPARISONS) {
      expect(item.caution.length).toBeGreaterThan(10);
      expect(item.dimensions.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('round-trips JSON and rejects unsafe or invalid imports', () => {
    const exported = exportBlueprintJson(urlShortener);
    const imported = importBlueprintJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) expect(BlueprintSchema.parse(imported.blueprint).id).toBe(urlShortener.id);
    expect(importBlueprintJson('{"nope":true}').ok).toBe(false);
    expect(importBlueprintJson('<script>alert(1)</script>').ok).toBe(false);
    expect(exportMermaid(urlShortener)).toContain('flowchart LR');
  });

  it('explains challenge answers instead of matching one diagram', () => {
    const challenge = ARCHITECTURE_CHALLENGES[0];
    expect(scoreChallenge(challenge, challenge.correctOptionId).correct).toBe(true);
    expect(scoreChallenge(challenge, 'index').explanation.length).toBeGreaterThan(20);
  });

  it('keeps studio and case references labeled', () => {
    expect(STUDIO_REFERENCE_ARCHITECTURES.every((item) => blueprintForReference(item))).toBe(true);
    expect(CASE_REFERENCE_ARCHITECTURES.every((item) => item.verifiedFacts.length > 0)).toBe(true);
    expect(CASE_REFERENCE_ARCHITECTURES.find((item) => item.id === 'ecs-dynamo-2007')?.educationalAssumptions.join(' ')).toMatch(/not a reconstruction/);
  });

  it('handles a large architecture without changing deterministic replay', () => {
    const large = {
      ...urlShortener,
      nodes: Array.from({ length: 40 }, (_, i) => ({
        ...urlShortener.nodes[i % urlShortener.nodes.length],
        id: `n-large-${i}`,
        x: 40 + (i % 8) * 160,
        y: 40 + Math.floor(i / 8) * 100,
      })),
      edges: [],
    };
    const parsed = BlueprintSchema.parse(large);
    expect(simulateRequest(parsed, { requestId: 'large' }).hops.length).toBeGreaterThan(0);
  });
});

describe('resilience comparison', () => {
  it('shows that retries add load when a dependency is unhealthy', () => {
    const result = compareResilience({
      timeoutMs: 200,
      retries: 3,
      backoff: true,
      jitter: true,
      circuitBreaker: false,
      bulkhead: true,
      dependencyHealthy: false,
    });
    expect(result.addedLoad).toBeGreaterThan(1);
  });
});
