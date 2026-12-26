import { DEFAULT_RATE_LIMITS, type RateLimitConfig } from './types';
import { ProcessRateLimiter } from './rate-limit';
import { PlatformStore } from './store';

export interface PlatformRuntimeOptions {
  mode?: 'local' | 'test';
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  fetchImpl?: typeof fetch;
  allowLoopbackWebhooks?: boolean;
  bootstrapSecret?: string | null;
  rateLimits?: Partial<RateLimitConfig>;
  webhookTimeoutMs?: number;
  webhookMaxAttempts?: number;
  webhookBackoffMs?: number[];
}

export interface PlatformRuntime {
  mode: 'local' | 'test';
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  fetchImpl: typeof fetch;
  allowLoopbackWebhooks: boolean;
  bootstrapSecret: string | null;
  rateLimits: RateLimitConfig;
  webhookTimeoutMs: number;
  webhookMaxAttempts: number;
  webhookBackoffMs: number[];
  store: PlatformStore;
  limiter: ProcessRateLimiter;
  flushDeliveries: () => Promise<void>;
}

export function createPlatformRuntime(options: PlatformRuntimeOptions = {}): PlatformRuntime {
  const now = options.now ?? (() => Date.now());
  const runtime: PlatformRuntime = {
    mode: options.mode ?? 'local',
    now,
    sleep: options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms))),
    fetchImpl: options.fetchImpl ?? fetch,
    allowLoopbackWebhooks: options.allowLoopbackWebhooks ?? options.mode === 'test',
    bootstrapSecret: options.bootstrapSecret ?? null,
    rateLimits: { ...DEFAULT_RATE_LIMITS, ...options.rateLimits },
    webhookTimeoutMs: options.webhookTimeoutMs ?? 2000,
    webhookMaxAttempts: options.webhookMaxAttempts ?? 3,
    webhookBackoffMs: options.webhookBackoffMs ?? [50, 200, 800],
    store: new PlatformStore(),
    limiter: new ProcessRateLimiter(now),
    flushDeliveries: async () => undefined,
  };
  return runtime;
}
