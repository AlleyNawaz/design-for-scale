import type { Blueprint, TopologyEdge, TopologyNode } from '../schema';
import { readBoolean, readNumber } from './config';
import {
  addLatency,
  emptyLatency,
  retryDelayMs,
  sumLatency,
  type LatencyBreakdown,
} from './latency';

export type HopOutcome = 'ok' | 'cache_hit' | 'cache_miss' | 'retry' | 'timeout' | 'error' | 'rejected';

export interface RequestHop {
  index: number;
  nodeId: string;
  label: string;
  kind: TopologyNode['kind'];
  protocol?: string;
  outcome: HopOutcome;
  why: string;
  latency: LatencyBreakdown;
  cumulativeMs: number;
  metadata: Record<string, string | number | boolean>;
}

export interface RequestTrace {
  requestId: string;
  ok: boolean;
  path: string[];
  hops: RequestHop[];
  totalMs: number;
  error?: string;
  assumptions: string[];
}

export interface RequestSimOptions {
  requestId?: string;
  authenticated?: boolean;
  write?: boolean;
  failures?: Partial<Record<string, FailureKind>>;
  networkMs?: number;
}

export type FailureKind =
  | 'unavailable'
  | 'slow'
  | 'timeout'
  | 'auth_down'
  | 'crash';

