import type { NodeConfig, NodeKind, TopologyNode } from '../schema';
import { defaultComponentType } from './component-library';

export interface ConfigField {
  key: string;
  label: string;
  kind: 'number' | 'select' | 'boolean';
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string; label: string }>;
  effect: string;
}

const FIELDS: Record<string, ConfigField[]> = {
  load_balancer: [
    {
      key: 'strategy',
      label: 'Distribution strategy',
      kind: 'select',
      options: [
        { value: 'round_robin', label: 'Round robin' },
        { value: 'least_conn', label: 'Least connections' },
        { value: 'random', label: 'Random' },
      ],
      effect: 'Round robin is even when requests are similar. Least connections helps when some requests stay open longer.',
    },
    {
      key: 'healthChecks',
      label: 'Health checks enabled',
      kind: 'boolean',
      effect: 'Without health checks, traffic continues to failed instances.',
    },
    {
      key: 'timeoutMs',
      label: 'Upstream timeout (ms)',
      kind: 'number',
      min: 10,
      max: 30_000,
      effect: 'A short timeout fails fast. A long timeout holds connections during a slow dependency.',
    },
  ],
  api_gateway: [
    {
      key: 'authRequired',
      label: 'Authentication required',
      kind: 'boolean',
      effect: 'Protected routes fail closed when authentication is missing or the auth service is down.',
    },
    {
      key: 'rateLimitRps',
      label: 'Rate limit (RPS)',
      kind: 'number',
      min: 1,
      max: 1_000_000,
      effect: 'Requests above the limit are rejected before they reach backend services.',
    },
    {
      key: 'validateRequests',
      label: 'Request validation',
      kind: 'boolean',
      effect: 'Invalid payloads fail at the gateway instead of consuming service capacity.',
    },
  ],
  cache: [
    {
      key: 'capacityKeys',
      label: 'Cache capacity (keys)',
      kind: 'number',
      min: 1,
      max: 1_000_000,
      effect: 'When the cache is full, eviction removes keys and hit ratio falls.',
    },
    {
      key: 'ttlSec',
      label: 'TTL (seconds)',
      kind: 'number',
      min: 1,
      max: 86_400,
      effect: 'Shorter TTL keeps data fresher and increases miss traffic.',
    },
    {
      key: 'eviction',
      label: 'Eviction policy',
      kind: 'select',
      options: [
        { value: 'lru', label: 'LRU' },
        { value: 'lfu', label: 'LFU' },
        { value: 'fifo', label: 'FIFO' },
      ],
      effect: 'LRU keeps recently used keys. LFU keeps frequently used keys. FIFO evicts oldest inserts.',
    },
    {
      key: 'hitRatio',
      label: 'Assumed hit ratio (%)',
      kind: 'number',
      min: 0,
      max: 99,
      effect: 'Educational assumption used by the request simulator. It is not a measured production hit rate.',
    },
  ],
  database: [
    {
      key: 'storageGb',
      label: 'Storage capacity (GB)',
      kind: 'number',
      min: 1,
      max: 1_000_000,
      effect: 'Educational storage ceiling for growth estimates. It is not a provisioned disk.',
    },
    {
      key: 'readShare',
      label: 'Read workload (%)',
      kind: 'number',
      min: 0,
      max: 100,
      effect: 'Read-heavy workloads can use replicas. Writes still go to the primary.',
    },
    {
      key: 'replicationLagMs',
      label: 'Replication lag (ms)',
      kind: 'number',
      min: 0,
      max: 60_000,
      effect: 'Replica reads inside the lag window can return stale data.',
    },
    {
      key: 'indexed',
      label: 'Lookup indexed',
      kind: 'boolean',
      effect: 'An unindexed lookup scans more rows and raises database latency.',
    },
    {
      key: 'connectionLimit',
      label: 'Connection limit',
      kind: 'number',
      min: 1,
      max: 10_000,
      effect: 'When callers exceed the pool, requests wait or fail even if CPU is free.',
    },
  ],
  replica: [
    {
      key: 'replicationLagMs',
      label: 'Replication lag (ms)',
      kind: 'number',
      min: 0,
      max: 60_000,
      effect: 'Lag is the main consistency cost of reading from a replica.',
    },
  ],
  queue: [
    {
      key: 'consumers',
      label: 'Consumer count',
      kind: 'number',
      min: 1,
      max: 256,
      effect: 'More consumers help until partitions or downstream stores saturate.',
    },
    {
      key: 'processPerSec',
      label: 'Processing throughput per consumer',
      kind: 'number',
      min: 1,
      max: 100_000,
      effect: 'Consumer throughput times useful consumers is the drain rate.',
    },
    {
      key: 'retentionHours',
      label: 'Retention (hours)',
      kind: 'number',
      min: 1,
      max: 720,
      effect: 'Retention is how long unread or replayable messages stay available.',
    },
    {
      key: 'maxRetries',
      label: 'Retry count',
      kind: 'number',
      min: 0,
      max: 20,
      effect: 'After the retry budget, poison messages should move to a dead-letter queue.',
    },
    {
      key: 'partitions',
      label: 'Partition count',
      kind: 'number',
      min: 1,
      max: 256,
      effect: 'Consumers above the partition count in one group sit idle.',
    },
    {
      key: 'queueCapacity',
      label: 'Queue capacity',
      kind: 'number',
      min: 1,
      max: 1_000_000,
      effect: 'When the queue is full, producers are blocked or messages are rejected.',
    },
  ],
  service: [
    {
      key: 'timeoutMs',
      label: 'Dependency timeout (ms)',
      kind: 'number',
      min: 10,
      max: 30_000,
      effect: 'Timeouts stop a slow dependency from holding every worker thread.',
    },
    {
      key: 'retries',
      label: 'Retry limit',
      kind: 'number',
      min: 0,
      max: 5,
      effect: 'Retries help transient faults and amplify load during an outage.',
    },
    {
      key: 'circuitBreaker',
      label: 'Circuit breaker',
      kind: 'boolean',
      effect: 'An open circuit fails fast instead of sending more traffic to a sick dependency.',
    },
  ],
};

