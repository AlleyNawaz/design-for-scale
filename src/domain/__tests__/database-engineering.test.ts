import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { evaluateEducationalSql, resultsMatch, SQL_FIXTURE, SQL_FIXTURE_DDL } from '@/domain/data-platform';
import {
  beginTx,
  btreeDelete,
  btreeHeight,
  btreeInsert,
  btreeInvariants,
  btreeLeafKeys,
  btreeSearch,
  buildSlottedPage,
  commitTx,
  consistentHashShard,
  consistentRebalanceMoves,
  createBPlusTree,
  createMvccDb,
  createReplicaCluster,
  createWalState,
  failPrimary,
  failoverReplica,
  gradeDiagnosis,
  hashShard,
  planOrderLookup,
  readTx,
  rebalanceMoves,
  replicaRead,
  replicaTick,
  replicaWrite,
  rollbackTx,
  sampleShardKeys,
  shardDistribution,
  simulateConnectionPool,
  vacuumMvcc,
  walCheckpoint,
  walCommit,
  walCrashRecover,
  walWrite,
  writeTx,
} from '@/domain/database-engineering';
import { DATABASE_SQL_LABS } from '@/domain/database-engineering/sql-labs';

function sqliteRows(sql: string): Array<Record<string, string | number | null>> {
  const output = execFileSync('sqlite3', ['-json', ':memory:', `${SQL_FIXTURE_DDL}\n${sql};`], { encoding: 'utf8' }).trim();
  return output ? (JSON.parse(output) as Array<Record<string, string | number | null>>) : [];
}

