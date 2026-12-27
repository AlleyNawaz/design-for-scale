import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  ARCHITECTURE_CHALLENGES,
  ARCHITECTURE_COMPARISONS,
  CASE_REFERENCE_ARCHITECTURES,
  EXPORT_LIMITS,
  LIBRARY_CATEGORIES,
  COMPONENT_LIBRARY,
  STUDIO_REFERENCE_ARCHITECTURES,
  blueprintForReference,
  compareResilience,
  criticalPathLatency,
  deterministicWorkload,
  exportBlueprintJson,
  exportMarkdown,
  exportMermaid,
  exportSvg,
  runFailureLab,
  scoreChallenge,
  sequentialLatency,
  simulateCache,
  simulateCapacity,
  simulateDatabase,
  simulateDistributed,
  simulateQueue,
  simulateRequest,
  validateArchitecture,
  type FailureScenario,
} from '@/domain/workbench';
import { saveWorkspaceNote } from '@/domain/knowledge/actions';
import { useWorkbench } from '@/state/workbench-store';

const PANELS = [
  'Request flow',
  'Latency',
  'Capacity',
  'Cache',
  'Database',
  'Queue',
  'Distributed',
  'Failure',
  'Resilience',
  'Security',
  'Validation',
  'Compare',
  'Challenges',
  'Library',
  'Saved',
  'Export',
] as const;

type Panel = (typeof PANELS)[number];

