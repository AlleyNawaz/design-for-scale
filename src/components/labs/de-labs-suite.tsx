import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DE_LAB_SPECS, type DeLabSpec } from '@/data/data-engineering/labs';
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
} from '@/domain/de-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function DeLabBody({ spec }: { spec: DeLabSpec }) {
  const [pipeMode, setPipeMode] = useState<'ETL' | 'ELT'>('ELT');
  const [schemaMode, setSchemaMode] = useState<'star' | 'snowflake'>('star');
  const [scdType, setScdType] = useState<0 | 1 | 2 | 3>(2);
  const [loadMode, setLoadMode] = useState<'full' | 'incremental'>('incremental');
  const [olapGroup, setOlapGroup] = useState<'region' | 'category' | 'all'>('region');
  const [fmt, setFmt] = useState<'csv' | 'json' | 'avro' | 'parquet' | 'orc'>('parquet');
  const [smallFiles, setSmallFiles] = useState(true);
  const [snaps, setSnaps] = useState([{ id: 1, rows: 100 }]);
  const [evo, setEvo] = useState<'add_optional' | 'rename_in_place' | 'widen_int_to_long'>('add_optional');
  const [smallMb, setSmallMb] = useState(5);
  const [skewed, setSkewed] = useState(true);
  const [lateness, setLateness] = useState(10);
  const [cycle, setCycle] = useState(false);
  const [dirty, setDirty] = useState(true);
  const [analystRole, setAnalystRole] = useState(true);
  const [pruned, setPruned] = useState(true);

  if (spec.id === 'de-lab-01' || spec.id === 'de-lab-02' || spec.id === 'de-lab-03') {
    const res = runSamplePipeline(spec.id === 'de-lab-02' ? 'ETL' : spec.id === 'de-lab-03' ? 'ELT' : pipeMode, [
      { id: 1, amount: 50, valid: true }, { id: 1, amount: 50, valid: true }, { id: 2, amount: -5, valid: true },
    ]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={res.mode === 'ETL' ? 'primary' : 'secondary'} onClick={() => setPipeMode('ETL')}>ETL</Button>
          <Button size="sm" variant={res.mode === 'ELT' ? 'primary' : 'secondary'} onClick={() => setPipeMode('ELT')}>ELT</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Mode: {res.mode} | Landed: {res.landedRows} | Published: {res.publishedRows} | Dropped bad/dup: {res.droppedBadRows}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-04' || spec.id === 'de-lab-05') {
    const res = compareSchemaJoins(spec.id === 'de-lab-05' ? 'snowflake' : schemaMode);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={res.schema === 'star' ? 'primary' : 'secondary'} onClick={() => setSchemaMode('star')}>Star</Button>
          <Button size="sm" variant={res.schema === 'snowflake' ? 'primary' : 'secondary'} onClick={() => setSchemaMode('snowflake')}>Snowflake</Button>
        </div>
        <div role="status" aria-live="polite">Schema: <strong>{res.schema}</strong> | Avg joins: {res.avgJoins} | {res.normalization} | Best for: {res.bestFor}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-06') {
    const rows = applyScdUpdate([{ surrogateKey: 1, businessKey: 'c1', city: 'NYC', active: true }], scdType, 'c1', 'SF');
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{([0, 1, 2, 3] as const).map((t) => <Button key={t} size="sm" variant={scdType === t ? 'primary' : 'secondary'} onClick={() => setScdType(t)}>Type {t}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">{JSON.stringify(rows)}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-07') {
    const res = simulateWarehouseLoad(loadMode, 10000, 120);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={loadMode === 'full' ? 'primary' : 'secondary'} onClick={() => setLoadMode('full')}>Full refresh</Button>
          <Button size="sm" variant={loadMode === 'incremental' ? 'primary' : 'secondary'} onClick={() => setLoadMode('incremental')}>Incremental</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Rows processed: {res.rowsProcessed.toLocaleString()} | Final count: {res.finalRowCount.toLocaleString()}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-08') {
    const res = aggregateOlap([
      { region: 'US', category: 'Books', revenue: 40 },
      { region: 'US', category: 'Tech', revenue: 100 },
      { region: 'EU', category: 'Books', revenue: 60 },
    ], olapGroup);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{(['region', 'category', 'all'] as const).map((g) => <Button key={g} size="sm" variant={olapGroup === g ? 'primary' : 'secondary'} onClick={() => setOlapGroup(g)}>{g}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">{res.map((r) => `${r.key}: $${r.total}`).join(' | ')}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-10') {
    const res = compareFileFormats(fmt);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{(['csv', 'json', 'avro', 'parquet', 'orc'] as const).map((f) => <Button key={f} size="sm" variant={fmt === f ? 'primary' : 'secondary'} onClick={() => setFmt(f)}>{f.toUpperCase()}</Button>)}</div>
        <div role="status" aria-live="polite">Orientation: <strong>{res.orientation}</strong> | Schema embedded: {String(res.schemaEmbedded)} | Compression: {res.compression} | Best: {res.bestFor}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-11') {
    const res = evaluateFileLayout(1000, smallFiles ? 2000 : 4);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={smallFiles ? 'danger' : 'primary'} onClick={() => setSmallFiles((v) => !v)}>{smallFiles ? '2,000 tiny files' : '4 compacted files'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Avg file: {res.avgFileMb} MB | {res.status}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-12') {
    return (
      <div className="space-y-2">
        <Button size="sm" variant="primary" onClick={() => setSnaps((s) => commitSnapshot(s, s[s.length - 1].rows + 25))}>Commit snapshot (+25 rows)</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Snapshots: {snaps.map((s) => `v${s.id}(${s.rows})`).join(' -> ')}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-13') {
    const res = checkSchemaEvolution(evo);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{(['add_optional', 'widen_int_to_long', 'rename_in_place'] as const).map((m) => <Button key={m} size="sm" variant={evo === m ? 'primary' : 'secondary'} onClick={() => setEvo(m)}>{m}</Button>)}</div>
        <div role="status" aria-live="polite"><Badge tone={res.compatible ? 'ok' : 'danger'}>{res.compatible ? 'COMPATIBLE' : 'BREAKING'}</Badge> {res.note}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-14') {
    const state = applyCdcEvents({ u1: { val: 'old' } }, [{ op: 'u', id: 'u1', val: 'new' }, { op: 'c', id: 'u2', val: 'hi' }, { op: 'd', id: 'u1' }]);
    return <div role="status" aria-live="polite" className="font-mono-tabular">State after c/u/d WAL replay: {JSON.stringify(state)}</div>;
  }
  if (spec.id === 'de-lab-15') {
    const out = deduplicateByKey([{ id: 'ord-1', ts: 10 }, { id: 'ord-1', ts: 25 }, { id: 'ord-2', ts: 12 }]);
    return <div role="status" aria-live="polite" className="font-mono-tabular">Deduped latest-ts records: {JSON.stringify(out)}</div>;
  }
  if (spec.id === 'de-lab-16' || spec.id === 'de-lab-17') {
    const wc = runWordCountMapReduce(['Spark DAG shuffle', 'spark join skew']);
    return <div role="status" aria-live="polite" className="font-mono-tabular">MapReduce output: {JSON.stringify(wc)}</div>;
  }
  if (spec.id === 'de-lab-18' || spec.id === 'de-lab-19' || spec.id === 'de-lab-20') {
    const res = chooseSparkJoinStrategy(smallMb, 10);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[5, 50].map((m) => <Button key={m} size="sm" variant={smallMb === m ? 'primary' : 'secondary'} onClick={() => setSmallMb(m)}>Small table: {m} MB</Button>)}</div>
        <div role="status" aria-live="polite"><strong>{res.strategy}</strong> | Shuffle required: {String(res.shuffleRequired)} | {res.note}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-21') {
    const res = detectDataSkew(skewed ? [10, 10, 10, 95] : [30, 32, 31, 32]);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={skewed ? 'danger' : 'primary'} onClick={() => setSkewed((v) => !v)}>{skewed ? 'Skewed [10,10,10,95]' : 'Balanced [30,32,31,32]'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Max/Avg ratio: {res.ratio}x | Skewed: {String(res.skewed)}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-22' || spec.id === 'de-lab-23') {
    const res = evaluateEventTimeWatermark(82, 100, lateness);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[10, 30].map((l) => <Button key={l} size="sm" variant={lateness === l ? 'primary' : 'secondary'} onClick={() => setLateness(l)}>Allowed lateness: {l}s</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Event ts=82s | Watermark={res.watermark}s | {res.action}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-24' || spec.id === 'de-lab-25') {
    const res = topologicalOrder(['extract', 'silver', 'gold'], cycle ? [['extract', 'silver'], ['silver', 'extract']] : [['extract', 'silver'], ['silver', 'gold']]);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={cycle ? 'danger' : 'primary'} onClick={() => setCycle((v) => !v)}>{cycle ? 'Inject cycle' : 'Valid DAG'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">{res.hasCycle ? 'ERROR: Cycle detected!' : `Order: ${res.order.join(' -> ')}`}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-26') {
    const res = runQualityChecks(dirty ? [{ id: null, amount: -2 }, { id: 'a', amount: 10 }, { id: 'a', amount: 10 }] : [{ id: 'a', amount: 10 }, { id: 'b', amount: 25 }], dirty ? 120 : 15, 60);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={dirty ? 'danger' : 'primary'} onClick={() => setDirty((v) => !v)}>{dirty ? 'Dirty batch' : 'Clean batch'}</Button>
        <div role="status" aria-live="polite">{res.passed ? 'Quality gate PASSED' : res.issues.join(' ')}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-28') {
    return (
      <div className="space-y-2">
        <Button size="sm" variant={analystRole ? 'primary' : 'secondary'} onClick={() => setAnalystRole((v) => !v)}>Role: {analystRole ? 'BI Analyst (masked PII)' : 'Authorized Privacy Audit'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">{analystRole ? '{ user: "anon_482", country: "US", total: 120 }' : '{ user: "alice@example.invalid", country: "US", total: 120 }'}</div>
      </div>
    );
  }
  if (spec.id === 'de-lab-29') {
    const res = estimatePipelineCost(10, 10, 5, pruned ? 0.9 : 0);
    return (
      <div className="space-y-2">
        <Button size="sm" variant={pruned ? 'primary' : 'danger'} onClick={() => setPruned((v) => !v)}>Pruning: {pruned ? '90% (partitioned Parquet)' : '0% (full scan)'}</Button>
        <div role="status" aria-live="polite" className="font-mono-tabular">Effective TB/query: {res.effectiveTbPerQuery} | Illustrative monthly: ${res.monthlyUsd}</div>
      </div>
    );
  }
  return (
    <div role="status" aria-live="polite" className="font-mono-tabular">
      Reference flow: Sources/CDC -&gt; Bronze (Object Store) -&gt; Silver (Iceberg/Delta + Quality Gates) -&gt; Gold (Star Marts / Serving) -&gt; Lineage &amp; Governance
    </div>
  );
}

export function DeLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [selectedId, setSelectedId] = useState(DE_LAB_SPECS[0].id);
  const spec = DE_LAB_SPECS.find((l) => l.id === selectedId) ?? DE_LAB_SPECS[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Data engineering interactive labs">
        {DE_LAB_SPECS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={lab.id === spec.id}
            onClick={() => setSelectedId(lab.id)}
            className={`rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
              lab.id === spec.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {lab.number}. {lab.title.replace(' Simulator', '').replace(' Laboratory', '').replace(' Lab', '')}
          </button>
        ))}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{spec.number}. {spec.title}</h3>
            <p className="mt-0.5 text-[var(--text-secondary)]">{spec.scenario}</p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="neutral">{spec.courseId}</Badge>
            <Badge tone="accent" className="capitalize">{spec.difficulty}</Badge>
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <DeLabBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]"><strong>Expected outcome:</strong> {spec.expectedOutcome} | <strong>Challenge:</strong> {spec.challenge}</p>
        {onOpenLesson ? <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-122')}>Open paired core lesson (LES-122)</Button> : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`Educational simulation on synthetic sample data (zero live cloud spend). ${spec.explanation}`}
        experiments={spec.instructions}
        exercises={spec.exercises}
      />
    </div>
  );
}
