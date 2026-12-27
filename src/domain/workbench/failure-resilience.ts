import type { Blueprint } from '../schema';
import { simulateRequest, type FailureKind, type RequestTrace } from './request-flow';

export type FailureScenario =
  | 'database_unavailable'
  | 'cache_unavailable'
  | 'slow_service'
  | 'network_timeout'
  | 'queue_backlog'
  | 'consumer_crash'
  | 'instance_termination'
  | 'auth_failure'
  | 'dependency_failure';

export interface FailureLabResult {
  scenario: FailureScenario;
  baseline: RequestTrace;
  failed: RequestTrace;
  recovered: RequestTrace;
  userVisible: string;
  componentVsSystem: string;
  assumptions: string[];
}

function failuresFor(blueprint: Blueprint, scenario: FailureScenario): Partial<Record<string, FailureKind>> {
  const pick = (kind: string) => blueprint.nodes.find((node) => node.kind === kind)?.id;
  switch (scenario) {
    case 'database_unavailable':
      return pick('database') ? { [pick('database')!]: 'unavailable' } : {};
    case 'cache_unavailable':
      return pick('cache') ? { [pick('cache')!]: 'unavailable' } : {};
    case 'slow_service':
      return pick('service') ? { [pick('service')!]: 'slow' } : {};
    case 'network_timeout':
      return pick('service') ? { [pick('service')!]: 'timeout' } : {};
    case 'auth_failure':
      return pick('api_gateway') ? { [pick('api_gateway')!]: 'auth_down' } : {};
    case 'instance_termination':
    case 'dependency_failure':
      return pick('service') ? { [pick('service')!]: 'crash' } : {};
    case 'queue_backlog':
    case 'consumer_crash':
      return pick('queue') ? { [pick('queue')!]: 'slow' } : {};
  }
}

export function runFailureLab(blueprint: Blueprint, scenario: FailureScenario): FailureLabResult {
  const baseline = simulateRequest(blueprint, { requestId: 'fail-base' });
  const failed = simulateRequest(blueprint, {
    requestId: 'fail-base',
    failures: failuresFor(blueprint, scenario),
  });
  const recovered = simulateRequest(blueprint, { requestId: 'fail-base' });
  return {
    scenario,
    baseline,
    failed,
    recovered,
    userVisible: failed.ok
      ? 'The injected component fault did not fail this request path.'
      : failed.error ?? 'The user-facing request failed.',
    componentVsSystem:
      failed.ok
        ? 'A component fault stayed local because the request path did not depend on the failed hop, or a cache hit avoided it.'
        : 'A component fault became a system-visible failure because the request path depended on that hop.',
    assumptions: [
      'Failure injection stays inside this educational simulator. It does not touch real infrastructure.',
      'Recovery here means the injected fault is removed and the same request is replayed.',
    ],
  };
}

export interface ResilienceCompareInput {
  timeoutMs: number;
  retries: number;
  backoff: boolean;
  jitter: boolean;
  circuitBreaker: boolean;
  bulkhead: boolean;
  dependencyHealthy: boolean;
}

export interface ResilienceCompareResult {
  attempts: number;
  success: boolean;
  addedLoad: number;
  latencyMs: number;
  notes: string[];
}

export function compareResilience(input: ResilienceCompareInput): ResilienceCompareResult {
  const attempts = input.dependencyHealthy ? 1 : 1 + Math.max(0, input.retries);
  const addedLoad = input.dependencyHealthy ? 1 : attempts;
  let latencyMs = input.timeoutMs;
  if (!input.dependencyHealthy) {
    latencyMs = attempts * input.timeoutMs;
    if (input.backoff) latencyMs += 20 + 40 + (input.jitter ? 7 : 0);
  }
  const success = input.dependencyHealthy || (input.retries > 0 && input.timeoutMs >= 50 && !input.circuitBreaker);
  const openCircuit = input.circuitBreaker && !input.dependencyHealthy;
  return {
    attempts: openCircuit ? 1 : attempts,
    success: openCircuit ? false : success && input.dependencyHealthy ? true : input.dependencyHealthy,
    addedLoad: openCircuit ? 1 : addedLoad,
    latencyMs: openCircuit ? 5 : latencyMs,
    notes: [
      input.retries > 1 && !input.backoff
        ? 'Immediate retries can create a retry storm and make an incident worse.'
        : 'Bounded retries with backoff reduce synchronized retry spikes.',
      input.circuitBreaker
        ? 'An open circuit fails fast and sheds load from a sick dependency.'
        : 'Without a circuit breaker, callers keep waiting on a failing dependency.',
      input.bulkhead
        ? 'A bulkhead isolates this dependency so one pool exhaustion does not consume every worker.'
        : 'Without a bulkhead, one slow dependency can occupy the whole worker pool.',
      'Graceful degradation means serving a cheaper or cached response instead of failing the whole page.',
    ],
  };
}
