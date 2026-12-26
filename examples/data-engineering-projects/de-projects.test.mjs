import assert from 'node:assert/strict';
import test from 'node:test';
import { runEtl } from './01-etl-pipeline.mjs';
import { scd2Merge } from './02-warehouse-scd2.mjs';
import { buildRevenueMart } from './03-ecommerce-mart.mjs';
import { promoteMedallion } from './04-medallion-router.mjs';
import { readSnapshot } from './05-lakehouse-snapshots.mjs';
import { applyWalStream } from './06-cdc-sync.mjs';
import { mapCombineReduce } from './07-batch-aggregator.mjs';
import { saltHotKey } from './08-spark-optimizer.mjs';
import { assignTumblingWindow } from './09-stream-windows.mjs';
import { wapGate } from './10-data-quality-wap.mjs';
import { planDag } from './11-dag-orchestrator.mjs';
import { findDownstream } from './12-lineage-analyzer.mjs';
import { projectForRole } from './13-governance-masking.mjs';
import { monthlyScanUsd } from './14-finops-cost.mjs';
import { asOfJoin } from './15-ml-feature-pit.mjs';

test('DE 01-05 ETL, SCD2, mart, medallion, and snapshot time travel', () => {
  assert.equal(runEtl([{ id: 1, amount: 10 }, { id: 1, amount: 10 }, { id: 2, amount: -5 }]).length, 1);
  assert.equal(scd2Merge([{ sk: 1, businessKey: 'c1', city: 'NYC', active: true }], 'c1', 'SF').length, 2);
  assert.equal(buildRevenueMart([{ region: 'US', netCents: 100 }, { region: 'US', netCents: 50 }]).US, 150);
  assert.equal(promoteMedallion([{ id: 1, valid: true, amount: 25 }, { id: 2, valid: false, amount: 99 }]).goldTotal, 25);
  assert.equal(readSnapshot([{ version: 1, rows: 10 }], 1).rows, 10);
});

test('DE 06-10 CDC replay, batch combine, Spark salting, windows, and WAP gate', () => {
  const cdc = applyWalStream({}, [{ lsn: 1, op: 'c', id: 'a', val: 1 }, { lsn: 1, op: 'd', id: 'a' }, { lsn: 2, op: 'u', id: 'a', val: 2 }], 0);
  assert.equal(cdc.state.a, 2);
  assert.equal(mapCombineReduce([[['k', 2], ['k', 3]], [['k', 5]]]).k, 10);
  assert.equal(saltHotKey('hot', 4, 5), 'hot#1');
  assert.equal(assignTumblingWindow(50, 60, 100).late, true);
  assert.equal(wapGate([{ id: 'a', amount: 10 }], 10, 60).publish, true);
});

test('DE 11-15 DAG sort, lineage, PII mask, FinOps cost, and PIT join', () => {
  assert.deepEqual(planDag(['a', 'b'], [['a', 'b']]), ['a', 'b']);
  assert.equal(planDag(['a', 'b'], [['a', 'b'], ['b', 'a']]), null);
  assert.deepEqual(findDownstream([['raw', 'silver'], ['silver', 'bi']], 'raw'), ['bi', 'silver']);
  assert.equal(projectForRole({ email: 'a@b.test' }, 'analyst').email, '***@redacted');
  assert.equal(monthlyScanUsd(10, 10, 90, 5), 1500);
  assert.equal(asOfJoin(100, [{ ts: 50, v: 1 }, { ts: 90, v: 2 }, { ts: 120, v: 99 }]).v, 2);
});
