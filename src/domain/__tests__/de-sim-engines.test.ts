import { describe, expect, it } from 'vitest';
import {
  aggregateOlap,
  applyCdcEvents,
  applyScdUpdate,
  checkSchemaEvolution,
  chooseSparkJoinStrategy,
  commitSnapshot,
  compareFileFormats,
  compareSchemaJoins,
  deduplicateByKey,
  detectDataSkew,
  estimatePipelineCost,
  evaluateEventTimeWatermark,
  evaluateFileLayout,
  runQualityChecks,
  runSamplePipeline,
  runWordCountMapReduce,
  simulateWarehouseLoad,
  topologicalOrder,
} from '../de-sim-engines';

describe('Step 16 Data Engineering simulation engines', () => {
  it('models ETL/ELT, Star/Snowflake, SCD 0/1/2/3, warehouse loads, and OLAP', () => {
    const etl = runSamplePipeline('ETL', [{ id: 1, amount: 10, valid: true }, { id: 1, amount: 10, valid: true }, { id: 2, amount: -5, valid: true }]);
    expect(etl.publishedRows).toBe(1);
    expect(runSamplePipeline('ELT', [{ id: 1, amount: 10, valid: true }, { id: 2, amount: -5, valid: true }]).landedRows).toBe(2);

    expect(compareSchemaJoins('star').avgJoins).toBe(1);
    const scd2 = applyScdUpdate([{ surrogateKey: 1, businessKey: 'c1', city: 'NYC', active: true }], 2, 'c1', 'SF');
    expect(scd2).toHaveLength(2);
    expect(scd2[0].active).toBe(false);
    expect(applyScdUpdate([{ surrogateKey: 1, businessKey: 'c1', city: 'NYC', active: true }], 3, 'c1', 'SF')[0].prevCity).toBe('NYC');
    expect(simulateWarehouseLoad('incremental', 1000, 50).rowsProcessed).toBe(50);
    expect(aggregateOlap([{ region: 'US', category: 'Books', revenue: 20 }, { region: 'US', category: 'Games', revenue: 30 }], 'region')).toEqual([{ key: 'US', total: 50 }]);
  });

  it('evaluates file layouts, lakehouse snapshots, schema evolution, CDC, and dedup', () => {
    expect(compareFileFormats('parquet').orientation).toBe('columnar');
    expect(evaluateFileLayout(100, 1000).status).toContain('Small-file');
    expect(commitSnapshot([{ id: 1, rows: 10 }], 12)).toHaveLength(2);
    expect(checkSchemaEvolution('rename_in_place').compatible).toBe(false);

    const cdc = applyCdcEvents({ a: { val: '1' } }, [{ op: 'u', id: 'a', val: '2' }, { op: 'c', id: 'b', val: '3' }, { op: 'd', id: 'a' }]);
    expect(cdc).toEqual({ b: { val: '3' } });
    expect(deduplicateByKey([{ id: 'x', ts: 1 }, { id: 'x', ts: 5 }])[0].ts).toBe(5);
  });

  it('models MapReduce, Spark joins/skew, watermarks, DAG sort, quality checks, and cost', () => {
    expect(runWordCountMapReduce(['Data Engineering', 'data scale']).data).toBe(2);
    expect(chooseSparkJoinStrategy(5, 10).strategy).toBe('BroadcastHashJoin');
    expect(chooseSparkJoinStrategy(50, 10).strategy).toBe('SortMergeJoin');
    expect(detectDataSkew([10, 10, 10, 90]).skewed).toBe(true);
    expect(evaluateEventTimeWatermark(80, 100, 10).late).toBe(true);
    expect(topologicalOrder(['a', 'b', 'c'], [['a', 'b'], ['b', 'c']]).hasCycle).toBe(false);
    expect(topologicalOrder(['a', 'b'], [['a', 'b'], ['b', 'a']]).hasCycle).toBe(true);
    expect(runQualityChecks([{ id: null, amount: -1 }], 120, 60).issues.length).toBe(3);
    expect(estimatePipelineCost(10, 10, 5, 0.9).monthlyUsd).toBe(1500);
  });
});