function download(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function SimulateView({
  onOpenLesson,
  onOpenLab,
}: {
  onOpenLesson?: (lessonId: string) => void;
  onOpenLab?: (labId: string) => void;
}) {
  const {
    activeBlueprint,
    versions,
    saveVersion,
    restoreVersion,
    loadBlueprintCopy,
    updateBlueprintMeta,
    setView,
    selectNode,
  } = useWorkbench();
  const [panel, setPanel] = useState<Panel>('Request flow');
  const [requestId, setRequestId] = useState('req-1');
  const [authenticated, setAuthenticated] = useState(true);
  const [write, setWrite] = useState(false);
  const [step, setStep] = useState(99);
  const [rps, setRps] = useState(200);
  const [processingMs, setProcessingMs] = useState(20);
  const [workers, setWorkers] = useState(4);
  const [cacheCapacity, setCacheCapacity] = useState(8);
  const [ttl, setTtl] = useState(5);
  const [dbReplicas, setDbReplicas] = useState(2);
  const [lagMs, setLagMs] = useState(80);
  const [consumers, setConsumers] = useState(4);
  const [partitions, setPartitions] = useState(3);
  const [producer, setProducer] = useState(40);
  const [nodesN, setNodesN] = useState(3);
  const [readQ, setReadQ] = useState(2);
  const [writeQ, setWriteQ] = useState(2);
  const [partition, setPartition] = useState(false);
  const [scenario, setScenario] = useState<FailureScenario>('database_unavailable');
  const [retries, setRetries] = useState(2);
  const [comparisonId, setComparisonId] = useState(ARCHITECTURE_COMPARISONS[0].id);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [tagText, setTagText] = useState((activeBlueprint.tags ?? []).join(', '));

  const trace = useMemo(
    () => simulateRequest(activeBlueprint, { requestId, authenticated, write }),
    [activeBlueprint, requestId, authenticated, write],
  );
  const visibleHops = trace.hops.slice(0, Math.min(step, trace.hops.length));
  const capacity = useMemo(
    () => simulateCapacity(activeBlueprint, { rps, processingMs, workers }),
    [activeBlueprint, rps, processingMs, workers],
  );
  const cache = useMemo(
    () =>
      simulateCache({
        capacity: cacheCapacity,
        ttlSec: ttl,
        eviction: 'lru',
        pattern: 'cache_aside',
        requests: deterministicWorkload(24, 10),
        stampede: true,
        hotKey: 'k0',
      }),
    [cacheCapacity, ttl],
  );
  const database = useMemo(
    () =>
      simulateDatabase({
        writes: 400,
        reads: 1600,
        replicas: dbReplicas,
        replicationLagMs: lagMs,
        readFromReplica: dbReplicas > 0,
        indexed: true,
        connectionLimit: 200,
        shards: 1,
        isolation: 'read_committed',
      }),
    [dbReplicas, lagMs],
  );
  const queue = useMemo(
    () =>
      simulateQueue({
        producerPerSec: producer,
        consumers,
        processPerSec: 12,
        partitions,
        retries: 3,
        queueCapacity: 500,
        ticks: 12,
        crashConsumerAt: 6,
        duplicateAckFailure: true,
      }),
    [producer, consumers, partitions],
  );
  const distributed = useMemo(
    () =>
      simulateDistributed({
        nodes: nodesN,
        readQuorum: readQ,
        writeQuorum: writeQ,
        partition,
        consistency: 'strong',
        clockSkewMs: 40,
      }),
    [nodesN, readQ, writeQ, partition],
  );
  const failure = useMemo(() => runFailureLab(activeBlueprint, scenario), [activeBlueprint, scenario]);
  const resilience = useMemo(
    () =>
      compareResilience({
        timeoutMs: 200,
        retries,
        backoff: true,
        jitter: true,
        circuitBreaker: true,
        bulkhead: true,
        dependencyHealthy: false,
      }),
    [retries],
  );
  const review = useMemo(() => validateArchitecture(activeBlueprint), [activeBlueprint]);
  const comparison = ARCHITECTURE_COMPARISONS.find((item) => item.id === comparisonId) ?? ARCHITECTURE_COMPARISONS[0];
  const sequential = sequentialLatency(trace.hops.map((hop) => hop.latency));
  const parallelExample = criticalPathLatency(trace.hops.slice(0, 2).map((hop) => hop.latency));

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-4 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            Architecture simulation
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Deterministic educational models for the active design. These traces are not production measurements and do not run real infrastructure.
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Saved designs stay in this browser under dfs-workbench-v1. There is no account sync.
          </p>
        </header>

        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Simulation panels">
          {PANELS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={panel === item}
              onClick={() => setPanel(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] cursor-pointer ${
                panel === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {panel === 'Request flow' ? (
          <section className="flex flex-col gap-3" aria-label="Request flow simulator">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Request id" htmlFor="sim-req">
                <Input id="sim-req" value={requestId} onChange={(e) => setRequestId(e.target.value || 'req-1')} />
              </Field>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input type="checkbox" checked={authenticated} onChange={(e) => setAuthenticated(e.target.checked)} />
                Authenticated request
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input type="checkbox" checked={write} onChange={(e) => setWrite(e.target.checked)} />
                Write request
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => setStep(1)}>
                First hop
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setStep((value) => Math.min(trace.hops.length, value + 1))}>
                Next hop
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setStep(99)}>
                Show all hops
              </Button>
            </div>
            <p className="text-sm text-[var(--text-primary)]">
              {trace.ok ? `Completed in ${trace.totalMs} ms` : trace.error ?? 'Request failed'}
            </p>
            <ol className="flex flex-col gap-2">
              {visibleHops.map((hop) => (
                <li key={`${hop.nodeId}-${hop.index}`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={hop.outcome === 'ok' || hop.outcome === 'cache_hit' ? 'ok' : 'warn'}>{hop.outcome}</Badge>
                    <button
                      type="button"
                      className="text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                      onClick={() => {
                        selectNode(hop.nodeId);
                        setView('topology');
                      }}
                    >
                      {hop.index}. {hop.label}
                    </button>
                    <span className="font-mono-tabular text-xs text-[var(--text-muted)]">{hop.cumulativeMs} ms</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{hop.why}</p>
                </li>
              ))}
            </ol>
            <ul className="text-xs text-[var(--text-muted)]">
              {trace.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {panel === 'Latency' ? (
          <section className="flex flex-col gap-3" aria-label="Latency model">
            <p className="text-sm text-[var(--text-secondary)]">
              End-to-end latency follows the simulated path. Sequential hops add. A parallel pair waits for the slower hop.
            </p>
            <p className="font-mono-tabular text-sm">Sequential path: {sequential.totalMs} ms</p>
            <p className="font-mono-tabular text-sm">First two hops as a parallel critical path: {parallelExample.totalMs} ms</p>
            <div className="grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
              <div>Network {sequential.networkMs} ms</div>
              <div>Connection {sequential.connectionMs} ms</div>
              <div>Serialization {sequential.serializationMs} ms</div>
              <div>Processing {sequential.processingMs} ms</div>
              <div>Cache {sequential.cacheMs} ms</div>
              <div>Database {sequential.databaseMs} ms</div>
              <div>Queue wait {sequential.queueWaitMs} ms</div>
              <div>Retry delay {sequential.retryDelayMs} ms</div>
            </div>
            <p className="text-xs text-[var(--text-muted)]">Simulated latency values are assumptions, not real production measurements.</p>
          </section>
        ) : null}

        {panel === 'Capacity' ? (
          <section className="flex flex-col gap-3" aria-label="Traffic and capacity simulator">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Requests per second" htmlFor="cap-rps">
                <Input id="cap-rps" type="number" value={rps} onChange={(e) => setRps(Number(e.target.value) || 0)} />
              </Field>
              <Field label="Average processing ms" htmlFor="cap-ms">
                <Input id="cap-ms" type="number" value={processingMs} onChange={(e) => setProcessingMs(Number(e.target.value) || 1)} />
              </Field>
              <Field label="Worker count" htmlFor="cap-workers">
                <Input id="cap-workers" type="number" value={workers} onChange={(e) => setWorkers(Number(e.target.value) || 1)} />
              </Field>
            </div>
            <p className="text-sm">{capacity.littleLaw}</p>
            <p className="text-sm">Concurrency {capacity.concurrency}. Throughput {capacity.throughputRps} rps. Queue growth {capacity.queueGrowthPerSec}/s.</p>
            <p className="text-sm">Bandwidth {capacity.bandwidthMbps} Mbps. Storage growth {capacity.storageGrowthGbPerDay} GB/day.</p>
            <p className="text-sm">Bottleneck: {capacity.bottleneck}</p>
            {capacity.assumptions.map((item) => (
              <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>
            ))}
          </section>
        ) : null}

        {panel === 'Cache' ? (
          <section className="flex flex-col gap-3" aria-label="Caching simulator">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="Cache capacity" htmlFor="cache-cap">
                <Input id="cache-cap" type="number" value={cacheCapacity} onChange={(e) => setCacheCapacity(Number(e.target.value) || 1)} />
              </Field>
              <Field label="TTL seconds" htmlFor="cache-ttl">
                <Input id="cache-ttl" type="number" value={ttl} onChange={(e) => setTtl(Number(e.target.value) || 1)} />
              </Field>
            </div>
            <p className="text-sm">Hits {cache.hits}. Misses {cache.misses}. Database reads {cache.dbReads}. Evictions {cache.evictions}.</p>
            <p className="text-sm">Average latency {cache.avgLatencyMs} ms. Stampede extra loads {cache.stampedeLoads}.</p>
            <p className="text-sm text-[var(--text-secondary)]">{cache.consistency}</p>
            <p className="text-xs text-[var(--text-muted)]">Related lab: caching. Workload is deterministic and replayable.</p>
            {onOpenLab ? (
              <Button variant="secondary" size="sm" onClick={() => onOpenLab('caching')}>
                Open caching lab
              </Button>
            ) : null}
          </section>
        ) : null}

        {panel === 'Database' ? (
          <section className="flex flex-col gap-3" aria-label="Database architecture simulator">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="Read replicas" htmlFor="db-rep">
                <Input id="db-rep" type="number" value={dbReplicas} onChange={(e) => setDbReplicas(Number(e.target.value) || 0)} />
              </Field>
              <Field label="Replication lag ms" htmlFor="db-lag">
                <Input id="db-lag" type="number" value={lagMs} onChange={(e) => setLagMs(Number(e.target.value) || 0)} />
              </Field>
            </div>
            <p className="text-sm">Write capacity {database.writeCapacity}. Read capacity {database.readCapacity}.</p>
            <p className="text-sm">Primary reads {database.primaryReads}. Replica reads {database.replicaReads}. Stale replica reads {database.staleReads}.</p>
            {database.notes.map((item) => (
              <p key={item} className="text-xs text-[var(--text-secondary)]">{item}</p>
            ))}
            {database.assumptions.map((item) => (
              <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>
            ))}
          </section>
        ) : null}

        {panel === 'Queue' ? (
          <section className="flex flex-col gap-3" aria-label="Message queue simulator">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Producer per second" htmlFor="q-prod">
                <Input id="q-prod" type="number" value={producer} onChange={(e) => setProducer(Number(e.target.value) || 0)} />
              </Field>
              <Field label="Consumers" htmlFor="q-con">
                <Input id="q-con" type="number" value={consumers} onChange={(e) => setConsumers(Number(e.target.value) || 1)} />
              </Field>
              <Field label="Partitions" htmlFor="q-part">
                <Input id="q-part" type="number" value={partitions} onChange={(e) => setPartitions(Number(e.target.value) || 1)} />
              </Field>
            </div>
            <p className="text-sm">Useful consumers {queue.usefulConsumers}. Processed {queue.processed}. Lag {queue.lag}. Duplicates {queue.duplicates}.</p>
            <p className="text-xs font-mono-tabular text-[var(--text-muted)]">Depths: {queue.depths.join(', ')}</p>
            {queue.notes.map((item) => (
              <p key={item} className="text-xs text-[var(--text-secondary)]">{item}</p>
            ))}
          </section>
        ) : null}

        {panel === 'Distributed' ? (
          <section className="flex flex-col gap-3" aria-label="Distributed systems simulator">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Nodes" htmlFor="ds-n">
                <Input id="ds-n" type="number" value={nodesN} onChange={(e) => setNodesN(Number(e.target.value) || 1)} />
              </Field>
              <Field label="Read quorum" htmlFor="ds-r">
                <Input id="ds-r" type="number" value={readQ} onChange={(e) => setReadQ(Number(e.target.value) || 1)} />
              </Field>
              <Field label="Write quorum" htmlFor="ds-w">
                <Input id="ds-w" type="number" value={writeQ} onChange={(e) => setWriteQ(Number(e.target.value) || 1)} />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={partition} onChange={(e) => setPartition(e.target.checked)} />
              Introduce a network partition
            </label>
            <p className="text-sm">{distributed.quorum.summary}</p>
            <p className="text-sm">Write accepted: {distributed.writeAccepted ? 'yes' : 'no'}. Latest read: {distributed.readSeesLatest ? 'yes' : 'no'}.</p>
            <p className="text-sm">{distributed.election}</p>
            {distributed.omitted.map((item) => (
              <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>
            ))}
          </section>
        ) : null}

        {panel === 'Failure' ? (
          <section className="flex flex-col gap-3" aria-label="Failure injection lab">
            <Field label="Scenario" htmlFor="fail-scenario">
              <select
                id="fail-scenario"
                value={scenario}
                onChange={(e) => setScenario(e.target.value as FailureScenario)}
                className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm"
              >
                <option value="database_unavailable">Database unavailable</option>
                <option value="cache_unavailable">Cache unavailable</option>
                <option value="slow_service">Slow service</option>
                <option value="network_timeout">Network timeout</option>
                <option value="queue_backlog">Queue backlog</option>
                <option value="consumer_crash">Consumer crash</option>
                <option value="instance_termination">Instance termination</option>
                <option value="auth_failure">Authentication service failure</option>
                <option value="dependency_failure">Dependency failure</option>
              </select>
            </Field>
            <p className="text-sm">{failure.userVisible}</p>
            <p className="text-sm text-[var(--text-secondary)]">{failure.componentVsSystem}</p>
            <p className="text-xs text-[var(--text-muted)]">Baseline {failure.baseline.totalMs} ms. Failed path {failure.failed.totalMs} ms. Recovered {failure.recovered.totalMs} ms.</p>
            {failure.assumptions.map((item) => (
              <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>
            ))}
          </section>
        ) : null}

        {panel === 'Resilience' ? (
          <section className="flex flex-col gap-3" aria-label="Resilience comparison">
            <Field label="Retry limit" htmlFor="res-retry">
              <Input id="res-retry" type="number" value={retries} onChange={(e) => setRetries(Number(e.target.value) || 0)} />
            </Field>
            <p className="text-sm">Attempts {resilience.attempts}. Added load factor {resilience.addedLoad}. Latency {resilience.latencyMs} ms.</p>
            {resilience.notes.map((item) => (
              <p key={item} className="text-xs text-[var(--text-secondary)]">{item}</p>
            ))}
          </section>
        ) : null}

        {panel === 'Security' || panel === 'Validation' ? (
          <section className="flex flex-col gap-3" aria-label="Architecture validation">
            <p className="text-xs text-[var(--text-muted)]">{review.disclaimer}</p>
            {panel === 'Security' ? (
              <p className="text-xs text-[var(--text-secondary)]">
                This educational review lists diagram-level assets, trust boundaries, and missing controls. Remaining operational risk stays after the listed findings are fixed. It is not a professional security audit.
              </p>
            ) : null}
            {review.findings.length === 0 ? <p className="text-sm">No educational findings for the current design.</p> : null}
            {review.findings.map((finding) => (
              <article key={finding.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <div className="flex items-center gap-2">
                  <Badge tone={finding.severity === 'danger' ? 'danger' : finding.severity === 'warn' ? 'warn' : 'neutral'}>
                    {finding.severity}
                  </Badge>
                  <h2 className="text-sm font-medium">{finding.title}</h2>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{finding.explanation}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{finding.whyItMatters}</p>
                <p className="mt-1 text-xs">{finding.suggestion}</p>
                {onOpenLesson ? (
                  <Button variant="ghost" size="sm" className="mt-2" onClick={() => onOpenLesson(finding.lessonId)}>
                    Related lesson {finding.lessonId}
                  </Button>
                ) : null}
              </article>
            ))}
          </section>
        ) : null}

        {panel === 'Compare' ? (
          <section className="flex flex-col gap-3" aria-label="Architecture comparison">
            <Field label="Comparison" htmlFor="cmp">
              <select
                id="cmp"
                value={comparisonId}
                onChange={(e) => setComparisonId(e.target.value)}
                className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm"
              >
                {ARCHITECTURE_COMPARISONS.map((item) => (
                  <option key={item.id} value={item.id}>{item.title}</option>
                ))}
              </select>
            </Field>
            <p className="text-sm text-[var(--text-secondary)]">{comparison.summary}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr>
                    <th className="p-2">Dimension</th>
                    <th className="p-2">{comparison.leftName}</th>
                    <th className="p-2">{comparison.rightName}</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.dimensions.map((row) => (
                    <tr key={row.id} className="border-t border-[var(--border-subtle)]">
                      <td className="p-2 font-medium">{row.label}</td>
                      <td className="p-2">{row.left}</td>
                      <td className="p-2">{row.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-[var(--text-muted)]">{comparison.caution}</p>
          </section>
        ) : null}

        {panel === 'Challenges' ? (
          <section className="flex flex-col gap-4" aria-label="Architecture challenges">
            {ARCHITECTURE_CHALLENGES.map((challenge) => {
              const chosen = answers[challenge.id];
              const result = chosen ? scoreChallenge(challenge, chosen) : null;
              return (
                <article key={challenge.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                  <h2 className="text-sm font-semibold">{challenge.title}</h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{challenge.prompt}</p>
                  <div className="mt-2 flex flex-col gap-1">
                    {challenge.options.map((option) => (
                      <label key={option.id} className="flex items-center gap-2 text-xs">
                        <input
                          type="radio"
                          name={challenge.id}
                          checked={chosen === option.id}
                          onChange={() => setAnswers((current) => ({ ...current, [challenge.id]: option.id }))}
                        />
                        {option.label}
                      </label>
                    ))}
                  </div>
                  {result ? (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      {result.correct ? 'Reasoning holds. ' : 'That is not the best explanation. '}
                      {result.explanation}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </section>
        ) : null}

        {panel === 'Library' ? (
          <section className="flex flex-col gap-4" aria-label="Component library">
            {LIBRARY_CATEGORIES.map((category) => (
              <div key={category}>
                <h2 className="text-sm font-semibold">{category}</h2>
                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                  {COMPONENT_LIBRARY.filter((item) => item.category === category).map((item) => (
                    <article key={item.type} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                      <h3 className="text-sm font-medium">{item.name}</h3>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.description}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{item.performance}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{item.failureBehavior}</p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{item.security}</p>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ) : null}

        {panel === 'Saved' ? (
          <section className="flex flex-col gap-3" aria-label="Saved architecture designs">
            <p className="text-xs text-[var(--text-muted)]">
              Designs, tags, and versions are stored only in this browser. They are not synced to an account.
            </p>
            <Field label="Tags" htmlFor="bp-tags">
              <Input
                id="bp-tags"
                value={tagText}
                onChange={(e) => setTagText(e.target.value)}
                onBlur={() =>
                  updateBlueprintMeta({
                    tags: tagText.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 12),
                  })
                }
              />
            </Field>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={Boolean(activeBlueprint.draft)}
                onChange={(e) => updateBlueprintMeta({ draft: e.target.checked })}
              />
              Mark as draft
            </label>
            <Button variant="secondary" size="sm" onClick={() => saveVersion()}>
              Save version
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const result = saveWorkspaceNote({
                  title: `Architecture note: ${activeBlueprint.name}`,
                  content: activeBlueprint.summary || 'Local architecture design notes.',
                  topic: 'Architecture workbench',
                  sourceKind: 'concept',
                  sourceId: activeBlueprint.id,
                });
                toast[result.ok ? 'success' : 'error'](result.ok ? 'Saved a knowledge workspace note' : result.error);
              }}
            >
              Save knowledge note
            </Button>
            <ul className="flex flex-col gap-2">
              {versions.map((version) => (
                <li key={version.id} className="flex items-center justify-between gap-2 text-xs">
                  <span>{version.label}</span>
                  <Button variant="ghost" size="sm" onClick={() => restoreVersion(version.id)}>
                    Restore
                  </Button>
                </li>
              ))}
            </ul>
            <h2 className="text-sm font-semibold">Studio and case references</h2>
            {[...STUDIO_REFERENCE_ARCHITECTURES, ...CASE_REFERENCE_ARCHITECTURES].map((ref) => (
              <article key={ref.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <h3 className="text-sm font-medium">{ref.title}</h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{ref.note}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Verified: {ref.verifiedFacts.join(' ')}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Assumptions: {ref.educationalAssumptions.join(' ')}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    const blueprint = blueprintForReference(ref);
                    if (blueprint) loadBlueprintCopy(blueprint);
                  }}
                >
                  Open reference design
                </Button>
              </article>
            ))}
          </section>
        ) : null}

        {panel === 'Export' ? (
          <section className="flex flex-col gap-3" aria-label="Export architecture">
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => { download(exportBlueprintJson(activeBlueprint), 'architecture.json', 'application/json'); toast.success('Exported JSON'); }}>
                Export JSON
              </Button>
              <Button variant="secondary" size="sm" onClick={() => { download(exportMermaid(activeBlueprint), 'architecture.mmd', 'text/plain'); toast.success('Exported Mermaid'); }}>
                Export Mermaid
              </Button>
              <Button variant="secondary" size="sm" onClick={() => { download(exportSvg(activeBlueprint), 'architecture.svg', 'image/svg+xml'); toast.success('Exported SVG'); }}>
                Export SVG
              </Button>
              <Button variant="secondary" size="sm" onClick={() => { download(exportMarkdown(activeBlueprint), 'architecture.md', 'text/markdown'); toast.success('Exported Markdown'); }}>
                Export Markdown
              </Button>
            </div>
            {EXPORT_LIMITS.map((item) => (
              <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
}