function hashKey(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hit(requestId: string, nodeId: string, ratio: number): boolean {
  return hashKey(`${requestId}:${nodeId}`) % 100 < Math.max(0, Math.min(99, ratio));
}

function outgoing(blueprint: Blueprint, nodeId: string): TopologyEdge[] {
  return blueprint.edges
    .filter((edge) => edge.sourceId === nodeId)
    .sort((a, b) => a.id.localeCompare(b.id));
}

function hopLatency(
  node: TopologyNode,
  edge: TopologyEdge | undefined,
  networkMs: number,
  extra: Partial<LatencyBreakdown>,
): LatencyBreakdown {
  const processing = node.kind === 'cache' ? 0 : node.latencyMs;
  return sumLatency({
    networkMs,
    connectionMs: edge && (edge.protocol === 'HTTPS' || edge.protocol === 'HTTP' || edge.protocol === 'WebSocket') ? 4 : 1,
    serializationMs: edge?.protocol === 'gRPC' ? 0.4 : 1.2,
    queueWaitMs: extra.queueWaitMs ?? 0,
    processingMs: extra.processingMs ?? processing,
    cacheMs: extra.cacheMs ?? (node.kind === 'cache' || node.kind === 'cdn' ? node.latencyMs : 0),
    databaseMs: extra.databaseMs ?? (node.kind === 'database' || node.kind === 'replica' ? node.latencyMs : 0),
    retryDelayMs: extra.retryDelayMs ?? 0,
  });
}

export function simulateRequest(blueprint: Blueprint, options: RequestSimOptions = {}): RequestTrace {
  const requestId = options.requestId ?? 'req-1';
  const networkMs = options.networkMs ?? 8;
  const failures = options.failures ?? {};
  const nodes = new Map(blueprint.nodes.map((node) => [node.id, node]));
  const start =
    blueprint.nodes.find((node) => node.kind === 'client') ??
    blueprint.nodes.find((node) => !blueprint.edges.some((edge) => edge.targetId === node.id));

  const hops: RequestHop[] = [];
  const assumptions = [
    'This is a deterministic educational request trace, not a packet capture.',
    'Cache and CDN hits use a hash of the request id so the same inputs replay the same path.',
    'Only one primary synchronous branch is followed at each hop. Parallel fan-out is explained in the latency panel.',
  ];

  if (!start) {
    return {
      requestId,
      ok: false,
      path: [],
      hops: [],
      totalMs: 0,
      error: 'The architecture has no client or entry component.',
      assumptions,
    };
  }

  let current: TopologyNode | undefined = start;
  let previousEdge: TopologyEdge | undefined;
  let cumulative = emptyLatency();
  const visited = new Set<string>();
  const path: string[] = [];
  const authenticated = options.authenticated ?? true;
  const write = options.write ?? false;

  while (current && hops.length < 24) {
    if (visited.has(current.id)) break;
    visited.add(current.id);
    path.push(current.id);

    const failure = failures[current.id] ?? failures[current.kind];
    const timeoutMs = previousEdge?.timeoutMs ?? readNumber(current.config, 'timeoutMs', 2000);
    let outcome: HopOutcome = 'ok';
    let why = `${current.label} handled the request.`;
    const extra: Partial<LatencyBreakdown> = {};
    let stop = false;
    let error: string | undefined;

    if (failure === 'unavailable' || failure === 'crash') {
      outcome = 'error';
      why = `${current.label} is unavailable in this injected scenario.`;
      error = why;
      stop = true;
    } else if (failure === 'auth_down' && (current.componentType === 'auth_service' || current.kind === 'api_gateway')) {
      outcome = 'error';
      why = 'Authentication is unavailable, so the protected request fails closed.';
      error = why;
      stop = true;
    } else if (failure === 'timeout' || failure === 'slow') {
      const slowMs = failure === 'slow' ? current.latencyMs + 400 : timeoutMs + 25;
      extra.processingMs = slowMs;
      if (slowMs > timeoutMs) {
        const retries = previousEdge?.retries ?? readNumber(current.config, 'retries', 0);
        if (retries > 0) {
          outcome = 'retry';
          extra.retryDelayMs = retryDelayMs(1, 20, 10, hashKey(requestId));
          why = `${current.label} exceeded the ${timeoutMs} ms timeout. One retry is attempted with backoff.`;
        } else {
          outcome = 'timeout';
          why = `${current.label} exceeded the ${timeoutMs} ms timeout and no retry budget remains.`;
          error = why;
          stop = true;
        }
      } else {
        why = `${current.label} is slow in this scenario and still finishes inside the timeout.`;
      }
    }

    if (!stop && current.kind === 'cdn') {
      const ratio = readNumber(current.config, 'hitRatio', blueprint.capacity.cacheHitPercent > 0 ? 70 : 40);
      if (!write && hit(requestId, current.id, ratio)) {
        outcome = 'cache_hit';
        why = 'CDN cache hit. The request returns without an origin fetch.';
        stop = true;
      } else {
        outcome = 'cache_miss';
        why = write ? 'Writes are not served from the CDN cache.' : 'CDN cache miss. The request continues to origin.';
      }
    }

    if (!stop && current.kind === 'api_gateway') {
      const authRequired = readBoolean(current.config, 'authRequired', true);
      const rateLimit = readNumber(current.config, 'rateLimitRps', 5000);
      if (authRequired && !authenticated) {
        outcome = 'rejected';
        why = 'API gateway rejected the request because authentication is required and no valid credential was presented.';
        error = why;
        stop = true;
      } else if (blueprint.capacity.dau > 0 && rateLimit < 1) {
        outcome = 'rejected';
        why = 'API gateway rate limit is set too low for this educational scenario.';
        error = why;
        stop = true;
      } else {
        why = authRequired
          ? 'API gateway validated the request and accepted the credential.'
          : 'API gateway routed the request without requiring authentication.';
      }
    }

    if (!stop && current.kind === 'cache') {
      const ratio = readNumber(current.config, 'hitRatio', blueprint.capacity.cacheHitPercent);
      if (!write && hit(requestId, current.id, ratio)) {
        outcome = 'cache_hit';
        why = 'Cache hit. The database is not queried for this read.';
        stop = true;
      } else {
        outcome = 'cache_miss';
        why = write ? 'Write path bypasses a read-hit shortcut and continues to the store.' : 'Cache miss. The request continues to the database.';
      }
    }

    if (!stop && current.kind === 'database' && readBoolean(current.config, 'indexed', true) === false) {
      extra.databaseMs = current.latencyMs * 4;
      why = 'Database lookup is unindexed, so the educational model multiplies database latency.';
    }

    const latency = hopLatency(current, previousEdge, networkMs, extra);
    cumulative = addLatency(cumulative, latency);
    hops.push({
      index: hops.length + 1,
      nodeId: current.id,
      label: current.label,
      kind: current.kind,
      protocol: previousEdge?.protocol,
      outcome,
      why,
      latency,
      cumulativeMs: cumulative.totalMs,
      metadata: {
        replicas: current.replicas,
        timeoutMs,
        write,
        authenticated,
      },
    });

    if (stop || error) {
      return {
        requestId,
        ok: !error,
        path,
        hops,
        totalMs: cumulative.totalMs,
        error,
        assumptions,
      };
    }

    const edges = outgoing(blueprint, current.id);
    const nextEdge =
      current.kind === 'cache' && outcome === 'cache_miss'
        ? edges.find((edge) => {
            const target = nodes.get(edge.targetId);
            return target?.kind === 'database' || target?.kind === 'replica';
          }) ?? edges[0]
        : write
          ? edges.find((edge) => nodes.get(edge.targetId)?.kind === 'database') ??
            edges.find((edge) => edge.sync) ??
            edges[0]
          : edges.find((edge) => edge.sync) ?? edges[0];

    if (!nextEdge) {
      return {
        requestId,
        ok: true,
        path,
        hops,
        totalMs: cumulative.totalMs,
        assumptions,
      };
    }

    previousEdge = nextEdge;
    current = nodes.get(nextEdge.targetId);
  }

  return {
    requestId,
    ok: hops.every((hop) => hop.outcome !== 'error' && hop.outcome !== 'timeout' && hop.outcome !== 'rejected'),
    path,
    hops,
    totalMs: cumulative.totalMs,
    assumptions,
  };
}
