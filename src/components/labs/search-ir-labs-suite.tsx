import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SEARCH_IR_LAB_SPECS } from '@/data/search-ir/labs';
import type { SearchIrLabSpec } from '@/data/search-ir/types';
import {
  bboxesOverlap,
  booleanSearch,
  buildInvertedIndex,
  chunkTextForRag,
  comparePagination,
  computeBm25,
  computeClassificationMetrics,
  computeRankingMetrics,
  computeTfIdf,
  computeVectorSimilarities,
  encodeGeohash,
  fuzzySuggest,
  haversineDistanceKm,
  pointInPolygon,
  profileSearchLatency,
  reciprocalRankFusion,
  recommendSearchArchitecture,
  routeDocumentToShard,
  scoreFieldBoost,
  simulateAnnRecallLatency,
  simulateMetadataFiltering,
  simulateScatterGather,
  simulateSegmentMerge,
  tokenizeText,
  webMercatorProject,
} from '@/domain/search-ir-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

const SAMPLE_DOCS = [
  { id: 1, title: 'Search Engine', body: 'Searching inverted index segments with BM25' },
  { id: 2, title: 'Postgres Database', body: 'BTree indexes and MVCC snapshots' },
  { id: 3, title: 'Hybrid Search', body: 'Vector embeddings plus BM25 with RRF' },
];

