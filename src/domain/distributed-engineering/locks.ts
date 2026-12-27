import { acquireLease, createLockState, writeWithFencing, type LockServiceState } from '@/domain/ds-sim-engines';

export function createDistributedLock(): LockServiceState {
  return createLockState();
}

export function takeLease(state: LockServiceState, clientId: string, ttlSec: number): number | null {
  return acquireLease(state, clientId, ttlSec);
}

export function advanceLockClock(state: LockServiceState, seconds: number): void {
  state.now += seconds;
  state.events.push(`Clock advanced to t=${state.now}s.`);
}

export function writeLockedResource(
  state: LockServiceState,
  clientId: string,
  token: number,
  value: string,
  enforceFencing: boolean,
): boolean {
  return writeWithFencing(state, clientId, token, value, enforceFencing);
}

export function staleHolderScenario(): {
  firstToken: number;
  secondToken: number;
  fencedReject: boolean;
  unfencedOverwrite: boolean;
} {
  const safe = createLockState();
  const firstToken = acquireLease(safe, 'client-A', 10)!;
  safe.now = 12;
  const secondToken = acquireLease(safe, 'client-B', 10)!;
  writeWithFencing(safe, 'client-B', secondToken, 'safe-B', true);
  const fencedReject = !writeWithFencing(safe, 'client-A', firstToken, 'stale-A', true);

  const unsafe = createLockState();
  const unsafeFirst = acquireLease(unsafe, 'client-A', 10)!;
  unsafe.now = 12;
  const unsafeSecond = acquireLease(unsafe, 'client-B', 10)!;
  writeWithFencing(unsafe, 'client-B', unsafeSecond, 'safe-B', false);
  const unfencedOverwrite = writeWithFencing(unsafe, 'client-A', unsafeFirst, 'stale-A', false);
  return { firstToken, secondToken, fencedReject, unfencedOverwrite };
}
