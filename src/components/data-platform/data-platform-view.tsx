import { useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { SidebarNav, type SidebarNavGroup } from '@/components/ui/sidebar-nav';
import {
  BROKEN_PIPELINE,
  CDC_STREAM,
  DATA_JOURNEY,
  DATA_PLATFORM_PATHS,
  DELIVERY_LESSONS,
  FUNDAMENTALS,
  GOVERNANCE_FIELDS,
  LINEAGE_GRAPH,
  QUALITY_DATASET,
  RELATED_LINKS,
  SIMULATION_LABEL,
  SQL_EVALUATOR_LABEL,
  SQL_EVALUATOR_LIMITS,
  SQL_FIXTURE,
  SQL_LABS,
  WAREHOUSE_TABLES,
  applyCdcStream,
  compareCostScenarios,
  diagnoseDelivery,
  distributedChallenge,
  evaluateEducationalSql,
  evaluateQuality,
  investigateBrokenPipeline,
  lakehouseMove,
  lineageFor,
  loadDataPlatformProgress,
  maskEmail,
  masteryFromDataPlatform,
  replayPartition,
  resultsMatch,
  saveDataPlatformProgress,
  simulateBatch,
  simulateDag,
  simulateIngestion,
  simulateStream,
  tumblingWindow,
  warehouseRevenueByMonth,
  type BatchConfig,
  type DataPlatformProgress,
  type IngestionConfig,
  type StreamConfig,
} from '@/domain/data-platform';
import { applyScdUpdate, chooseSparkJoinStrategy, compareFileFormats } from '@/domain/de-sim-engines';

type Section =
  | 'Learn'
  | 'Ingestion'
  | 'Batch'
  | 'Streaming'
  | 'Delivery'
  | 'CDC'
  | 'Warehouse'
  | 'Lakehouse'
  | 'Distributed'
  | 'SQL'
  | 'Orchestration'
  | 'Quality'
  | 'Governance'
  | 'Lineage'
  | 'Observability'
  | 'Cost'
  | 'Paths';

const DATA_NAV_GROUPS: SidebarNavGroup<Section>[] = [
  {
    heading: 'Overview',
    items: [
      { id: 'Learn', label: 'Learn' },
      { id: 'Paths', label: 'Paths' },
    ],
  },
  {
    heading: 'Pipelines & Flow',
    items: [
      { id: 'Ingestion', label: 'Ingestion' },
      { id: 'Batch', label: 'Batch' },
      { id: 'Streaming', label: 'Streaming' },
      { id: 'Delivery', label: 'Delivery' },
      { id: 'CDC', label: 'CDC' },
      { id: 'Orchestration', label: 'Orchestration' },
    ],
  },
  {
    heading: 'Storage & Compute',
    items: [
      { id: 'Warehouse', label: 'Warehouse' },
      { id: 'Lakehouse', label: 'Lakehouse' },
      { id: 'Distributed', label: 'Distributed' },
      { id: 'SQL', label: 'SQL' },
    ],
  },
  {
    heading: 'Trust & Ops',
    items: [
      { id: 'Quality', label: 'Quality' },
      { id: 'Governance', label: 'Governance' },
      { id: 'Lineage', label: 'Lineage' },
      { id: 'Observability', label: 'Observability' },
      { id: 'Cost', label: 'Cost' },
    ],
  },
];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

function markLab(progress: DataPlatformProgress, id: string): DataPlatformProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function DataPlatformView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<DataPlatformProgress>(() => loadDataPlatformProgress());
  const mastery = masteryFromDataPlatform(progress);

  const persist = (next: DataPlatformProgress) => {
    setProgress(next);
    saveDataPlatformProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 md:px-6">
        <div className="container-workspace flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-[-0.02em]">Data platform</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Follow data from source systems through ingestion, processing, storage, transformation, serving, and analytics.
              Simulations are educational. They do not run Kafka, Spark, Flink, or a cloud warehouse.
            </p>
          </div>
          <Badge tone="neutral">Local progress {mastery.score}/{mastery.max}</Badge>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6">
        <div className="container-workspace flex flex-col lg:flex-row lg:items-start gap-6">
          <SidebarNav
            title="Data sections"
            groups={DATA_NAV_GROUPS}
            value={section}
            onChange={setSection}
          />
          <div className="min-w-0 flex-1 flex flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
              onOpenCurriculum={onOpenCurriculum}
              onOpenStudio={onOpenStudio}
              onOpenCase={onOpenCase}
              onOpenInterviews={onOpenInterviews}
            />
          ) : null}
          {section === 'Ingestion' ? <IngestionLab onComplete={() => persist(markLab(progress, 'ingestion'))} /> : null}
          {section === 'Batch' ? <BatchLab onComplete={() => persist(markLab(progress, 'batch'))} /> : null}
          {section === 'Streaming' ? <StreamLab onComplete={() => persist(markLab(progress, 'stream'))} /> : null}
          {section === 'Delivery' ? <DeliveryLab onComplete={() => persist(markLab(progress, 'delivery'))} /> : null}
          {section === 'CDC' ? <CdcLab onComplete={() => persist(markLab(progress, 'cdc'))} /> : null}
          {section === 'Warehouse' ? <WarehouseLab onComplete={() => persist(markLab(progress, 'warehouse'))} /> : null}
          {section === 'Lakehouse' ? <LakehouseLab onComplete={() => persist(markLab(progress, 'lakehouse'))} /> : null}
          {section === 'Distributed' ? <DistributedLab onComplete={() => persist(markLab(progress, 'distributed'))} /> : null}
          {section === 'SQL' ? (
            <SqlLab
              solved={progress.solvedSqlIds}
              onSolved={(id) =>
                persist({
                  ...markLab(progress, 'sql'),
                  solvedSqlIds: progress.solvedSqlIds.includes(id) ? progress.solvedSqlIds : [...progress.solvedSqlIds, id],
                })
              }
            />
          ) : null}
          {section === 'Orchestration' ? <DagLab onComplete={() => persist(markLab(progress, 'dag'))} /> : null}
          {section === 'Quality' ? (
            <QualityLab
              onComplete={() => persist({ ...markLab(progress, 'quality'), qualityReviewed: true })}
            />
          ) : null}
          {section === 'Governance' ? <GovernanceLab onComplete={() => persist(markLab(progress, 'governance'))} /> : null}
          {section === 'Lineage' ? (
            <LineageLab
              visited={progress.lineageVisitedIds}
              onVisit={(id) =>
                persist({
                  ...markLab(progress, 'lineage'),
                  lineageVisitedIds: progress.lineageVisitedIds.includes(id)
                    ? progress.lineageVisitedIds
                    : [...progress.lineageVisitedIds, id],
                })
              }
            />
          ) : null}
          {section === 'Observability' ? (
            <ObservabilityLab
              onOpenSre={onOpenSre}
              onComplete={() => persist({ ...markLab(progress, 'observability'), pipelineInvestigated: true })}
            />
          ) : null}
          {section === 'Cost' ? <CostLab onComplete={() => persist(markLab(progress, 'cost'))} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} onOpenInterviews={onOpenInterviews} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCurriculum,
  onOpenStudio,
  onOpenCase,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCurriculum: () => void;
  onOpenStudio: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenInterviews: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="font-semibold">The data journey</h2>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {DATA_JOURNEY.map((step, index) => (
            <li key={step} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
              <span className="text-[11px] text-[var(--text-muted)]">{index + 1}</span>
              <div className="font-medium">{step}</div>
            </li>
          ))}
        </ol>
      </section>
      {FUNDAMENTALS.map((item) => (
        <article key={item.title} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-semibold">{item.title}</h2>
          <p className="mt-2 text-[var(--text-secondary)]">{item.body}</p>
        </article>
      ))}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="font-semibold">Reuse existing lessons and labs</h2>
        <p className="mt-2 text-[var(--text-secondary)]">
          Step 16 already teaches the DE courses. Kafka and SQL remain in the canonical lessons. This area connects those pieces with interactive platform labs.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {RELATED_LINKS.lessons.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open DE courses</Button>
          <Button size="sm" variant="secondary" onClick={onOpenLab}>Open labs</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
          {RELATED_LINKS.cases.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onOpenCase(id)}>{id}</Button>
          ))}
        </div>
      </section>
    </>
  );
}

