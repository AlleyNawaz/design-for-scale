import assert from 'node:assert/strict';
import test from 'node:test';
import { BackgroundJobSystem } from './01-background-job-system.mjs';
import { NotificationBroker } from './02-notification-platform.mjs';
import { OrderEventPipeline } from './03-kafka-order-pipeline.mjs';
import { runEventPipeline } from './04-distributed-event-pipeline.mjs';
import { EventSourcedLedger } from './05-event-sourced-ledger.mjs';
import { CqrsOrderService } from './06-cqrs-app.mjs';
import { OutboxSystem } from './07-transactional-outbox.mjs';
import { windowEvents } from './08-realtime-analytics-pipeline.mjs';
import { DistributedScheduler } from './09-distributed-scheduler.mjs';
import { MessagingMonitor } from './10-messaging-monitor.mjs';

test('MQ 01 background jobs retry and quarantine poison jobs to DLQ', () => {
  const sys = new BackgroundJobSystem(1);
  sys.submit({ id: 'j1' });
  assert.equal(sys.runOne(() => { throw new Error('err'); }).state, 'retry');
  assert.equal(sys.runOne(() => { throw new Error('err'); }).state, 'dlq');
  assert.equal(sys.dlq.length, 1);
});

test('MQ 02 notification broker deduplicates sent events', () => {
  const nb = new NotificationBroker(1);
  assert.equal(nb.dispatch({ id: 'n1' }, () => {}).status, 'sent');
  assert.equal(nb.dispatch({ id: 'n1' }, () => {}).status, 'deduped');
});

test('MQ 03 Kafka order pipeline keeps per-order partition and independent group offsets', () => {
  const pipe = new OrderEventPipeline(3);
  const a = pipe.publish('ord-1', 'created', {});
  const b = pipe.publish('ord-1', 'paid', {});
  assert.equal(a.partition, b.partition);
  assert.equal(pipe.pollGroup('billing').length, 2);
  assert.equal(pipe.pollGroup('billing').length, 0);
  assert.equal(pipe.pollGroup('analytics').length, 2);
});

test('MQ 04 event pipeline filters invalid items and aggregates cleanly', () => {
  const out = runEventPipeline([
    { valid: true, category: 'Books', amount: 20 },
    { valid: false, category: 'Books', amount: 999 },
    { valid: true, category: 'books', amount: 15 },
  ]);
  assert.deepEqual(out, { books: 35 });
});

test('MQ 05 event-sourced ledger replays with snapshots and blocks overdraft', () => {
  const led = new EventSourcedLedger();
  led.append('a1', 'deposit', 100);
  led.saveSnapshot('a1');
  led.append('a1', 'withdraw', 40);
  assert.equal(led.balance('a1'), 60);
  assert.throws(() => led.append('a1', 'withdraw', 99), /insufficient_funds/);
});

test('MQ 06 CQRS rebuilds read model accurately after lag', () => {
  const svc = new CqrsOrderService();
  svc.placeOrder('o1', 'u1', 50);
  assert.equal(svc.readModel.size, 0);
  svc.cancelOrder('o1');
  svc.rebuildReadModel();
  assert.equal(svc.readModel.get('o1').status, 'cancelled');
});

test('MQ 07 transactional outbox survives crash before mark-published without duplicates', () => {
  const ob = new OutboxSystem();
  ob.createOrderTx('ord-1', 'evt-1');
  assert.equal(ob.relay({ crashBeforeMark: true }), 1);
  assert.equal(ob.relay({ crashBeforeMark: false }), 1);
  assert.deepEqual(ob.downstreamOrders, ['ord-1']);
});

test('MQ 08 realtime analytics handles watermarks and allowed lateness', () => {
  const res = windowEvents([{ ts: 2, amount: 5 }, { ts: 12, amount: 10 }], 10, 10, 0);
  assert.deepEqual(res.buckets, { '10-20': 10 });
  assert.equal(res.lateCount, 1);
});

test('MQ 09 distributed scheduler enforces lease expiration', () => {
  const sch = new DistributedScheduler();
  sch.schedule('job-1', 5);
  assert.equal(sch.claim('w1', 10), null);
  sch.now = 5;
  const claimed = sch.claim('w1', 10);
  assert.equal(claimed.owner, 'w1');
  assert.equal(sch.claim('w2', 10), null);
  sch.now = 16;
  assert.equal(sch.claim('w2', 10).owner, 'w2');
});

test('MQ 10 messaging monitor computes exact real metrics', () => {
  const mon = new MessagingMonitor();
  mon.recordProduced(3);
  mon.recordResult({ ok: true, latencyMs: 10 });
  mon.recordResult({ ok: false, latencyMs: 30, retried: true });
  const snap = mon.snapshot();
  assert.equal(snap.queueDepth, 1);
  assert.equal(snap.avgLatencyMs, 20);
  assert.equal(snap.successRatePct, 50);
  assert.equal(snap.retries, 1);
});
