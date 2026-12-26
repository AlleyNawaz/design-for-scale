import { describe, expect, it } from 'vitest';
import {
  assignPartitions,
  buildSessionWindows,
  checkIsrWrite,
  computeConsumerLag,
  replayAccountEvents,
  routeExchange,
  simulateBackpressure,
  simulateProducerProfile,
  tumbleAggregate,
} from '../messaging-sim-engines';

describe('Step 11 messaging and stream processing engines', () => {
  it('routes RabbitMQ direct, fanout, and wildcard topic exchanges', () => {
    const bindings = [
      { queue: 'billing', pattern: 'order.*' },
      { queue: 'audit', pattern: 'order.#' },
      { queue: 'eu', pattern: 'order.eu.paid' },
    ];
    expect(routeExchange('direct', bindings, 'order.eu.paid')).toEqual(['eu']);
    expect(routeExchange('fanout', bindings, 'anything')).toEqual(['audit', 'billing', 'eu']);
    expect(routeExchange('topic', bindings, 'order.paid')).toEqual(['audit', 'billing']);
    expect(routeExchange('topic', bindings, 'order.eu.paid')).toEqual(['audit', 'eu']);
  });

  it('assigns partitions across consumer groups and leaves extra consumers idle', () => {
    const assign = assignPartitions(3, ['c1', 'c2', 'c3', 'c4'], 'round-robin');
    expect(assign.c1).toEqual([0]);
    expect(assign.c2).toEqual([1]);
    expect(assign.c3).toEqual([2]);
    expect(assign.c4).toEqual([]);
    expect(computeConsumerLag([100, 50, 75], [80, 50, 60])).toBe(35);
  });

  it('models simulated producer batching/acks and ISR write durability rejection', () => {
    const fast = simulateProducerProfile({ batchSizeKb: 64, lingerMs: 20, acks: '1', compression: 'lz4', idempotent: true });
    const safe = simulateProducerProfile({ batchSizeKb: 16, lingerMs: 0, acks: 'all', compression: 'none', idempotent: false });
    expect(fast.estThroughputScore).toBeGreaterThan(safe.estThroughputScore);
    expect(checkIsrWrite('all', 2, 1).accepted).toBe(false);
    expect(checkIsrWrite('all', 2, 2).accepted).toBe(true);
    expect(checkIsrWrite('all', 2, 0).accepted).toBe(false);
  });

  it('replays event-sourced ledger identically with or without snapshots', () => {
    const events = [
      { seq: 1, type: 'deposit' as const, amount: 100 },
      { seq: 2, type: 'withdraw' as const, amount: 30 },
      { seq: 3, type: 'deposit' as const, amount: 50 },
    ];
    const full = replayAccountEvents(events);
    const snap = replayAccountEvents(events, { uptoSeq: 2, balance: 70 });
    expect(full).toEqual({ balance: 120, eventsApplied: 3 });
    expect(snap).toEqual({ balance: 120, eventsApplied: 1 });
  });

  it('computes tumbling windows, watermark late drops, session windows, and backpressure drops', () => {
    const res = tumbleAggregate(
      [
        { id: 'e1', eventTimeSec: 5, value: 1 },
        { id: 'e2', eventTimeSec: 12, value: 3 },
        { id: 'e3', eventTimeSec: 2, value: 9 },
      ],
      10,
      10,
      0,
    );
    expect(res.windows).toEqual({ '[10s,20s)': 3 });
    expect(res.droppedLate.map((e) => e.id).sort()).toEqual(['e1', 'e3']);

    const sessions = buildSessionWindows(
      [
        { id: 'a', eventTimeSec: 0, value: 1 },
        { id: 'b', eventTimeSec: 4, value: 2 },
        { id: 'c', eventTimeSec: 30, value: 5 },
      ],
      10,
    );
    expect(sessions).toEqual([
      { start: 0, end: 4, total: 3 },
      { start: 30, end: 30, total: 5 },
    ]);

    const bp = simulateBackpressure(100, 30, 2, 5, 100);
    expect(bp.saturated).toBe(true);
    expect(bp.finalBacklog).toBe(100);
    expect(bp.dropped).toBe(100);
  });
});
