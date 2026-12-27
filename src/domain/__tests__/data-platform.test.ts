import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import {
  CDC_STREAM,
  LINEAGE_GRAPH,
  QUALITY_DATASET,
  SQL_FIXTURE,
  SQL_FIXTURE_DDL,
  SQL_LABS,
  applyCdcStream,
  compareCostScenarios,
  diagnoseDelivery,
  estimateStorage,
  evaluateEducationalSql,
  evaluateQuality,
  generateStream,
  investigateBrokenPipeline,
  lineageFor,
  loadDataPlatformProgress,
  masteryFromDataPlatform,
  partitionSizes,
  replayPartition,
  resultsMatch,
  saveDataPlatformProgress,
  simulateBatch,
  simulateDag,
  simulateIngestion,
  simulateStream,
  tumblingWindow,
  warehouseRevenueByMonth,
} from '../data-platform';

function sqliteRows(sql: string) {
  const output = execFileSync('sqlite3', ['-json', ':memory:', `${SQL_FIXTURE_DDL}\n${sql};`], { encoding: 'utf8' }).trim();
  return output ? (JSON.parse(output) as Array<Record<string, string | number | null>>) : [];
}

describe('Step 40 data platform engines', () => {
  it('calculates ingestion throughput, delay, and storage', () => {
    const result = simulateIngestion({
      source: 'event',
      frequency: 'streaming',
      eventsPerSecond: 2000,
      recordBytes: 400,
      ingestCapacityPerSecond: 1500,
      latencyBudgetMs: 1000,
      failureBehavior: 'retry',
      failureRate: 0.1,
    });
    expect(result.acceptedPerSecond).toBe(1500);
    expect(result.overflowPerSecond).toBe(500);
    expect(result.storedBytesPerHour).toBe(1500 * 400 * 3600);
    expect(result.meetsLatencyBudget).toBe(true);
  });

  it('does not assume linear batch scaling when partitions are skewed', () => {
    const sizes = partitionSizes(1000, 4, true);
    expect(sizes[0]).toBe(700);
    const skewed = simulateBatch({
      recordCount: 1000,
      workerCount: 4,
      partitionCount: 4,
      recordsPerSecondPerWorker: 100,
      workerFailureRate: 0,
      retryPolicy: 'none',
      skew: true,
    });
    expect(skewed.elapsedSeconds).toBeGreaterThan(skewed.idealLinearSeconds);
  });

  it('tracks consumer lag, offsets, ordering, and replay', () => {
    const config = {
      producerCount: 2,
      eventsPerProducer: 6,
      partitionCount: 3,
      consumerCount: 2,
      consumerThroughput: 2,
      failedConsumerIndex: 1,
      delivery: 'at_least_once' as const,
    };
    const result = simulateStream(config);
    expect(result.totalLag).toBeGreaterThan(0);
    expect(result.offsets.some((offset, index) => offset < result.produced[index])).toBe(true);
    const events = generateStream(config);
    const partitionEvents = events.filter((event) => event.partition === 0);
    expect(partitionEvents.map((event) => event.offset)).toEqual(partitionEvents.map((_, index) => index));
    expect(replayPartition(events, 0, 1).every((event) => event.offset >= 1)).toBe(true);
  });

  it('diagnoses duplicate processing and offset commits that run ahead', () => {
    const diagnosis = diagnoseDelivery({
      producedIds: ['a', 'b'],
      processedIds: ['a', 'a'],
      committedOffset: 2,
      processedOffset: 1,
    });
    expect(diagnosis.duplicates).toEqual(['a']);
    expect(diagnosis.missing).toEqual(['b']);
    expect(diagnosis.offsetAhead).toBe(true);
    expect(diagnosis.healthyLookingButWrong).toBe(true);
  });

  it('applies CDC inserts, updates, deletes, and tombstones', () => {
    const state = applyCdcStream(CDC_STREAM);
    expect(state.rows['100']?.currency).toBe('USD');
    expect(state.rows['101']).toBeUndefined();
    expect(state.tombstones).toContain('101');
  });

  it('assigns late events with a watermark and tumbling windows', () => {
    const result = tumblingWindow([1, 2, 9, 12], 10, 5);
    expect(result.late).toEqual([1, 2]);
    expect(result.windows.find((window) => window.start === 0)?.count).toBe(1);
  });

  it('orders DAG tasks and shows downstream impact after failure', () => {
    const tasks = [
      { id: 'extract', dependsOn: [] },
      { id: 'clean', dependsOn: ['extract'] },
      { id: 'publish', dependsOn: ['clean'] },
    ];
    expect(simulateDag(tasks, null, false).order).toEqual(['extract', 'clean', 'publish']);
    const failed = simulateDag(tasks, 'clean', false);
    expect(failed.downstreamImpact).toContain('publish');
    expect(simulateDag(tasks, 'clean', true).order).toContain('publish');
  });

  it('flags quality failures and lineage consumers', () => {
    const quality = evaluateQuality(QUALITY_DATASET, [1, 2, 3, 4]);
    expect(quality.findings).toEqual(expect.arrayContaining(['completeness', 'uniqueness', 'validity', 'referential_integrity']));
    expect(lineageFor('fact-orders')?.consumers.map((node) => node.id)).toContain('revenue-dash');
    expect(LINEAGE_GRAPH[0].inputs).toEqual([]);
  });

  it('estimates storage and educational cost without vendor prices', () => {
    expect(estimateStorage(1000, 100, 3, 2).replicatedBytes).toBe(150000);
    const comparison = compareCostScenarios(
      { name: 'full-scan', scanGb: 1000, computeHours: 10, storageGb: 1000 },
      { name: 'pruned', scanGb: 100, computeHours: 4, storageGb: 1000 },
    );
    expect(comparison.cheaper).toBe('pruned');
    expect(comparison.left.label).toMatch(/not a cloud vendor quote/i);
  });

  it('computes warehouse revenue and investigates the broken pipeline', () => {
    expect(warehouseRevenueByMonth()).toEqual([
      { month: '2026-01', revenue: 96 },
      { month: '2026-02', revenue: 3 },
    ]);
    expect(investigateBrokenPipeline(['lag']).complete).toBe(false);
    expect(investigateBrokenPipeline(['lag', 'schema', 'freshness']).complete).toBe(true);
  });

  it('evaluates SQL labs against expected rows and sqlite3', () => {
    for (const lab of SQL_LABS) {
      const sqlite = sqliteRows(lab.solution);
      expect(resultsMatch(sqlite, lab.expected, lab.columns), lab.id).toBe(true);
      if (lab.sqliteOnly) continue;
      const evaluated = evaluateEducationalSql(lab.solution, SQL_FIXTURE);
      expect(evaluated.ok, evaluated.ok ? lab.id : `${lab.id}: ${evaluated.error}`).toBe(true);
      if (evaluated.ok) expect(resultsMatch(evaluated.rows, lab.expected, lab.columns), lab.id).toBe(true);
    }
  });

  it('persists local data-platform progress', () => {
    localStorage.clear();
    saveDataPlatformProgress({
      completedLabIds: ['ingest'],
      solvedSqlIds: ['sql-dau'],
      qualityReviewed: true,
      lineageVisitedIds: ['fact-orders'],
      pipelineInvestigated: false,
    });
    expect(loadDataPlatformProgress().solvedSqlIds).toEqual(['sql-dau']);
    expect(masteryFromDataPlatform(loadDataPlatformProgress()).score).toBeGreaterThan(0);
  });
});
