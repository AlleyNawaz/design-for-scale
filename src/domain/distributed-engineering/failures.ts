import { simulateDelivery, simulateRetryStorm } from '@/domain/ds-sim-engines';

export type FailureKind = 'slow' | 'crash' | 'loss' | 'duplicate' | 'delay' | 'reorder' | 'partition' | 'leader' | 'lag';

export interface FailureReaction {
  kind: FailureKind;
  atMostOnce: string;
  atLeastOnce: string;
  idempotent: string;
}

export function reactToFailure(kind: FailureKind): FailureReaction {
  const table: Record<FailureKind, FailureReaction> = {
    slow: {
      kind,
      atMostOnce: 'A slow node can miss a timeout even though it later finishes the work.',
      atLeastOnce: 'The caller retries and may run the work twice.',
      idempotent: 'The second execution returns the first result and does not apply the side effect again.',
    },
    crash: {
      kind,
      atMostOnce: 'A crash after receive and before reply loses the caller response.',
      atLeastOnce: 'A retry can hit a restarted node that already applied the first attempt.',
      idempotent: 'The restarted node uses the request id and skips a second charge.',
    },
    loss: {
      kind,
      atMostOnce: 'A lost request or reply is gone. The caller cannot tell which.',
      atLeastOnce: 'The caller retries until an acknowledgement returns.',
      idempotent: 'Retries are safe only if the handler records the request id.',
    },
    duplicate: {
      kind,
      atMostOnce: 'A duplicate is ignored only if the sender never retries. Networks still duplicate.',
      atLeastOnce: 'The handler sees the same message twice.',
      idempotent: 'The second copy is recognized and does not change state again.',
    },
    delay: {
      kind,
      atMostOnce: 'A late reply can arrive after the caller already timed out.',
      atLeastOnce: 'The caller may retry while the delayed original is still in flight.',
      idempotent: 'Both copies share one request id, so only one side effect remains.',
    },
    reorder: {
      kind,
      atMostOnce: 'A later update can arrive before an earlier one.',
      atLeastOnce: 'Retries increase the chance of out-of-order delivery.',
      idempotent: 'Idempotency stops duplicates. Ordering still needs a sequence or causal check.',
    },
    partition: {
      kind,
      atMostOnce: 'One side of the partition cannot confirm the other side.',
      atLeastOnce: 'Retries pile up on the unreachable side.',
      idempotent: 'When the partition heals, duplicate retries still need request ids.',
    },
    leader: {
      kind,
      atMostOnce: 'A write sent to a crashed leader has an unknown outcome.',
      atLeastOnce: 'The client retries against the new leader.',
      idempotent: 'The new leader must reject or replay the same client request id.',
    },
    lag: {
      kind,
      atMostOnce: 'A follower read can miss a committed leader write.',
      atLeastOnce: 'Retrying the read later may observe the caught-up value.',
      idempotent: 'Reads are safe to retry. Writes still need request ids.',
    },
  };
  return table[kind];
}

export function deliveryUnderLoss(
  mode: 'at_most_once' | 'at_least_once' | 'at_least_once_idempotent',
  packetDroppedOnce: boolean,
  ackDroppedOnce: boolean,
) {
  return simulateDelivery(mode, packetDroppedOnce, ackDroppedOnce);
}

export function retryStorm(clients: number, retries: number, jitter: boolean) {
  return simulateRetryStorm(clients, retries, jitter ? 'full_jitter' : 'immediate');
}