function IngestionLab({ onComplete }: { onComplete: () => void }) {
  const [config, setConfig] = useState<IngestionConfig>({
    source: 'event',
    frequency: 'streaming',
    eventsPerSecond: 1200,
    recordBytes: 350,
    ingestCapacityPerSecond: 1000,
    latencyBudgetMs: 2000,
    failureBehavior: 'retry',
    failureRate: 0.05,
  });
  const result = useMemo(() => simulateIngestion(config), [config]);
  return (
    <LabShell title="Ingestion simulator" note={SIMULATION_LABEL} onComplete={onComplete}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Source">
          <select className={selectClass} value={config.source} onChange={(e) => setConfig({ ...config, source: e.target.value as IngestionConfig['source'] })}>
            {['database', 'api', 'file', 'event', 'webhook', 'log', 'cdc'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Frequency">
          <select className={selectClass} value={config.frequency} onChange={(e) => setConfig({ ...config, frequency: e.target.value as IngestionConfig['frequency'] })}>
            {['daily_batch', 'hourly_batch', 'microbatch_5m', 'streaming'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <NumberField label="Events per second" value={config.eventsPerSecond} onChange={(eventsPerSecond) => setConfig({ ...config, eventsPerSecond })} />
        <NumberField label="Record bytes" value={config.recordBytes} onChange={(recordBytes) => setConfig({ ...config, recordBytes })} />
        <NumberField label="Ingest capacity per second" value={config.ingestCapacityPerSecond} onChange={(ingestCapacityPerSecond) => setConfig({ ...config, ingestCapacityPerSecond })} />
        <NumberField label="Latency budget ms" value={config.latencyBudgetMs} onChange={(latencyBudgetMs) => setConfig({ ...config, latencyBudgetMs })} />
        <NumberField label="Failure rate" value={config.failureRate} step={0.01} onChange={(failureRate) => setConfig({ ...config, failureRate })} />
        <Field label="Failure behavior">
          <select className={selectClass} value={config.failureBehavior} onChange={(e) => setConfig({ ...config, failureBehavior: e.target.value as IngestionConfig['failureBehavior'] })}>
            {['retry', 'drop', 'dead_letter'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
      </div>
      <ResultGrid items={[
        ['Accepted / s', result.acceptedPerSecond],
        ['Overflow / s', result.overflowPerSecond],
        ['Delay ms', result.processingDelayMs],
        ['Meets latency', result.meetsLatencyBudget ? 'yes' : 'no'],
        ['Stored bytes / hour', result.storedBytesPerHour],
        ['Retried / s', result.retriedPerSecond],
      ]} />
      <p className="text-[var(--text-secondary)]">{result.note}</p>
    </LabShell>
  );
}

function BatchLab({ onComplete }: { onComplete: () => void }) {
  const [config, setConfig] = useState<BatchConfig>({
    recordCount: 10000,
    workerCount: 4,
    partitionCount: 8,
    recordsPerSecondPerWorker: 500,
    workerFailureRate: 0.1,
    retryPolicy: 'once',
    skew: true,
  });
  const result = useMemo(() => simulateBatch(config), [config]);
  return (
    <LabShell title="Batch processing simulator" note={SIMULATION_LABEL} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">MapReduce still maps records, shuffles by key, and reduces groups. This lab shows why workers, partitions, skew, and retries change wall time.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Input records" value={config.recordCount} onChange={(recordCount) => setConfig({ ...config, recordCount })} />
        <NumberField label="Workers" value={config.workerCount} onChange={(workerCount) => setConfig({ ...config, workerCount })} />
        <NumberField label="Partitions" value={config.partitionCount} onChange={(partitionCount) => setConfig({ ...config, partitionCount })} />
        <NumberField label="Records per second per worker" value={config.recordsPerSecondPerWorker} onChange={(recordsPerSecondPerWorker) => setConfig({ ...config, recordsPerSecondPerWorker })} />
        <NumberField label="Worker failure rate" value={config.workerFailureRate} step={0.05} onChange={(workerFailureRate) => setConfig({ ...config, workerFailureRate })} />
        <Field label="Retry policy">
          <select className={selectClass} value={config.retryPolicy} onChange={(e) => setConfig({ ...config, retryPolicy: e.target.value as BatchConfig['retryPolicy'] })}>
            {['none', 'once', 'three'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={config.skew} onChange={(e) => setConfig({ ...config, skew: e.target.checked })} />
          Uneven partitions
        </label>
      </div>
      <ResultGrid items={[
        ['Elapsed s', result.elapsedSeconds],
        ['Ideal linear s', result.idealLinearSeconds],
        ['Speedup vs one worker', result.speedupVsOneWorker],
        ['Max partition', result.maxPartition],
        ['Retried partitions', result.retriedPartitions],
        ['Lost partitions', result.lostPartitions],
      ]} />
      <p className="font-mono text-xs">Partition sizes: {result.partitionSizes.join(', ')}</p>
      <p className="text-[var(--text-secondary)]">{result.note}</p>
    </LabShell>
  );
}

function StreamLab({ onComplete }: { onComplete: () => void }) {
  const [config, setConfig] = useState<StreamConfig>({
    producerCount: 2,
    eventsPerProducer: 8,
    partitionCount: 3,
    consumerCount: 2,
    consumerThroughput: 4,
    failedConsumerIndex: null,
    delivery: 'at_least_once',
  });
  const [replayFrom, setReplayFrom] = useState(0);
  const result = useMemo(() => simulateStream(config), [config]);
  const replay = replayPartition(result.events, 0, replayFrom);
  const windows = tumblingWindow(result.events.map((event) => event.eventTime), 10, 12);
  return (
    <LabShell title="Streaming simulator" note={SIMULATION_LABEL} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">
        Kafka keeps a partitioned log. A consumer group shares partitions. Message queues usually delete a message after acknowledgement and do not offer the same replay model.
        Flink and Spark Structured Streaming add event time, watermarks, and stateful windows on top of a stream. This lab does not start those clusters.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <NumberField label="Producers" value={config.producerCount} onChange={(producerCount) => setConfig({ ...config, producerCount })} />
        <NumberField label="Events per producer" value={config.eventsPerProducer} onChange={(eventsPerProducer) => setConfig({ ...config, eventsPerProducer })} />
        <NumberField label="Partitions" value={config.partitionCount} onChange={(partitionCount) => setConfig({ ...config, partitionCount })} />
        <NumberField label="Consumers" value={config.consumerCount} onChange={(consumerCount) => setConfig({ ...config, consumerCount })} />
        <NumberField label="Consumer throughput" value={config.consumerThroughput} onChange={(consumerThroughput) => setConfig({ ...config, consumerThroughput })} />
        <Field label="Failed consumer">
          <select className={selectClass} value={config.failedConsumerIndex ?? ''} onChange={(e) => setConfig({ ...config, failedConsumerIndex: e.target.value === '' ? null : Number(e.target.value) })}>
            <option value="">none</option>
            {Array.from({ length: config.consumerCount }, (_, index) => <option key={index} value={index}>consumer {index}</option>)}
          </select>
        </Field>
        <Field label="Delivery">
          <select className={selectClass} value={config.delivery} onChange={(e) => setConfig({ ...config, delivery: e.target.value as StreamConfig['delivery'] })}>
            {['at_most_once', 'at_least_once', 'effectively_once'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <NumberField label="Replay partition 0 from offset" value={replayFrom} onChange={setReplayFrom} />
      </div>
      <ResultGrid items={[
        ['Total lag', result.totalLag],
        ['Processed', result.processedCount],
        ['Late events', windows.late.length],
      ]} />
      <p className="text-[var(--text-secondary)]">{result.orderingNote}</p>
      <p className="text-[var(--text-secondary)]">{result.deliveryNote}</p>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-xs">
          <thead><tr><th className="p-2">Partition</th><th className="p-2">Produced</th><th className="p-2">Offset</th><th className="p-2">Lag</th></tr></thead>
          <tbody>
            {result.produced.map((count, partition) => (
              <tr key={partition} className="border-t border-[var(--border-subtle)]">
                <td className="p-2">{partition}</td><td className="p-2">{count}</td><td className="p-2">{result.offsets[partition]}</td><td className="p-2">{result.lag[partition]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-[var(--text-muted)]">Replay preview: {replay.slice(0, 6).map((event) => `${event.id}@${event.offset}`).join(', ') || 'none'}</p>
    </LabShell>
  );
}

function DeliveryLab({ onComplete }: { onComplete: () => void }) {
  const diagnosis = diagnoseDelivery({
    producedIds: ['evt-1', 'evt-2', 'evt-3'],
    processedIds: ['evt-1', 'evt-1'],
    committedOffset: 3,
    processedOffset: 1,
  });
  const [guess, setGuess] = useState('');
  const [checked, setChecked] = useState(false);
  return (
    <LabShell title="Delivery semantics and offset diagnosis" note="A healthy process can still write the wrong result.">
      {DELIVERY_LESSONS.map((item) => (
        <p key={item.title}><strong>{item.title}.</strong> {item.body}</p>
      ))}
      <p>Produced evt-1, evt-2, evt-3. The sink processed evt-1 twice. The job committed offset 3, but durable work stopped at offset 1. Job CPU and exit status look healthy.</p>
      <Field label="What is wrong?">
        <select className={selectClass} value={guess} onChange={(e) => { setGuess(e.target.value); setChecked(false); }}>
          <option value="">Choose a diagnosis</option>
          <option value="duplicate_and_ahead">Duplicate processing and an offset that ran ahead of durable work</option>
          <option value="healthy">Nothing is wrong because the job exited successfully</option>
          <option value="late">Only late events are the problem</option>
        </select>
      </Field>
      <Button size="sm" onClick={() => setChecked(true)}>Check diagnosis</Button>
      {checked && guess === 'duplicate_and_ahead' ? (
        <>
          <p>{diagnosis.explanation}</p>
          <p>Duplicates: {diagnosis.duplicates.join(', ')}. Missing: {diagnosis.missing.join(', ')}.</p>
          <Button size="sm" variant="secondary" onClick={onComplete}>Mark lab reviewed</Button>
        </>
      ) : null}
      {checked && guess !== 'duplicate_and_ahead' ? <p>Look at the processed ids and the committed offset together. Exit status is not the metric.</p> : null}
    </LabShell>
  );
}

function CdcLab({ onComplete }: { onComplete: () => void }) {
  const [lsn, setLsn] = useState(5);
  const state = applyCdcStream(CDC_STREAM, lsn);
  return (
    <LabShell title="CDC change stream" note="Synthetic WAL-style events. This is not a live database log." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">
        Log-based CDC reads committed changes from a write-ahead log or binlog. A snapshot seeds the current rows. Later inserts, updates, deletes, schema changes, and tombstones keep analytical copies aligned. Polling the source table misses some deletes and adds query load.
      </p>
      <NumberField label="Apply through LSN" value={lsn} onChange={setLsn} />
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-xs">
          <thead><tr><th className="p-2">LSN</th><th className="p-2">Op</th><th className="p-2">Key</th><th className="p-2">After</th><th className="p-2">Schema</th></tr></thead>
          <tbody>
            {CDC_STREAM.map((event) => (
              <tr key={event.lsn} className="border-t border-[var(--border-subtle)]">
                <td className="p-2">{event.lsn}</td><td className="p-2">{event.op}</td><td className="p-2">{event.key}</td><td className="p-2">{event.after ? JSON.stringify(event.after) : 'tombstone'}</td><td className="p-2">{event.schemaVersion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Current rows: {JSON.stringify(state.rows)}</p>
      <p>Tombstones: {state.tombstones.join(', ') || 'none'}</p>
    </LabShell>
  );
}

function WarehouseLab({ onComplete }: { onComplete: () => void }) {
  const [table, setTable] = useState<keyof typeof WAREHOUSE_TABLES>('fact_orders');
  const rows = WAREHOUSE_TABLES[table];
  const revenue = warehouseRevenueByMonth();
  const scd = applyScdUpdate([{ surrogateKey: 1, businessKey: 'C1', city: 'NYC', active: true }], 2, 'C1', 'SF');
  return (
    <LabShell title="Warehouse schema explorer" note="Educational e-commerce star schema. Grain of fact_orders is one order line." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">
        Facts store measurements. Dimensions store descriptive context. A star schema keeps dimensions denormalized. A snowflake schema normalizes them and adds joins. SCD Type 2 keeps history with a new surrogate key.
      </p>
      <Field label="Table">
        <select className={selectClass} value={table} onChange={(e) => setTable(e.target.value as keyof typeof WAREHOUSE_TABLES)}>
          {Object.keys(WAREHOUSE_TABLES).map((name) => <option key={name}>{name}</option>)}
        </select>
      </Field>
      <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{JSON.stringify(rows, null, 2)}</pre>
      <p>Paid revenue by month from the star: {revenue.map((row) => `${row.month}=${row.revenue}`).join(', ')}</p>
      <p>SCD Type 2 after a city change: {JSON.stringify(scd)}</p>
    </LabShell>
  );
}

function LakehouseLab({ onComplete }: { onComplete: () => void }) {
  const [layer, setLayer] = useState<'raw' | 'cleaned' | 'analytical'>('raw');
  const moved = lakehouseMove(layer, 1000, 40);
  const parquet = compareFileFormats('parquet');
  return (
    <LabShell title="Lakehouse layers" note="Iceberg, Delta Lake, and Hudi all add table metadata to lake files. They are not feature-identical." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">
        Raw zones keep landed files. Cleaned zones apply types and quality rules. Analytical zones publish modeled tables. Table formats add snapshots, schema evolution, and time travel. Small files and skipped compaction raise scan cost.
      </p>
      <Field label="Layer">
        <select className={selectClass} value={layer} onChange={(e) => setLayer(e.target.value as typeof layer)}>
          <option value="raw">raw</option>
          <option value="cleaned">cleaned</option>
          <option value="analytical">analytical</option>
        </select>
      </Field>
      <p>{moved.note} Kept {moved.kept}, dropped {moved.dropped}.</p>
      <p>Parquet is {parquet.orientation}. Best for {parquet.bestFor}.</p>
    </LabShell>
  );
}

function DistributedLab({ onComplete }: { onComplete: () => void }) {
  const [kind, setKind] = useState<'worker_failure' | 'skew' | 'shuffle' | 'memory' | 'small_tasks'>('skew');
  const challenge = distributedChallenge(kind);
  const join = chooseSparkJoinStrategy(kind === 'shuffle' ? 40 : 4);
  return (
    <LabShell title="Distributed processing challenges" note={SIMULATION_LABEL} onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">
        A Spark driver plans work. Executors run tasks. Narrow transforms stay local. Wide transforms shuffle. Lazy evaluation waits for an action. Catalyst can choose a broadcast join when one side is small.
      </p>
      <Field label="Challenge">
        <select className={selectClass} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          {['worker_failure', 'skew', 'shuffle', 'memory', 'small_tasks'].map((item) => <option key={item}>{item}</option>)}
        </select>
      </Field>
      <p>{challenge.effect}</p>
      <p>Time impact: {challenge.timeImpact}. Cost impact: {challenge.costImpact}.</p>
      <p>Join strategy for the current example: {join.strategy}. {join.note}</p>
    </LabShell>
  );
}

function SqlLab({ solved, onSolved }: { solved: string[]; onSolved: (id: string) => void }) {
  const [labId, setLabId] = useState(SQL_LABS[0].id);
  const lab = SQL_LABS.find((item) => item.id === labId) ?? SQL_LABS[0];
  const [sql, setSql] = useState(lab.solution);
  const [message, setMessage] = useState('');
  const run = () => {
    if (lab.sqliteOnly) {
      setMessage('This recursive CTE is outside the browser evaluator. The expected rows were checked with local sqlite3. Run the reference SQL with sqlite3 if you want to execute it yourself.');
      return;
    }
    const result = evaluateEducationalSql(sql, SQL_FIXTURE);
    if (!result.ok) {
      setMessage(result.error);
      return;
    }
    if (resultsMatch(result.rows, lab.expected, lab.columns)) {
      setMessage('Result matches the expected rows.');
      onSolved(lab.id);
      toast.success('SQL lab matched');
    } else {
      setMessage(`Result did not match. Got ${JSON.stringify(result.rows)}`);
    }
  };
  return (
    <LabShell title="SQL engineering labs" note={SQL_EVALUATOR_LABEL}>
      <ul className="list-disc pl-5 text-[var(--text-secondary)]">
        {SQL_EVALUATOR_LIMITS.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Field label="Exercise">
        <select className={selectClass} value={lab.id} onChange={(e) => { const next = SQL_LABS.find((item) => item.id === e.target.value) ?? SQL_LABS[0]; setLabId(next.id); setSql(next.solution); setMessage(''); }}>
          {SQL_LABS.map((item) => <option key={item.id} value={item.id}>{item.title}{solved.includes(item.id) ? ' (solved)' : ''}</option>)}
        </select>
      </Field>
      <p>{lab.problem}</p>
      <p className="text-[var(--text-secondary)]">{lab.schemaNote}</p>
      <p className="text-xs text-[var(--text-muted)]">Sample tables: customers, products, orders, order_items, events, payments. Names are synthetic.</p>
      <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{JSON.stringify({ orders: SQL_FIXTURE.orders.slice(0, 3), events: SQL_FIXTURE.events.slice(0, 3) }, null, 2)}</pre>
      <p className="text-[var(--text-secondary)]">Query plans, indexes, and partition pruning are taught here as design choices. This evaluator does not run EXPLAIN or a warehouse optimizer.</p>
      <Textarea value={sql} onChange={(e) => setSql(e.target.value)} rows={8} aria-label="SQL editor" />
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={run}>Evaluate</Button>
        <Button size="sm" variant="secondary" onClick={() => setSql(lab.solution)}>Show solution</Button>
      </div>
      {message ? <p role="status">{message}</p> : null}
      <p><strong>Expected:</strong> {JSON.stringify(lab.expected)}</p>
      <p>{lab.explanation}</p>
      <p>Common mistakes: {lab.mistakes.join(' ')}</p>
      <p>Challenge: {lab.challenge}</p>
    </LabShell>
  );
}

function DagLab({ onComplete }: { onComplete: () => void }) {
  const [fail, setFail] = useState(false);
  const [retry, setRetry] = useState(false);
  const [includeQuality, setIncludeQuality] = useState(true);
  const tasks = includeQuality
    ? [
        { id: 'extract', dependsOn: [] as string[] },
        { id: 'validate', dependsOn: ['extract'] },
        { id: 'transform', dependsOn: ['validate'] },
        { id: 'quality', dependsOn: ['transform'] },
        { id: 'publish', dependsOn: ['quality'] },
      ]
    : [
        { id: 'extract', dependsOn: [] as string[] },
        { id: 'validate', dependsOn: ['extract'] },
        { id: 'transform', dependsOn: ['validate'] },
        { id: 'publish', dependsOn: ['transform'] },
      ];
  const result = simulateDag(tasks, fail ? 'validate' : null, retry);
  return (
    <LabShell title="DAG orchestration" note="Educational task graph. This is not Apache Airflow." onComplete={onComplete}>
      <p className="text-[var(--text-secondary)]">An orchestrator schedules tasks and records state. It should not become the compute engine. Stream processors keep running on events. DAGs usually run bounded jobs.</p>
      <label className="flex items-center gap-2"><input type="checkbox" checked={includeQuality} onChange={(e) => setIncludeQuality(e.target.checked)} /> Connect a quality task between transform and publish</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Fail validate</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={retry} onChange={(e) => setRetry(e.target.checked)} /> Retry failed task</label>
      <p>Order: {result.order.join(' -> ') || 'none'}</p>
      <p>Logs: {result.logs.join(' | ')}</p>
      <p>Downstream impact: {result.downstreamImpact.join(', ') || 'none'}</p>
    </LabShell>
  );
}

function QualityLab({ onComplete }: { onComplete: () => void }) {
  const result = evaluateQuality(QUALITY_DATASET, [1, 2, 3, 4]);
  const options = ['completeness', 'uniqueness', 'validity', 'consistency', 'timeliness', 'referential_integrity'];
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const matched = result.findings.every((item) => selected.includes(item)) && selected.every((item) => result.findings.includes(item));
  return (
    <LabShell title="Data quality laboratory" note="Synthetic dirty records. No real personal data.">
      <p className="text-[var(--text-secondary)]">Inspect the rows first. Identify every broken check before the findings are revealed. Bad rows can still let a job exit successfully and then publish a wrong dashboard or training set.</p>
      <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{JSON.stringify(QUALITY_DATASET, null, 2)}</pre>
      <div className="flex flex-wrap gap-2">
        {options.map((item) => (
          <Button key={item} size="sm" variant={selected.includes(item) ? 'primary' : 'secondary'} onClick={() => { toggle(item); setChecked(false); }}>{item}</Button>
        ))}
      </div>
      <Button size="sm" onClick={() => setChecked(true)}>Check findings</Button>
      {checked && matched ? (
        <>
          <p>Findings: {result.findings.join(', ')}. Quality score: {result.score}.</p>
          <p>Corrections: fill or quarantine missing emails, keep one row per id, reject negative amounts and unknown currencies, fix invalid timestamps, and reject unknown customer keys.</p>
          <Button size="sm" variant="secondary" onClick={onComplete}>Mark lab reviewed</Button>
        </>
      ) : null}
      {checked && !matched ? <p>The selected checks do not match the dirty rows yet. Look for nulls, repeats, invalid values, and unknown customers.</p> : null}
    </LabShell>
  );
}

function GovernanceLab({ onComplete }: { onComplete: () => void }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const matched = GOVERNANCE_FIELDS.every((item) => answers[item.field] === item.classification);
  return (
    <LabShell title="Governance and privacy" note="Synthetic fields only.">
      <p>Analytical access should follow least privilege. Classify each synthetic field before the recommended policy is shown. No real personal data is used.</p>
      {GOVERNANCE_FIELDS.map((item) => (
        <Field key={item.field} label={item.field}>
          <select className={selectClass} value={answers[item.field] ?? ''} onChange={(e) => { setAnswers({ ...answers, [item.field]: e.target.value }); setChecked(false); }}>
            <option value="">Choose classification</option>
            {['public', 'internal', 'pii', 'restricted'].map((level) => <option key={level}>{level}</option>)}
          </select>
        </Field>
      ))}
      <Button size="sm" onClick={() => setChecked(true)}>Check classifications</Button>
      {checked && matched ? (
        <>
          <ul className="list-disc pl-5">
            {GOVERNANCE_FIELDS.map((item) => (
              <li key={item.field}>{item.field}: {item.classification}. {item.recommended}.</li>
            ))}
          </ul>
          <p>Masked example: {maskEmail('ada@example.test')}</p>
          <Button size="sm" variant="secondary" onClick={onComplete}>Mark lab reviewed</Button>
        </>
      ) : null}
      {checked && !matched ? <p>At least one classification is still wrong. Email is personal. A card token is restricted. Category can be broader.</p> : null}
    </LabShell>
  );
}

function LineageLab({ visited, onVisit }: { visited: string[]; onVisit: (id: string) => void }) {
  const [selected, setSelected] = useState('fact-orders');
  const detail = lineageFor(selected);
  return (
    <LabShell title="Lineage graph" note="Educational source-to-dashboard lineage.">
      <div className="flex flex-wrap gap-2">
        {LINEAGE_GRAPH.map((node) => (
          <Button key={node.id} size="sm" variant={selected === node.id ? 'primary' : 'secondary'} onClick={() => { setSelected(node.id); onVisit(node.id); }}>
            {node.name}{visited.includes(node.id) ? ' *' : ''}
          </Button>
        ))}
      </div>
      {detail ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
          <p>Kind: {detail.node.kind}</p>
          <p>Owner: {detail.node.owner}</p>
          <p>Schema: {detail.node.schema.join(', ')}</p>
          <p>Sources: {detail.sources.map((node) => node?.name).join(', ') || 'none'}</p>
          <p>Transformations: {detail.node.kind === 'source' ? 'none. This is the origin.' : `${detail.sources.map((node) => node?.name).join(', ')} -> ${detail.node.name}`}</p>
          <p>Dependencies: {detail.node.inputs.join(', ') || 'none'}</p>
          <p>Consumers: {detail.consumers.map((node) => node.name).join(', ') || 'none'}</p>
        </div>
      ) : null}
    </LabShell>
  );
}

function ObservabilityLab({ onOpenSre, onComplete }: { onOpenSre: () => void; onComplete: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const result = investigateBrokenPipeline(selected);
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  return (
    <LabShell title="Data platform operations" note={BROKEN_PIPELINE.label}>
      <ResultGrid items={[
        ['Status', BROKEN_PIPELINE.status],
        ['Job minutes', BROKEN_PIPELINE.jobMinutes],
        ['Throughput', BROKEN_PIPELINE.throughput],
        ['Consumer lag', BROKEN_PIPELINE.consumerLag],
        ['Freshness min', BROKEN_PIPELINE.freshnessMinutes],
        ['Failed records', BROKEN_PIPELINE.failedRecords],
        ['Quality score', BROKEN_PIPELINE.qualityScore],
        ['Storage GB', BROKEN_PIPELINE.storageGb],
        ['Cost units', BROKEN_PIPELINE.educationalCostUnits],
      ]} />
      <ul className="list-disc pl-5">{BROKEN_PIPELINE.symptoms.map((item) => <li key={item}>{item}</li>)}</ul>
      <div className="flex flex-wrap gap-2">
        {['lag', 'schema', 'freshness', 'cpu'].map((item) => (
          <Button key={item} size="sm" variant={selected.includes(item) ? 'primary' : 'secondary'} onClick={() => toggle(item)}>{item}</Button>
        ))}
      </div>
      <Button size="sm" onClick={() => { if (result.complete) onComplete(); }}>Check investigation</Button>
      {result.complete ? <p>{result.rootCause}</p> : <p>Still missing: {result.missing.join(', ') || 'select the evidence that moved first'}</p>}
      <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE operations</Button>
    </LabShell>
  );
}

function CostLab({ onComplete }: { onComplete: () => void }) {
  const comparison = compareCostScenarios(
    { name: 'full scan', scanGb: 800, computeHours: 12, storageGb: 400 },
    { name: 'pruned scan', scanGb: 80, computeHours: 4, storageGb: 400 },
  );
  return (
    <LabShell title="Performance and cost" note={comparison.left.label} onComplete={onComplete}>
      <p>Assumptions: scan {comparison.left.assumptions.scanPerGb}, compute {comparison.left.assumptions.computePerHour}, storage {comparison.left.assumptions.storagePerGbMonth} educational units.</p>
      <p>Full scan total: {comparison.left.total}. Pruned scan total: {comparison.right.total}. Cheaper: {comparison.cheaper}.</p>
      <p>Partition pruning, columnar files, and fewer shuffles change both time and cost. These figures are not AWS, GCP, or Azure prices.</p>
    </LabShell>
  );
}

function PathsSection({ onOpenLesson, onOpenInterviews }: { onOpenLesson: (id: string) => void; onOpenInterviews: () => void }) {
  return (
    <>
      {DATA_PLATFORM_PATHS.map((path) => (
        <section key={path.level} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="font-semibold">{path.level}</h2>
          <p className="mt-2 text-[var(--text-secondary)]">{path.items.join(', ')}</p>
        </section>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-122')}>LES-122</Button>
        <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-123')}>LES-123</Button>
        <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Question Bank</Button>
      </div>
    </>
  );
}

function LabShell({ title, note, children, onComplete }: { title: string; note: string; children: ReactNode; onComplete?: () => void }) {
  return (
    <section className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        {onComplete ? <Button size="sm" variant="secondary" onClick={onComplete}>Mark lab reviewed</Button> : null}
      </div>
      <p className="text-xs text-[var(--text-muted)]">{note}</p>
      {children}
    </section>
  );
}

function NumberField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (value: number) => void; step?: number }) {
  return (
    <Field label={label}>
      <Input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </Field>
  );
}

function ResultGrid({ items }: { items: Array<[string, string | number]> }) {
  return (
    <dl className="grid gap-2 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2">
          <dt className="text-[11px] text-[var(--text-muted)]">{label}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