describe('database engineering engines', () => {
  it('inserts, searches, splits, and deletes keys in a B+ tree', () => {
    let tree = createBPlusTree();
    for (const key of [10, 20, 30, 40, 50, 5, 15, 25]) {
      tree = btreeInsert(tree, key, `v${key}`);
    }
    expect(btreeInvariants(tree)).toEqual([]);
    expect(btreeLeafKeys(tree)).toEqual([5, 10, 15, 20, 25, 30, 40, 50]);
    expect(btreeHeight(tree)).toBeGreaterThan(1);
    expect(btreeSearch(tree, 25)).toMatchObject({ found: true, value: 'v25' });
    expect(btreeSearch(tree, 99).found).toBe(false);
    tree = btreeDelete(tree, 20);
    tree = btreeDelete(tree, 5);
    expect(btreeSearch(tree, 20).found).toBe(false);
    expect(btreeLeafKeys(tree)).toEqual([10, 15, 25, 30, 40, 50]);
    expect(btreeInvariants(tree)).toEqual([]);
    tree = btreeDelete(tree, 99);
    expect(btreeLeafKeys(tree)).toEqual([10, 15, 25, 30, 40, 50]);
  });

  it('lays out a slotted page and recovers committed WAL after a crash', () => {
    const page = buildSlottedPage([
      { id: 'r1', payload: 'Ada' },
      { id: 'r2', payload: 'Ben' },
    ]);
    expect(page.slots[0].offset).toBeGreaterThan(page.slots[1].offset);
    expect(page.freeBytes).toBeGreaterThan(0);
    let wal = createWalState({ balance: 100 });
    wal = walWrite(wal, 2, 'balance', 80);
    wal = walCommit(wal, 2);
    wal = walCheckpoint(wal);
    wal = walWrite(wal, 3, 'balance', 10);
    const recovered = walCrashRecover(wal);
    expect(recovered.data.balance).toBe(80);
  });

  it('labels plan estimates and reports fixture actual rows', () => {
    const seq = planOrderLookup({ customerId: 1, hasIndex: false, covering: false });
    expect(seq.plan.children[0].op).toBe('Seq Scan');
    expect(seq.plan.fixtureActualRows).toBe(3);
    const indexed = planOrderLookup({ customerId: 1, hasIndex: true, covering: true });
    expect(indexed.plan.children[0].op).toBe('Index Only Scan');
    expect(indexed.label).toMatch(/Simulated query plan/);
  });

  it('shows dirty reads only under the teaching read-uncommitted rule', () => {
    let db = createMvccDb({ balance: 100 });
    const t1 = beginTx(db, 'read-committed');
    db = t1.db;
    const written = writeTx(db, t1.txId, 'balance', 40);
    expect(written.ok).toBe(true);
    db = written.db;
    const dirtyReader = beginTx(db, 'read-uncommitted');
    db = dirtyReader.db;
    expect(readTx(db, dirtyReader.txId, 'balance').value).toBe(40);
    const cleanReader = beginTx(db, 'read-committed');
    db = cleanReader.db;
    expect(readTx(db, cleanReader.txId, 'balance').value).toBe(100);
    const blocked = writeTx(db, cleanReader.txId, 'balance', 10);
    expect(blocked.ok).toBe(false);
    const rolled = rollbackTx(db, t1.txId);
    db = rolled.db;
    expect(readTx(db, cleanReader.txId, 'balance').value).toBe(100);
  });

  it('keeps a repeatable-read snapshot and aborts a conflicting write', () => {
    let db = createMvccDb({ balance: 100 });
    const reader = beginTx(db, 'repeatable-read');
    db = reader.db;
    expect(readTx(db, reader.txId, 'balance').value).toBe(100);
    const writer = beginTx(db, 'read-committed');
    db = writer.db;
    db = writeTx(db, writer.txId, 'balance', 70).db;
    db = commitTx(db, writer.txId).db;
    expect(readTx(db, reader.txId, 'balance').value).toBe(100);
    const conflict = writeTx(db, reader.txId, 'balance', 60);
    expect(conflict.ok).toBe(false);
    expect(conflict.note).toMatch(/Write conflict/);
  });

  it('aborts serializable write skew on the doctor fixture', () => {
    let db = createMvccDb({ 'doctor-a': 1, 'doctor-b': 1 });
    const a = beginTx(db, 'serializable');
    db = a.db;
    const b = beginTx(db, 'serializable');
    db = b.db;
    expect(readTx(db, a.txId, 'doctor-b').value).toBe(1);
    expect(readTx(db, b.txId, 'doctor-a').value).toBe(1);
    db = writeTx(db, a.txId, 'doctor-a', 0).db;
    db = commitTx(db, a.txId).db;
    db = writeTx(db, b.txId, 'doctor-b', 0).db;
    const second = commitTx(db, b.txId);
    expect(second.ok).toBe(false);
    expect(second.note).toMatch(/write skew/);
    const cleaned = vacuumMvcc(second.db);
    expect(cleaned.reclaimed).toBeGreaterThanOrEqual(0);
  });

  it('times out pool waiters and caps the pool at the database limit', () => {
    const result = simulateConnectionPool({
      poolSize: 20,
      maxConnections: 2,
      acquireTimeout: 2,
      requests: [
        { id: 'r1', arriveAt: 0, holdTicks: 5 },
        { id: 'r2', arriveAt: 0, holdTicks: 5 },
        { id: 'r3', arriveAt: 0, holdTicks: 1 },
      ],
    });
    expect(result.effectivePool).toBe(2);
    expect(result.timedOut).toContain('r3');
    expect(result.completed).toEqual(expect.arrayContaining(['r1', 'r2']));
  });

  it('shows stale replica reads, sync durability, and failover loss', () => {
    let asyncCluster = createReplicaCluster('async', 2);
    asyncCluster = replicaWrite(asyncCluster, 'v1');
    expect(replicaRead(asyncCluster, 'replica-a').stale).toBe(true);
    asyncCluster = replicaTick(replicaTick(asyncCluster));
    expect(replicaRead(asyncCluster, 'replica-a')).toEqual({ value: 'v1', stale: false });
    let syncCluster = createReplicaCluster('sync', 2);
    syncCluster = replicaWrite(syncCluster, 'v2');
    expect(replicaRead(syncCluster, 'replica-a').stale).toBe(false);
    asyncCluster = replicaWrite(createReplicaCluster('async', 3), 'lost');
    const failed = failPrimary(asyncCluster);
    const failover = failoverReplica(failed);
    expect(failover.lost).toEqual(['lost']);
  });

  it('routes hash shards, detects skew, and moves keys on rebalance', () => {
    const keys = sampleShardKeys(24);
    expect(hashShard('user-1', 4)).toBe(hashShard('user-1', 4));
    const hash = shardDistribution(keys, 4, 'hash');
    expect(hash.counts.reduce((sum, count) => sum + count, 0)).toBe(24);
    const hotKeys = Array.from({ length: 20 }, () => 'user-1');
    expect(shardDistribution(hotKeys, 4, 'hash').hot).not.toBeNull();
    expect(rebalanceMoves(keys, 4, 5)).toBeGreaterThan(0);
    const before = ['a', 'b', 'c'];
    const after = ['a', 'b', 'c', 'd'];
    expect(consistentHashShard('user-3', before)).toBeTruthy();
    expect(consistentRebalanceMoves(keys, before, after)).toBeLessThan(keys.length);
  });

  it('grades diagnosis choices', () => {
    expect(gradeDiagnosis('diag-pool', 1).correct).toBe(true);
    expect(gradeDiagnosis('diag-pool', 0).correct).toBe(false);
  });

  it('checks database SQL labs against the evaluator and sqlite3', () => {
    for (const lab of DATABASE_SQL_LABS) {
      if (lab.sqliteOnly) {
        const rows = sqliteRows(lab.solution);
        expect(rows.length).toBe(lab.expected.length);
        continue;
      }
      const evaluated = evaluateEducationalSql(lab.solution, SQL_FIXTURE);
      expect(evaluated.ok).toBe(true);
      if (!evaluated.ok) continue;
      expect(resultsMatch(evaluated.rows, lab.expected, lab.columns)).toBe(true);
      const sqlite = sqliteRows(lab.solution);
      expect(sqlite).toHaveLength(lab.expected.length);
      for (const [index, row] of lab.expected.entries()) {
        for (const column of lab.columns) {
          expect(String(sqlite[index][column])).toBe(String(row[column]));
        }
      }
    }
  });
});
