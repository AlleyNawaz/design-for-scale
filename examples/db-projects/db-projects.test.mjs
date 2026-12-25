import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { test } from 'node:test';
import { MiniWalDb } from './03-mini-db-engine.mjs';
import { OutboxPipeline } from './05-cdc-outbox-pipeline.mjs';
import { hashShard, rangeShard } from './06-sharding-design.mjs';

const runSql = (file) =>
  execFileSync('sqlite3', [':memory:'], {
    input: fs.readFileSync(new URL(file, import.meta.url), 'utf8'),
    encoding: 'utf8',
  }).trim();

test('01 e-commerce schema blocks oversell safely in SQLite', () => {
  assert.equal(runSql('./01-ecommerce-schema.sql'), 'oversell_rows|0|0');
});

test('02 query optimization switches SCAN -> COVERING INDEX in SQLite', () => {
  const out = runSql('./02-query-optimization.sql');
  assert.match(out, /SCAN events/);
  assert.match(out, /USING COVERING INDEX idx_events_tenant_kind_ts/);
});

test('03 mini WAL DB replays committed txns and discards rolled-back state', () => {
  const db = new MiniWalDb();
  db.begin(); db.put('a', 1); db.commit();
  db.begin(); db.put('a', 999); db.rollback();
  db.recoverFromWal();
  assert.equal(db.get('a'), 1);
});

test('04 multi-tenant SaaS enforces composite tenant PK isolation', () => {
  assert.equal(runSql('./04-multitenant-saas.sql'), '1');
});

test('05 CDC outbox deduplicates redelivered events after simulated crash', () => {
  const p = new OutboxPipeline();
  p.saveOrderWithEvent('O1', 5000, 'e1');
  p.relayOnce({ simulateCrashBeforeAck: true });
  p.relayOnce();
  assert.equal(p.downstream.length, 1);
});

test('06 sharding router demonstrates range skew vs hash balance', () => {
  const rangeCounts = [0, 0, 0];
  const hashCounts = [0, 0, 0];
  for (let ts = 1000; ts < 1300; ts++) {
    rangeCounts[rangeShard(ts, [500, 900])]++;
    hashCounts[hashShard(`k_${ts}`, 3)]++;
  }
  assert.equal(rangeCounts[2], 300); // all monotonic keys slam last shard!
  assert.ok(hashCounts.every((c) => c > 70 && c < 130));
});