const DEFAULTS: Record<string, NodeConfig> = {
  load_balancer: { strategy: 'round_robin', healthChecks: true, timeoutMs: 2000 },
  api_gateway: { authRequired: true, rateLimitRps: 5000, validateRequests: true },
  cache: { capacityKeys: 10_000, ttlSec: 60, eviction: 'lru', hitRatio: 85 },
  database: { storageGb: 500, readShare: 80, replicationLagMs: 50, indexed: true, connectionLimit: 200 },
  replica: { replicationLagMs: 50 },
  queue: { consumers: 3, processPerSec: 200, retentionHours: 24, maxRetries: 5, partitions: 3, queueCapacity: 10_000 },
  service: { timeoutMs: 800, retries: 1, circuitBreaker: true },
  worker: { timeoutMs: 5000, retries: 3, circuitBreaker: false },
  cdn: { hitRatio: 70, ttlSec: 300 },
};

export function configFieldsFor(node: TopologyNode): ConfigField[] {
  const type = node.componentType ?? defaultComponentType(node.kind);
  if (type === 'waf' || type === 'reverse_proxy') return FIELDS.api_gateway ?? [];
  if (type === 'document_db') return FIELDS.database ?? [];
  if (type === 'key_value') return FIELDS.cache ?? [];
  if (type === 'event_stream') return FIELDS.queue ?? [];
  if (type === 'read_replica') return FIELDS.replica ?? [];
  if (type === 'auth_service' || type === 'monolith' || type === 'microservice' || type === 'websocket_gateway') {
    return FIELDS.service ?? [];
  }
  if (type === 'scheduler') return FIELDS.worker ?? FIELDS.service ?? [];
  return FIELDS[node.kind] ?? [];
}

export function defaultConfigFor(kind: NodeKind, componentType?: string): NodeConfig {
  if (componentType === 'cdn' || kind === 'cdn') return { ...(DEFAULTS.cdn ?? {}) };
  if (componentType === 'document_db') return { ...(DEFAULTS.database ?? {}) };
  if (componentType === 'key_value') return { ...(DEFAULTS.cache ?? {}) };
  if (componentType === 'event_stream') return { ...(DEFAULTS.queue ?? {}) };
  return { ...(DEFAULTS[kind] ?? {}) };
}

export function readNumber(config: NodeConfig | undefined, key: string, fallback: number): number {
  const value = config?.[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function readBoolean(config: NodeConfig | undefined, key: string, fallback: boolean): boolean {
  const value = config?.[key];
  return typeof value === 'boolean' ? value : fallback;
}

export function readString(config: NodeConfig | undefined, key: string, fallback: string): string {
  const value = config?.[key];
  return typeof value === 'string' ? value : fallback;
}

export function validateNodeConfig(node: TopologyNode): string[] {
  const errors: string[] = [];
  const fields = configFieldsFor(node);
  const config = node.config ?? {};
  for (const field of fields) {
    const value = config[field.key];
    if (value === undefined) continue;
    if (field.kind === 'number') {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        errors.push(`${field.label} must be a number.`);
        continue;
      }
      if (field.min !== undefined && value < field.min) errors.push(`${field.label} must be at least ${field.min}.`);
      if (field.max !== undefined && value > field.max) errors.push(`${field.label} must be at most ${field.max}.`);
    }
    if (field.kind === 'boolean' && typeof value !== 'boolean') {
      errors.push(`${field.label} must be true or false.`);
    }
    if (field.kind === 'select' && typeof value === 'string' && field.options && !field.options.some((o) => o.value === value)) {
      errors.push(`${field.label} has an unsupported value.`);
    }
  }
  return errors;
}

export function mergeConfig(node: TopologyNode, patch: NodeConfig): NodeConfig {
  return { ...defaultConfigFor(node.kind, node.componentType), ...node.config, ...patch };
}