function SearchIrLabBody({ spec }: { spec: SearchIrLabSpec }) {
  const [stem, setStem] = useState(true);
  const [removeStop, setRemoveStop] = useState(true);
  const [boolOp, setBoolOp] = useState<'AND' | 'OR' | 'AND_NOT'>('AND');
  const [df, setDf] = useState(10);
  const [tf, setTf] = useState(4);
  const [fp, setFp] = useState(2);
  const [topGradeFirst, setTopGradeFirst] = useState(false);
  const [page, setPage] = useState(100);
  const [shards, setShards] = useState(5);
  const [titleBoost, setTitleBoost] = useState(3);
  const [gcMs, setGcMs] = useState(12);
  const [maxEdit, setMaxEdit] = useState(1);
  const [vecScale, setVecScale] = useState(1);
  const [efSearch, setEfSearch] = useState(64);
  const [nProbe, setNProbe] = useState(8);
  const [algo, setAlgo] = useState<'HNSW' | 'IVF'>('HNSW');
  const [rrfK, setRrfK] = useState(60);
  const [overlap, setOverlap] = useState(2);
  const [selectivity, setSelectivity] = useState(4);
  const [lat, setLat] = useState(37.7749);
  const [precision, setPrecision] = useState(5);
  const [boxOverlap, setBoxOverlap] = useState(true);
  const [inside, setInside] = useState(true);
  const [bigScale, setBigScale] = useState(true);
  const [geoPoly, setGeoPoly] = useState(true);

  if (spec.id === 'sir-lab-01' || spec.id === 'sir-lab-02') {
    const idx = buildInvertedIndex(SAMPLE_DOCS, stem);
    const hits = booleanSearch(idx, [1, 2, 3], 'search', 'bm25', boolOp);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={stem ? 'primary' : 'secondary'} onClick={() => setStem((s) => !s)}>Stemming: {stem ? 'ON' : 'OFF'}</Button>
          {(['AND', 'OR', 'AND_NOT'] as const).map((op) => (
            <Button key={op} size="sm" variant={boolOp === op ? 'primary' : 'secondary'} onClick={() => setBoolOp(op)}>{op}</Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular break-all">
          search {boolOp} bm25 =&gt; [{hits.join(', ')}] | terms: {Object.keys(idx).slice(0, 8).join(', ')}
        </div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-03') {
    const res = computeTfIdf(tf, 100, df);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[5, 10, 50, 90].map((v) => <Button key={v} size="sm" variant={df === v ? 'primary' : 'secondary'} onClick={() => setDf(v)}>df={v}</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">TF={res.tf} | IDF={res.idf} | TF-IDF Score={res.score}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-04') {
    const res = computeBm25({ tf, docLen: 120, avgDocLen: 100, docCount: 1000, docFreq: df });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {[1, 4, 10, 20].map((v) => <Button key={v} size="sm" variant={tf === v ? 'primary' : 'secondary'} onClick={() => setTf(v)}>tf={v}</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">IDF={res.idf} | Saturated TF norm={res.tfNorm} | BM25={res.score}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-05' || spec.id === 'sir-lab-06') {
    const toks = tokenizeText('Searching the indexes and running queries with BM25!', { lowercase: true, removeStopwords: removeStop, stem });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={removeStop ? 'primary' : 'secondary'} onClick={() => setRemoveStop((v) => !v)}>Stopwords removed: {removeStop ? 'YES' : 'NO'}</Button>
          <Button size="sm" variant={stem ? 'primary' : 'secondary'} onClick={() => setStem((v) => !v)}>Stem: {stem ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Tokens ({toks.length}): [{toks.join(', ')}]</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-07') {
    const m = computeClassificationMetrics(8, fp, 2);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0, 2, 6, 12].map((v) => <Button key={v} size="sm" variant={fp === v ? 'primary' : 'secondary'} onClick={() => setFp(v)}>FP={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Precision={m.precision} | Recall={m.recall} | F1={m.f1}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-08') {
    const r = computeRankingMetrics(topGradeFirst ? [3, 1, 0] : [0, 1, 3]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={!topGradeFirst ? 'primary' : 'secondary'} onClick={() => setTopGradeFirst(false)}>Poor order [0, 1, 3]</Button>
          <Button size="sm" variant={topGradeFirst ? 'primary' : 'secondary'} onClick={() => setTopGradeFirst(true)}>Ideal order [3, 1, 0]</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">MRR={r.mrr} | MAP={r.map} | NDCG={r.ndcg}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-10') {
    const m = simulateSegmentMerge([{ name: 's1', docs: 1000, deleted: 200 }, { name: 's2', docs: 1000, deleted: 350 }]);
    return <div role="status" aria-live="polite" className="font-mono-tabular">Before: {m.totalDocsBefore} docs ({m.totalDeleted} tombstones) -&gt; After merge: {m.liveDocsAfter} live docs ({m.reclaimedPct}% reclaimed)</div>;
  }
  if (spec.id === 'sir-lab-11') {
    const pg = comparePagination(page, 10, shards);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">{[1, 20, 100, 500].map((p) => <Button key={p} size="sm" variant={page === p ? 'primary' : 'secondary'} onClick={() => setPage(p)}>Page {p}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">from+size sorts {pg.deepTotalSortedDocs.toLocaleString()} docs | search_after sorts {pg.searchAfterTotalSortedDocs} docs</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-12' || spec.id === 'sir-lab-15') {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[4, 5, 8].map((s) => <Button key={s} size="sm" variant={shards === s ? 'primary' : 'secondary'} onClick={() => setShards(s)}>{s} shards</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">doc-42 -&gt; Shard {routeDocumentToShard('doc-42', shards)} | doc-99 -&gt; Shard {routeDocumentToShard('doc-99', shards)} | doc-7 -&gt; Shard {routeDocumentToShard('doc-7', shards)}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-16') {
    const g = simulateScatterGather([[9.1, 4.3], [10.4, 2.8], [8.7, 7.2]], 3);
    return <div role="status" aria-live="polite" className="font-mono-tabular">Contacted {g.shardsContacted} shards -&gt; Global top-3: [{g.mergedTop.join(', ')}]</div>;
  }
  if (spec.id === 'sir-lab-17') {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 3, 6].map((b) => <Button key={b} size="sm" variant={titleBoost === b ? 'primary' : 'secondary'} onClick={() => setTitleBoost(b)}>titleBoost={b}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Title hit score: {scoreFieldBoost(1, 0, titleBoost, 1)} | Body-only (2 hits): {scoreFieldBoost(0, 2, titleBoost, 1)}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-18') {
    const p = profileSearchLatency({ queryMs: 9, fetchMs: 14, networkMs: 4, gcPauseMs: gcMs });
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[2, 12, 45].map((v) => <Button key={v} size="sm" variant={gcMs === v ? 'primary' : 'secondary'} onClick={() => setGcMs(v)}>GC={v}ms</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Total={p.totalMs}ms | Bottleneck={p.bottleneck} ({p.sharePct}%)</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-19') {
    const s = fuzzySuggest('serch', ['search', 'shark', 'serve', 'table'], maxEdit);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 2].map((d) => <Button key={d} size="sm" variant={maxEdit === d ? 'primary' : 'secondary'} onClick={() => setMaxEdit(d)}>maxEdit={d}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Suggestions for &quot;serch&quot;: {s.map((x) => `${x.term}(d=${x.distance})`).join(', ')}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-20' || spec.id === 'sir-lab-21' || spec.id === 'sir-lab-22') {
    const s = computeVectorSimilarities([1, 1], [1 * vecScale, 1 * vecScale]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[1, 3, 5].map((v) => <Button key={v} size="sm" variant={vecScale === v ? 'primary' : 'secondary'} onClick={() => setVecScale(v)}>scale={v}x</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Cosine={s.cosine} | Dot={s.dot} | Euclidean={s.euclidean} | Manhattan={s.manhattan}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-23' || spec.id === 'sir-lab-24' || spec.id === 'sir-lab-25') {
    const res = simulateAnnRecallLatency(efSearch, nProbe, spec.id === 'sir-lab-24' ? 'IVF' : spec.id === 'sir-lab-23' ? 'HNSW' : algo);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={algo === 'HNSW' ? 'primary' : 'secondary'} onClick={() => setAlgo('HNSW')}>HNSW</Button>
          <Button size="sm" variant={algo === 'IVF' ? 'primary' : 'secondary'} onClick={() => setAlgo('IVF')}>IVF</Button>
          {[16, 64, 200].map((e) => <Button key={e} size="sm" variant={efSearch === e ? 'primary' : 'secondary'} onClick={() => setEfSearch(e)}>ef={e}</Button>)}
          {[2, 8, 24].map((p) => <Button key={p} size="sm" variant={nProbe === p ? 'primary' : 'secondary'} onClick={() => setNProbe(p)}>nProbe={p}</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Recall@10={res.recallAt10} | p95={res.p95LatencyMs}ms | RAM ratio={res.memoryFootprintRatio}x</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-26' || spec.id === 'sir-lab-27' || spec.id === 'sir-lab-28') {
    const rrf = reciprocalRankFusion(['docA', 'docB', 'docC'], ['docB', 'docD', 'docA'], rrfK);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[10, 60].map((k) => <Button key={k} size="sm" variant={rrfK === k ? 'primary' : 'secondary'} onClick={() => setRrfK(k)}>k={k}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Top-3 RRF: {rrf.slice(0, 3).map((x) => `${x.id}(${x.score})`).join(' -> ')}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-29') {
    const chunks = chunkTextForRag('Hybrid RAG pairs BM25 exact keywords with dense vector embeddings and strict tenant pre-filtering before reranking.', 6, overlap);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0, 2, 3].map((o) => <Button key={o} size="sm" variant={overlap === o ? 'primary' : 'secondary'} onClick={() => setOverlap(o)}>overlap={o}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">{chunks.length} chunks: {chunks.map((c, i) => `[${i + 1}] "${c}"`).join(' | ')}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-30') {
    const pre = simulateMetadataFiltering(selectivity, 'pre_filter', 10);
    const post = simulateMetadataFiltering(selectivity, 'post_filter', 10);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[2, 10, 50].map((s) => <Button key={s} size="sm" variant={selectivity === s ? 'primary' : 'secondary'} onClick={() => setSelectivity(s)}>selectivity={s}%</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Pre-filter: {pre.returnedCount}/10 ({pre.risk}) | Post-filter: {post.returnedCount}/10 ({post.risk})</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-31' || spec.id === 'sir-lab-32') {
    const p = webMercatorProject(lat, -122.4);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[0, 37.7749, 60, 70].map((v) => <Button key={v} size="sm" variant={lat === v ? 'primary' : 'secondary'} onClick={() => setLat(v)}>lat={v}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">EPSG:3857 x={p.xMeters.toLocaleString()}m y={p.yMeters.toLocaleString()}m | Area distortion={p.areaDistortionFactor}x</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-33') {
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">{[3, 5, 7].map((p) => <Button key={p} size="sm" variant={precision === p ? 'primary' : 'secondary'} onClick={() => setPrecision(p)}>p={p}</Button>)}</div>
        <div role="status" aria-live="polite" className="font-mono-tabular">SF Geohash (p={precision}): {encodeGeohash(37.7749, -122.4194, precision)} (always expand 8 neighbors)</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-34' || spec.id === 'sir-lab-36') {
    const hit = bboxesOverlap({ minX: 0, minY: 0, maxX: 10, maxY: 10 }, boxOverlap ? { minX: 8, minY: 8, maxX: 15, maxY: 15 } : { minX: 20, minY: 20, maxX: 30, maxY: 30 });
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={boxOverlap ? 'primary' : 'secondary'} onClick={() => setBoxOverlap(true)}>Overlapping MBR</Button>
          <Button size="sm" variant={!boxOverlap ? 'primary' : 'secondary'} onClick={() => setBoxOverlap(false)}>Disjoint MBR</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">R-Tree candidate match: {hit ? 'YES (proceed to exact shape check)' : 'NO (pruned safely)'}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-35' || spec.id === 'sir-lab-38') {
    const ok = pointInPolygon(inside ? { x: 5, y: 5 } : { x: 14, y: 4 }, [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]);
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <Button size="sm" variant={inside ? 'primary' : 'secondary'} onClick={() => setInside(true)}>Point (5,5)</Button>
          <Button size="sm" variant={!inside ? 'primary' : 'secondary'} onClick={() => setInside(false)}>Point (14,4)</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Inside zone polygon: {ok ? 'TRUE (trigger zone active)' : 'FALSE (outside boundary)'}</div>
      </div>
    );
  }
  if (spec.id === 'sir-lab-37') {
    const km = haversineDistanceKm(37.7749, -122.4194, 37.8044, -122.2712);
    return <div role="status" aria-live="polite" className="font-mono-tabular">Haversine great-circle SF -&gt; Oakland: {km} km</div>;
  }
  if (spec.id === 'sir-lab-39' || spec.id === 'sir-lab-40' || spec.id === 'sir-lab-09' || spec.id === 'sir-lab-13' || spec.id === 'sir-lab-14') {
    const rec = recommendSearchArchitecture({ monthlyDocsM: bigScale ? 50 : 2, needsSemantic: true, needsGeoPolygon: geoPoly, needsMultiTenantAcl: true });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={bigScale ? 'primary' : 'secondary'} onClick={() => setBigScale((v) => !v)}>Scale: {bigScale ? '50M docs' : '2M docs'}</Button>
          <Button size="sm" variant={geoPoly ? 'primary' : 'secondary'} onClick={() => setGeoPoly((v) => !v)}>Geo polygons: {geoPoly ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite"><strong>{rec.engine}</strong> | {rec.notes.join(' ')}</div>
      </div>
    );
  }
  return <div role="status" aria-live="polite">Simulation ready for {spec.title}.</div>;
}

export function SearchIrLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [selectedId, setSelectedId] = useState(SEARCH_IR_LAB_SPECS[0].id);
  const spec = SEARCH_IR_LAB_SPECS.find((l) => l.id === selectedId) ?? SEARCH_IR_LAB_SPECS[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Search and geospatial interactive labs">
        {SEARCH_IR_LAB_SPECS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={lab.id === spec.id}
            onClick={() => setSelectedId(lab.id)}
            className={`rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] font-medium cursor-pointer ${
              lab.id === spec.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {lab.number}. {lab.title.replace(' Simulator', '').replace(' Explorer', '').replace(' Lab', '')}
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
          <SearchIrLabBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          <strong>Expected:</strong> {spec.expectedOutcome} | <strong>Common mistake:</strong> {spec.commonMistake}
        </p>
        {onOpenLesson ? (
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-124')}>Core lesson LES-124 (IR &amp; BM25)</Button>
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-125')}>Core lesson LES-125 (Geospatial)</Button>
          </div>
        ) : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`Educational simulation on synthetic sample corpora (no live clusters or external targets). ${spec.explanation}`}
        experiments={spec.instructions}
        exercises={spec.exercises.map((e) => ({ q: e.prompt, solution: e.solution }))}
      />
    </div>
  );
}
