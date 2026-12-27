import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { SidebarNav, type SidebarNavGroup } from '@/components/ui/sidebar-nav';
import { PRESET_BLUEPRINTS } from '@/domain/presets';
import { saveWorkspaceNote } from '@/domain/knowledge/actions';
import { simulateCapacity } from '@/domain/workbench/capacity-lab';
import { simulateQueue } from '@/domain/workbench/queue-sim';
import { runFailureLab } from '@/domain/workbench/failure-resilience';
import {
  ALERT_NOTES,
  ALERT_SCENARIOS,
  CAPACITY_NOTES,
  COMMUNICATION_PROMPTS,
  DEPLOY_NOTES,
  INTERVIEW_PROMPTS,
  INCIDENT_LIFECYCLE,
  INCIDENT_ROLES,
  INCIDENT_SCENARIOS,
  LOG_NOTES,
  METRIC_NOTES,
  ONCALL_ALERTS,
  ONCALL_NOTES,
  OTEL_EXAMPLE,
  OTEL_NOTES,
  OTEL_PIPELINE,
  OPS_SERVICES,
  POSTMORTEM_NOTES,
  QUERY_EXERCISES,
  RELIABILITY_NOTES,
  RUNBOOK_NOTES,
  RUNBOOK_TEMPLATES,
  SECURITY_NOTES,
  SRE_FUNDAMENTALS,
  SRE_PATHS,
  SYNTHETIC_LABEL,
  TOIL_NOTES,
  TRACE_NOTES,
  buildTrace,
  calculateReliabilityTimes,
  calculateSloWindow,
  compareDeployments,
  dashboardSnapshot,
  estimateRequiredWorkers,
  evaluateAlertRule,
  evaluateEducationalQuery,
  evaluateMultiWindowBurn,
  exclusiveSpanMs,
  filterLogs,
  incidentById,
  investigationComplete,
  loadSreOpsProgress,
  loadTrace,
  mapNodeKindToOpsService,
  masteryFromEvidence,
  metricValue,
  queryMetrics,
  saveSreOpsProgress,
  scoreCommunication,
  scoreIncidentAction,
  scoreIncidentFinding,
  scoreOnCallOrder,
  scoreToilProposal,
  serviceHealth,
  validateRunbook,
  type MetricName,
  type OpsScenarioId,
} from '@/domain/sre-ops';
import { calculateAvailabilityBudget, combineSerialAvailability, validatePostmortem } from '@/domain/sre-sim-engines';
import { useWorkbench } from '@/state/workbench-store';

type Section =
  | 'Learn'
  | 'Dashboard'
  | 'Metrics'
  | 'Logs'
  | 'Traces'
  | 'SLO'
  | 'Alerts'
  | 'Incidents'
  | 'Communication'
  | 'Runbooks'
  | 'Postmortems'
  | 'On-call'
  | 'Capacity'
  | 'Deployments'
  | 'Toil'
  | 'Queries'
  | 'Health map'
  | 'Security'
  | 'Paths'
  | 'Interview';

const SRE_NAV_GROUPS: SidebarNavGroup<Section>[] = [
  {
    heading: 'Overview',
    items: [
      { id: 'Learn', label: 'Learn' },
      { id: 'Dashboard', label: 'Dashboard' },
      { id: 'Paths', label: 'Paths' },
      { id: 'Interview', label: 'Interview' },
    ],
  },
  {
    heading: 'Observability',
    items: [
      { id: 'Metrics', label: 'Metrics' },
      { id: 'Logs', label: 'Logs' },
      { id: 'Traces', label: 'Traces' },
      { id: 'Queries', label: 'Queries' },
      { id: 'Health map', label: 'Health map' },
    ],
  },
  {
    heading: 'Reliability & Response',
    items: [
      { id: 'SLO', label: 'SLO' },
      { id: 'Alerts', label: 'Alerts' },
      { id: 'Incidents', label: 'Incidents' },
      { id: 'Communication', label: 'Communication' },
      { id: 'Runbooks', label: 'Runbooks' },
      { id: 'Postmortems', label: 'Postmortems' },
      { id: 'On-call', label: 'On-call' },
    ],
  },
  {
    heading: 'Scale & Operations',
    items: [
      { id: 'Capacity', label: 'Capacity' },
      { id: 'Deployments', label: 'Deployments' },
      { id: 'Toil', label: 'Toil' },
      { id: 'Security', label: 'Security' },
    ],
  },
];

const METRICS: MetricName[] = [
  'request_rate',
  'error_rate',
  'cpu',
  'memory',
  'db_connections',
  'queue_depth',
  'latency_p95',
  'cache_hit',
  'disk',
  'network_mbps',
];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

export function SreOpsView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenPlayground,
  onOpenInterviews,
}: {
  onOpenLesson?: (lessonId: string) => void;
  onOpenLab?: () => void;
  onOpenCase?: (caseId: string) => void;
  onOpenPlayground?: () => void;
  onOpenInterviews?: () => void;
}) {
  const { activeBlueprint } = useWorkbench();
  const [section, setSection] = useState<Section>('Learn');
  const [scenario, setScenario] = useState<OpsScenarioId>('latency');
  const [service, setService] = useState('gateway');
  const [metric, setMetric] = useState<MetricName>('latency_p95');
  const [fromMinute, setFromMinute] = useState(0);
  const [toMinute, setToMinute] = useState(55);
  const [aggregation, setAggregation] = useState<'avg' | 'max' | 'p95' | 'sum'>('avg');
  const [compareBaseline, setCompareBaseline] = useState(false);
  const [logQuery, setLogQuery] = useState('');
  const [logLevel, setLogLevel] = useState<'all' | 'error' | 'warn' | 'info'>('all');
  const [logService, setLogService] = useState('all');
  const [traceIdFilter, setTraceIdFilter] = useState('');
  const [selectedSpanId, setSelectedSpanId] = useState('span-inventory');
  const [sloPct, setSloPct] = useState(99.9);
  const [slaPct, setSlaPct] = useState(99.5);
  const [windowDays, setWindowDays] = useState(30);
  const [sliKind, setSliKind] = useState('availability');
  const [eligible, setEligible] = useState(100000);
  const [bad, setBad] = useState(80);
  const [alertId, setAlertId] = useState(ALERT_SCENARIOS[0].id);
  const [alertThreshold, setAlertThreshold] = useState(ALERT_SCENARIOS[0].threshold);
  const [incidentId, setIncidentId] = useState<OpsScenarioId>('latency');
  const [findings, setFindings] = useState<Record<string, string>>({});
  const [actionId, setActionId] = useState<string | null>(null);
  const [commKind, setCommKind] = useState<(typeof COMMUNICATION_PROMPTS)[number]['id']>('initial');
  const [updateText, setUpdateText] = useState('');
  const [runbook, setRunbook] = useState({
    purpose: '',
    symptoms: '',
    impact: '',
    preconditions: '',
    diagnostics: '',
    mitigation: '',
    verification: '',
    escalation: '',
    rollback: '',
  });
  const [postmortem, setPostmortem] = useState({
    summary: '',
    impact: '',
    detection: '',
    timeline: '',
    causes: '',
    contributing: '',
    wentWell: '',
    wentPoorly: '',
    lucky: '',
    actions: '',
    blames: false,
  });
  const [oncallOrder, setOncallOrder] = useState<string[]>([]);
  const [query, setQuery] = useState(QUERY_EXERCISES[0].query);
  const [toilText, setToilText] = useState('');
  const [detectMin, setDetectMin] = useState(4);
  const [ackMin, setAckMin] = useState(7);
  const [recoverMin, setRecoverMin] = useState(28);
  const [capacityRps, setCapacityRps] = useState(400);
  const [capacityMs, setCapacityMs] = useState(25);
  const [selectedHealth, setSelectedHealth] = useState('orders');
  const [progress, setProgress] = useState(() => loadSreOpsProgress());

  const persist = (next: typeof progress) => {
    setProgress(next);
    saveSreOpsProgress(next);
  };

  const metrics = useMemo(
    () => queryMetrics({ scenario, service, metric, fromMinute, toMinute, aggregation }),
    [scenario, service, metric, fromMinute, toMinute, aggregation],
  );
  const baselineMetrics = useMemo(
    () => queryMetrics({ scenario: 'baseline', service, metric, fromMinute, toMinute, aggregation }),
    [service, metric, fromMinute, toMinute, aggregation],
  );
  const logs = useMemo(
    () =>
      filterLogs({
        scenario,
        query: logQuery,
        service: logService === 'all' ? undefined : logService,
        level: logLevel,
        fromMinute,
        toMinute,
        traceId: traceIdFilter || undefined,
      }),
    [scenario, logQuery, logService, logLevel, fromMinute, toMinute, traceIdFilter],
  );
  const spans = useMemo(() => buildTrace(scenario, 35), [scenario]);
  const trace = useMemo(() => loadTrace(scenario, 35), [scenario]);
  const selectedSpan = spans.find((span) => span.spanId === selectedSpanId) ?? spans[0];
  const health = useMemo(() => serviceHealth(scenario), [scenario]);
  const snapshot = useMemo(() => dashboardSnapshot(scenario, fromMinute >= 30 ? fromMinute : 30), [scenario, fromMinute]);
  const slo = calculateSloWindow({ sloPct, windowDays, eligible, bad, slaPct, sliKind });
  const reliability = calculateReliabilityTimes({
    detectMinutes: detectMin,
    acknowledgeMinutes: ackMin,
    recoverMinutes: recoverMin,
    failures: 3,
    windowHours: 72,
  });
  const downtime7 = calculateAvailabilityBudget(sloPct, 7);
  const serial = combineSerialAvailability([99.9, 99.9, 99.9]);
  const burn = evaluateMultiWindowBurn({
    sloPct,
    errRate1h: scenario === 'baseline' ? 0.0002 : 0.02,
    errRate5m: scenario === 'baseline' ? 0.0002 : 0.02,
    errRate6h: 0.001,
    errRate30m: 0.001,
    errRate3d: 0.0004,
    errRate6hSlow: 0.0004,
  });
  const alertRule = ALERT_SCENARIOS.find((item) => item.id === alertId) ?? ALERT_SCENARIOS[0];
  const alert = evaluateAlertRule({ ...alertRule, threshold: alertThreshold }, scenario);
  const incident = incidentById(incidentId) ?? INCIDENT_SCENARIOS[0];
  const investigated = investigationComplete(findings, incident);
  const actionScore = actionId ? scoreIncidentAction(incident.id, actionId) : null;
  const queryResult = evaluateEducationalQuery(query, scenario);
  const preset = PRESET_BLUEPRINTS.find((item) => item.id === 'saas-api') ?? PRESET_BLUEPRINTS[0];
  const topology = activeBlueprint.nodes.length ? activeBlueprint : preset;
  const capacity = simulateCapacity(topology, { rps: capacityRps, processingMs: capacityMs, workers: 4 });
  const queue = simulateQueue({ producerPerSec: 40, consumers: 3, processPerSec: 12, partitions: 3, retries: 3, queueCapacity: 200, ticks: 8 });
  const workers = estimateRequiredWorkers(capacityRps, capacityMs, 30);
  const failure = runFailureLab(topology, scenario === 'dependency' ? 'auth_failure' : scenario === 'queue' ? 'queue_backlog' : 'slow_service');
  const before = queryMetrics({ scenario: 'deploy', service: 'orders', metric: 'error_rate', fromMinute: 0, toMinute: 25, aggregation: 'avg' });
  const after = queryMetrics({ scenario: 'deploy', service: 'orders', metric: 'error_rate', fromMinute: 30, toMinute: 55, aggregation: 'avg' });
  const beforeP95 = queryMetrics({ scenario: 'deploy', service: 'orders', metric: 'latency_p95', fromMinute: 0, toMinute: 25, aggregation: 'avg' });
  const afterP95 = queryMetrics({ scenario: 'deploy', service: 'orders', metric: 'latency_p95', fromMinute: 30, toMinute: 55, aggregation: 'avg' });
  const deploy = compareDeployments(before.aggregated, after.aggregated, beforeP95.aggregated, afterP95.aggregated);
  const mastery = masteryFromEvidence({
    completedIncidentIds: progress.completedIncidentIds,
    completedQueryIds: progress.completedQueryIds,
    communicationPassed: progress.communicationPassed,
    runbookCount: progress.runbooks.length,
    postmortemCount: progress.postmortems.length,
  });
  const maxMetric = Math.max(...metrics.rows.map((row) => metricValue(row, metric)), 1);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-4 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">SRE operations</h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Investigate synthetic service telemetry, practice reliability decisions, and connect those decisions to existing lessons, labs, cases, and the architecture workbench.
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">{SYNTHETIC_LABEL} Saved SRE work stays in this browser under dfs-sre-ops-v1. There is no account sync.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Field label="Scenario" htmlFor="sre-scenario">
              <select id="sre-scenario" value={scenario} onChange={(event) => setScenario(event.target.value as OpsScenarioId)} className={selectClass}>
                <option value="baseline">Baseline</option>
                <option value="latency">Latency</option>
                <option value="db-pool">Database pool</option>
                <option value="queue">Queue backlog</option>
                <option value="deploy">Deployment</option>
                <option value="dependency">Dependency outage</option>
              </select>
            </Field>
            {onOpenLesson ? <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-110')}>Open LES-110</Button> : null}
            {onOpenLesson ? <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-111')}>Open LES-111</Button> : null}
            {onOpenLab ? <Button size="sm" variant="secondary" onClick={onOpenLab}>Open SRE labs</Button> : null}
            {onOpenPlayground ? <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open workbench</Button> : null}
          </div>
        </header>

        <div className="container-workspace flex flex-col lg:flex-row lg:items-start gap-6">
          <SidebarNav
            title="SRE sections"
            groups={SRE_NAV_GROUPS}
            value={section}
            onChange={setSection}
          />
          <div className="min-w-0 flex-1 flex flex-col gap-4">

        {section === 'Learn' ? (
          <section className="flex flex-col gap-3" aria-label="SRE fundamentals">
            {SRE_FUNDAMENTALS.map((item) => (
              <article key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <h2 className="text-sm font-semibold">{item.title}</h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.body}</p>
              </article>
            ))}
            <h2 className="text-sm font-semibold">Reliability calculations</h2>
            {RELIABILITY_NOTES.map((item) => (
              <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>
            ))}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Detect minute" htmlFor="mttd"><Input id="mttd" type="number" value={detectMin} onChange={(event) => setDetectMin(Number(event.target.value) || 0)} /></Field>
              <Field label="Acknowledge minute" htmlFor="mtta"><Input id="mtta" type="number" value={ackMin} onChange={(event) => setAckMin(Number(event.target.value) || 0)} /></Field>
              <Field label="Recover minute" htmlFor="mttr"><Input id="mttr" type="number" value={recoverMin} onChange={(event) => setRecoverMin(Number(event.target.value) || 0)} /></Field>
            </div>
            <p className="text-sm">MTTD {reliability.mttdMinutes} min. MTTA {reliability.mttaMinutes} min. MTTR {reliability.mttrMinutes} min. MTBF {reliability.mtbfHours} h over a 72 hour teaching window with 3 failures.</p>
            <p className="text-sm">99.9 percent over 7 days allows {downtime7.allowedMinutes} minutes. Three serial 99.9 percent dependencies combine to {serial} percent.</p>
            {reliability.assumptions.map((item) => <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>)}
            <h2 className="text-sm font-semibold">OpenTelemetry pipeline</h2>
            <ol className="list-decimal pl-5 text-sm text-[var(--text-secondary)]">
              {OTEL_PIPELINE.map((item) => <li key={item}>{item}</li>)}
            </ol>
            {OTEL_NOTES.map((item) => <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>)}
            <pre className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-[11px]">{OTEL_EXAMPLE}</pre>
            <h2 className="text-sm font-semibold">Incident lifecycle and roles</h2>
            <p className="text-sm text-[var(--text-secondary)]">{INCIDENT_LIFECYCLE.join(' -> ')}</p>
            {INCIDENT_ROLES.map((role) => (
              <p key={role.id} className="text-sm"><span className="font-medium">{role.title}.</span> {role.body}</p>
            ))}
          </section>
        ) : null}

        {section === 'Dashboard' ? (
          <section className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-label="Synthetic SRE dashboard">
            <article className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Overall health: {snapshot.overall}</h2>
                <Badge tone={snapshot.overall === 'healthy' ? 'ok' : snapshot.overall === 'degraded' ? 'warn' : 'danger'}>{snapshot.overall}</Badge>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{snapshot.label}</p>
              <p className="mt-2 text-sm">Throughput {snapshot.gateway.requestRate} rps. Error {snapshot.gateway.errorRate}%. p95 {snapshot.gateway.latencyP95} ms. CPU {snapshot.gateway.cpu}%. Memory {snapshot.gateway.memory}%.</p>
              <p className="text-sm">Database connections {snapshot.database.connections}. Queue depth {snapshot.queue.depth}. Cache hit {snapshot.cache.hit}%.</p>
              <p className="text-sm">Active incident: {snapshot.activeIncident ?? 'none in the baseline window'}.</p>
              <label className="mt-2 flex items-center gap-2 text-xs">
                <input type="checkbox" checked={compareBaseline} onChange={(event) => setCompareBaseline(event.target.checked)} />
                Compare with the baseline scenario
              </label>
              {compareBaseline ? (
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Baseline gateway error {dashboardSnapshot('baseline').gateway.errorRate}% and p95 {dashboardSnapshot('baseline').gateway.latencyP95} ms.
                </p>
              ) : null}
            </article>
            {health.map((item) => (
              <article key={item.service} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">{item.service}</h2>
                  <Badge tone={item.status === 'healthy' ? 'ok' : item.status === 'degraded' ? 'warn' : 'danger'}>{item.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">Error {item.error}% · p95 {item.latency} ms · CPU {item.cpu}%</p>
              </article>
            ))}
            <article className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 md:col-span-2">
              <h2 className="text-sm font-semibold">SLO and error budget</h2>
              <p className="mt-1 text-sm">SLI {slo.sli.sliPct}%. Remaining budget {slo.errorBudget.remainingPct}%. Burn rate {slo.burnRate}x. Multi-window result {burn.severity}.</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => setSection('Logs')}>Open logs</Button>
                <Button size="sm" variant="secondary" onClick={() => setSection('Traces')}>Open traces</Button>
                <Button size="sm" variant="secondary" onClick={() => setSection('Alerts')}>Investigate alerts</Button>
                <Button size="sm" variant="secondary" onClick={() => setSection('Incidents')}>Investigate incident</Button>
                <Button size="sm" variant="secondary" onClick={() => setSection('Runbooks')}>Open runbooks</Button>
              </div>
            </article>
          </section>
        ) : null}

        {section === 'Metrics' ? (
          <section className="flex flex-col gap-3" aria-label="Metrics explorer">
            {METRIC_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Service" htmlFor="metric-service">
                <select id="metric-service" value={service} onChange={(event) => setService(event.target.value)} className={selectClass}>
                  {OPS_SERVICES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </Field>
              <Field label="Metric" htmlFor="metric-name">
                <select id="metric-name" value={metric} onChange={(event) => setMetric(event.target.value as MetricName)} className={selectClass}>
                  {METRICS.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </Field>
              <Field label="Aggregation" htmlFor="metric-agg">
                <select id="metric-agg" value={aggregation} onChange={(event) => setAggregation(event.target.value as typeof aggregation)} className={selectClass}>
                  <option value="avg">avg</option>
                  <option value="max">max</option>
                  <option value="p95">p95 of samples</option>
                  <option value="sum">sum</option>
                </select>
              </Field>
              <Field label="From minute" htmlFor="metric-from"><Input id="metric-from" type="number" value={fromMinute} onChange={(event) => setFromMinute(Number(event.target.value) || 0)} /></Field>
              <Field label="To minute" htmlFor="metric-to"><Input id="metric-to" type="number" value={toMinute} onChange={(event) => setToMinute(Number(event.target.value) || 0)} /></Field>
            </div>
            <p className="text-sm">Aggregated {metrics.aggregated}. {metrics.note}</p>
            {compareBaseline ? <p className="text-sm">Baseline aggregated {baselineMetrics.aggregated}.</p> : null}
            <div className="flex h-24 items-end gap-1" aria-hidden="true">
              {metrics.rows.map((row) => (
                <div key={`${row.service}-${row.minute}`} className="flex-1 rounded-t bg-[var(--accent)]" style={{ height: `${Math.max(8, (metricValue(row, metric) / maxMetric) * 100)}%` }} />
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead><tr><th className="p-2">Minute</th><th className="p-2">Value</th><th className="p-2">Version</th></tr></thead>
                <tbody>
                  {metrics.rows.map((row) => (
                    <tr key={`${row.service}-${row.minute}`} className="border-t border-[var(--border-subtle)]">
                      <td className="p-2">{row.minute}</td>
                      <td className="p-2">{metricValue(row, metric)}</td>
                      <td className="p-2">{row.version}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {section === 'Logs' ? (
          <section className="flex flex-col gap-3" aria-label="Log explorer">
            {LOG_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="Search" htmlFor="log-query"><Input id="log-query" value={logQuery} onChange={(event) => setLogQuery(event.target.value)} /></Field>
              <Field label="Level" htmlFor="log-level">
                <select id="log-level" value={logLevel} onChange={(event) => setLogLevel(event.target.value as typeof logLevel)} className={selectClass}>
                  <option value="all">all</option>
                  <option value="error">error</option>
                  <option value="warn">warn</option>
                  <option value="info">info</option>
                </select>
              </Field>
              <Field label="Service" htmlFor="log-service">
                <select id="log-service" value={logService} onChange={(event) => setLogService(event.target.value)} className={selectClass}>
                  <option value="all">all</option>
                  {OPS_SERVICES.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </Field>
              <Field label="Trace ID" htmlFor="log-trace"><Input id="log-trace" value={traceIdFilter} onChange={(event) => setTraceIdFilter(event.target.value)} /></Field>
            </div>
            <p className="text-xs text-[var(--text-muted)]">Synthetic logs only. Secret values are not stored. One record shows a redacted authorization header.</p>
            {logs.length === 0 ? <p className="text-sm text-[var(--text-muted)]">No synthetic logs match these filters.</p> : null}
            <ul className="flex flex-col gap-2">
              {logs.slice(0, 40).map((log) => (
                <li key={log.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2 text-xs">
                  <span className="font-medium">{log.ts} · {log.service} · {log.level}</span>
                  <p>{log.message}</p>
                  <p className="text-[var(--text-muted)]">{log.requestId} · {log.traceId}{log.redacted ? ' · redacted' : ''}</p>
                  <Button size="sm" variant="ghost" onClick={() => { setTraceIdFilter(log.traceId); setSection('Traces'); }}>Follow trace</Button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {section === 'Traces' ? (
          <section className="flex flex-col gap-3" aria-label="Trace explorer">
            {TRACE_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <p className="text-sm">Trace {spans[0]?.traceId}. Total {trace.totalMs} ms. Slowest span: {trace.slowest.service} {trace.slowest.durationMs} ms.</p>
            <ol className="flex flex-col gap-2">
              {spans.map((span) => (
                <li key={span.spanId}>
                  <button
                    type="button"
                    onClick={() => setSelectedSpanId(span.spanId)}
                    className={`w-full rounded-[var(--radius-sm)] border p-2 text-left text-xs cursor-pointer ${selectedSpan.spanId === span.spanId ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)]'}`}
                  >
                    {span.service} · {span.name} · {span.durationMs} ms · self {exclusiveSpanMs(span, spans)} ms · parent {span.parentId ?? 'root'} · {span.status}
                  </button>
                </li>
              ))}
            </ol>
            <p className="text-sm">Selected {selectedSpan.service} contributes {exclusiveSpanMs(selectedSpan, spans)} ms of exclusive time in this teaching model.</p>
            <p className="text-xs text-[var(--text-muted)]">Critical path: {trace.criticalPath.map((span) => span.service).join(' -> ')}</p>
            {trace.errors.length > 0 ? <p className="text-sm">Error spans: {trace.errors.map((span) => span.service).join(', ')}</p> : <p className="text-sm">No error spans in this trace.</p>}
            {trace.assumptions.map((item) => <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>)}
            <Button size="sm" variant="secondary" onClick={() => { setTraceIdFilter(spans[0]?.traceId ?? ''); setSection('Logs'); }}>Open related logs</Button>
          </section>
        ) : null}

        {section === 'SLO' ? (
          <section className="flex flex-col gap-3" aria-label="SLO calculator">
            <p className="text-sm text-[var(--text-secondary)]">An SLO is a target for a defined SLI over a window. It is not simply an uptime percentage. Define eligible requests and failure conditions first.</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="SLI" htmlFor="sli-kind">
                <select id="sli-kind" value={sliKind} onChange={(event) => setSliKind(event.target.value)} className={selectClass}>
                  <option value="availability">Availability / success ratio</option>
                  <option value="latency">Latency</option>
                  <option value="durability">Durability</option>
                  <option value="freshness">Freshness</option>
                  <option value="correctness">Processing correctness</option>
                </select>
              </Field>
              <Field label="SLO percent" htmlFor="slo-pct"><Input id="slo-pct" type="number" value={sloPct} onChange={(event) => setSloPct(Number(event.target.value) || 0)} /></Field>
              <Field label="SLA percent" htmlFor="sla-pct"><Input id="sla-pct" type="number" value={slaPct} onChange={(event) => setSlaPct(Number(event.target.value) || 0)} /></Field>
              <Field label="Window days" htmlFor="slo-window"><Input id="slo-window" type="number" value={windowDays} onChange={(event) => setWindowDays(Number(event.target.value) || 1)} /></Field>
              <Field label="Eligible requests" htmlFor="slo-eligible"><Input id="slo-eligible" type="number" value={eligible} onChange={(event) => setEligible(Number(event.target.value) || 0)} /></Field>
              <Field label="Bad requests" htmlFor="slo-bad"><Input id="slo-bad" type="number" value={bad} onChange={(event) => setBad(Number(event.target.value) || 0)} /></Field>
            </div>
            <p className="text-sm">Allowed downtime {slo.budget.allowedMinutes} minutes in {windowDays} days. SLI {slo.sli.sliPct}%. Consumed budget {slo.errorBudget.consumedPct}%. Remaining budget {slo.errorBudget.remainingPct}%. Burn rate {slo.burnRate}x.</p>
            <p className="text-sm">{slo.agreement.action}</p>
            <p className="text-sm">Multi-window burn: {burn.triggeredRule} · {burn.severity}. Fast burn pages, slow burn tickets.</p>
            {slo.assumptions.map((item) => <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>)}
          </section>
        ) : null}

        {section === 'Alerts' ? (
          <section className="flex flex-col gap-3" aria-label="Alert engineering">
            {ALERT_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <Field label="Alert scenario" htmlFor="alert-id">
              <select
                id="alert-id"
                value={alertId}
                onChange={(event) => {
                  const next = ALERT_SCENARIOS.find((item) => item.id === event.target.value) ?? ALERT_SCENARIOS[0];
                  setAlertId(next.id);
                  setAlertThreshold(next.threshold);
                }}
                className={selectClass}
              >
                {ALERT_SCENARIOS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </Field>
            <Field label="Threshold" htmlFor="alert-threshold">
              <Input id="alert-threshold" type="number" value={alertThreshold} onChange={(event) => setAlertThreshold(Number(event.target.value) || 0)} />
            </Field>
            <p className="text-sm">{alert.firing ? 'Alert firing' : 'Alert quiet'} at {alert.value} on {alertRule.service} {alertRule.metric}. {alert.advice}</p>
            <p className="text-sm">Multi-window burn result: {burn.triggeredRule} · {burn.severity}</p>
            <p className="text-xs text-[var(--text-muted)]">Paging on every CPU spike wakes people without proving user impact. Prefer symptom and burn-rate alerts.</p>
          </section>
        ) : null}

        {section === 'Incidents' ? (
          <section className="flex flex-col gap-3" aria-label="Incident investigation">
            <Field label="Scenario" htmlFor="incident-id">
              <select
                id="incident-id"
                value={incidentId}
                onChange={(event) => {
                  const next = event.target.value as OpsScenarioId;
                  setIncidentId(next);
                  setFindings({});
                  setActionId(null);
                  setScenario(next);
                }}
                className={selectClass}
              >
                {INCIDENT_SCENARIOS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </Field>
            {incident.symptoms.map((item) => <p key={item} className="text-sm">{item}</p>)}
            {incident.stages.map((stage) => (
              <article key={stage.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <h2 className="text-sm font-semibold">{stage.title}</h2>
                <p className="mt-1 text-sm">{stage.prompt}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{stage.evidenceHint}</p>
                <Button size="sm" variant="secondary" className="mt-2" onClick={() => setSection(stage.evidenceKind === 'logs' ? 'Logs' : stage.evidenceKind === 'traces' ? 'Traces' : 'Metrics')}>
                  Open {stage.evidenceKind} evidence
                </Button>
                <div className="mt-2 flex flex-col gap-1">
                  {stage.findings.map((finding) => (
                    <Button
                      key={finding.id}
                      size="sm"
                      variant={findings[stage.id] === finding.id ? 'primary' : 'secondary'}
                      onClick={() => {
                        const scored = scoreIncidentFinding(incident, stage.id, finding.id);
                        setFindings((current) => ({ ...current, [stage.id]: finding.id }));
                        toast[scored.correct ? 'success' : 'error'](scored.explanation);
                      }}
                    >
                      {finding.label}
                    </Button>
                  ))}
                </div>
              </article>
            ))}
            {investigated ? (
              <div className="flex flex-col gap-2">
                {incident.actions.map((action) => (
                  <Button key={action.id} size="sm" variant="secondary" onClick={() => {
                    setActionId(action.id);
                    const scored = scoreIncidentAction(incident.id, action.id);
                    if (scored.correct) {
                      persist({
                        ...progress,
                        investigatedIncidentIds: progress.investigatedIncidentIds.includes(incident.id) ? progress.investigatedIncidentIds : [...progress.investigatedIncidentIds, incident.id],
                        completedIncidentIds: progress.completedIncidentIds.includes(incident.id) ? progress.completedIncidentIds : [...progress.completedIncidentIds, incident.id],
                      });
                    }
                  }}>{action.label}</Button>
                ))}
              </div>
            ) : <p className="text-sm text-[var(--text-muted)]">Record a correct finding for every evidence stage before choosing a mitigation. The full explanation stays hidden until then.</p>}
            {actionScore ? <p className="text-sm">{actionScore.correct ? 'Reasoning holds. ' : 'That action does not address the evidence. '}{actionScore.explanation}</p> : null}
            {actionScore?.correct ? incident.lessons.map((item) => <p key={item} className="text-xs text-[var(--text-secondary)]">{item}</p>) : null}
            {incident.relatedCaseId && onOpenCase ? <Button size="sm" variant="ghost" onClick={() => onOpenCase(incident.relatedCaseId!)}>Open related documented case</Button> : null}
          </section>
        ) : null}

        {section === 'Communication' ? (
          <section className="flex flex-col gap-3" aria-label="Incident communication">
            <Field label="Update type" htmlFor="comm-kind">
              <select id="comm-kind" value={commKind} onChange={(event) => setCommKind(event.target.value as typeof commKind)} className={selectClass}>
                {COMMUNICATION_PROMPTS.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </Field>
            <p className="text-sm">{COMMUNICATION_PROMPTS.find((item) => item.id === commKind)?.hint}</p>
            <Textarea value={updateText} onChange={(event) => setUpdateText(event.target.value)} rows={5} aria-label="Incident update" />
            <Button size="sm" variant="secondary" onClick={() => {
              const result = scoreCommunication(updateText, commKind);
              if (result.ok) persist({ ...progress, communicationPassed: true });
              toast[result.ok ? 'success' : 'error'](result.ok ? 'Update meets the teaching criteria' : result.issues[0]);
            }}>Evaluate update</Button>
          </section>
        ) : null}

        {section === 'Runbooks' ? (
          <section className="flex flex-col gap-3" aria-label="Runbook builder">
            {RUNBOOK_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            {RUNBOOK_TEMPLATES.map((item) => (
              <article key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <h2 className="text-sm font-semibold">{item.title}</h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.purpose}</p>
                <p className="text-xs text-[var(--text-muted)]">{item.steps.join(' ')}</p>
              </article>
            ))}
            <Field label="Purpose" htmlFor="rb-purpose"><Input id="rb-purpose" value={runbook.purpose} onChange={(event) => setRunbook({ ...runbook, purpose: event.target.value })} /></Field>
            <Field label="Symptoms" htmlFor="rb-symptoms"><Input id="rb-symptoms" value={runbook.symptoms} onChange={(event) => setRunbook({ ...runbook, symptoms: event.target.value })} /></Field>
            <Field label="Impact" htmlFor="rb-impact"><Input id="rb-impact" value={runbook.impact} onChange={(event) => setRunbook({ ...runbook, impact: event.target.value })} /></Field>
            <Field label="Preconditions" htmlFor="rb-pre"><Input id="rb-pre" value={runbook.preconditions} onChange={(event) => setRunbook({ ...runbook, preconditions: event.target.value })} /></Field>
            <Field label="Diagnostics" htmlFor="rb-diag"><Input id="rb-diag" value={runbook.diagnostics} onChange={(event) => setRunbook({ ...runbook, diagnostics: event.target.value })} /></Field>
            <Field label="Mitigation" htmlFor="rb-mitigation"><Input id="rb-mitigation" value={runbook.mitigation} onChange={(event) => setRunbook({ ...runbook, mitigation: event.target.value })} /></Field>
            <Field label="Verification" htmlFor="rb-verify"><Input id="rb-verify" value={runbook.verification} onChange={(event) => setRunbook({ ...runbook, verification: event.target.value })} /></Field>
            <Field label="Escalation" htmlFor="rb-esc"><Input id="rb-esc" value={runbook.escalation} onChange={(event) => setRunbook({ ...runbook, escalation: event.target.value })} /></Field>
            <Field label="Rollback" htmlFor="rb-roll"><Input id="rb-roll" value={runbook.rollback} onChange={(event) => setRunbook({ ...runbook, rollback: event.target.value })} /></Field>
            <Button size="sm" variant="secondary" onClick={() => {
              const result = validateRunbook(runbook);
              if (!result.ok) {
                toast.error(result.issues[0]);
                return;
              }
              persist({ ...progress, runbooks: [...progress.runbooks, { id: `rb-${Date.now()}`, title: runbook.purpose, ...runbook }] });
              const note = saveWorkspaceNote({ title: `Runbook: ${runbook.purpose}`, content: `${runbook.symptoms}\n${runbook.mitigation}\n${runbook.verification}`, topic: 'SRE runbook', sourceKind: 'concept', sourceId: 'sre-runbook' });
              toast.success(note.ok ? 'Runbook saved locally and copied to a knowledge note' : 'Runbook saved locally');
            }}>Save runbook</Button>
            <p className="text-xs text-[var(--text-muted)]">Runbooks persist in this browser. They are not synced to an account.</p>
          </section>
        ) : null}

        {section === 'Postmortems' ? (
          <section className="flex flex-col gap-3" aria-label="Postmortem builder">
            {POSTMORTEM_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <p className="text-sm">Construct a blameless review. Documented cases such as the GitLab 2017 postmortem stay in the case library. This form does not invent company details.</p>
            <Textarea aria-label="Incident summary" value={postmortem.summary} onChange={(event) => setPostmortem({ ...postmortem, summary: event.target.value })} placeholder="Incident summary" />
            <Textarea aria-label="Customer impact" value={postmortem.impact} onChange={(event) => setPostmortem({ ...postmortem, impact: event.target.value })} placeholder="Customer impact" />
            <Textarea aria-label="Detection" value={postmortem.detection} onChange={(event) => setPostmortem({ ...postmortem, detection: event.target.value })} placeholder="How the incident was detected" />
            <Textarea aria-label="Timeline" value={postmortem.timeline} onChange={(event) => setPostmortem({ ...postmortem, timeline: event.target.value })} placeholder="UTC timeline" />
            <Textarea aria-label="Causes" value={postmortem.causes} onChange={(event) => setPostmortem({ ...postmortem, causes: event.target.value })} placeholder="Technical causes" />
            <Textarea aria-label="Contributing factors" value={postmortem.contributing} onChange={(event) => setPostmortem({ ...postmortem, contributing: event.target.value })} placeholder="Contributing factors" />
            <Textarea aria-label="What went well" value={postmortem.wentWell} onChange={(event) => setPostmortem({ ...postmortem, wentWell: event.target.value })} placeholder="What went well" />
            <Textarea aria-label="What went poorly" value={postmortem.wentPoorly} onChange={(event) => setPostmortem({ ...postmortem, wentPoorly: event.target.value })} placeholder="What went poorly" />
            <Textarea aria-label="Where the team got lucky" value={postmortem.lucky} onChange={(event) => setPostmortem({ ...postmortem, lucky: event.target.value })} placeholder="Where the team got lucky" />
            <Textarea aria-label="Corrective actions" value={postmortem.actions} onChange={(event) => setPostmortem({ ...postmortem, actions: event.target.value })} placeholder="Corrective actions, owners, and verification" />
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={postmortem.blames} onChange={(event) => setPostmortem({ ...postmortem, blames: event.target.checked })} /> Draft blames an individual</label>
            <Button size="sm" variant="secondary" onClick={() => {
              const result = validatePostmortem({
                hasUtcTimeline: /utc/i.test(postmortem.timeline) || postmortem.timeline.trim().length > 8,
                hasImpactSummary: postmortem.impact.trim().length > 8,
                hasContributingFactors: postmortem.contributing.trim().length > 8 || postmortem.causes.trim().length > 8,
                blamesIndividual: postmortem.blames,
                hasOwnedActionItems: /owner|verify/i.test(postmortem.actions),
              });
              if (!result.ready) {
                toast.error(result.issues[0]);
                return;
              }
              persist({
                ...progress,
                postmortems: [...progress.postmortems, {
                  id: `pm-${Date.now()}`,
                  summary: postmortem.summary,
                  impact: postmortem.impact,
                  detection: postmortem.detection,
                  timeline: postmortem.timeline,
                  causes: postmortem.causes,
                  contributing: postmortem.contributing,
                  wentWell: postmortem.wentWell,
                  wentPoorly: postmortem.wentPoorly,
                  lucky: postmortem.lucky,
                  actions: postmortem.actions,
                }],
              });
              toast.success('Postmortem saved in this browser');
            }}>Save postmortem</Button>
            {onOpenCase ? <Button size="sm" variant="ghost" onClick={() => onOpenCase('ecs-gitlab-2017-database')}>Open GitLab 2017 case</Button> : null}
          </section>
        ) : null}

        {section === 'On-call' ? (
          <section className="flex flex-col gap-3" aria-label="On-call prioritization">
            {ONCALL_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <p className="text-sm">Choose alerts in priority order. The exercise rewards customer impact, not alert volume.</p>
            {ONCALL_ALERTS.map((alertItem) => (
              <Button key={alertItem.id} size="sm" variant="secondary" onClick={() => setOncallOrder((current) => current.includes(alertItem.id) ? current : [...current, alertItem.id])}>
                {alertItem.title}: {alertItem.detail}
              </Button>
            ))}
            <p className="text-xs text-[var(--text-muted)]">Selected: {oncallOrder.join(', ') || 'none'}</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => {
                const result = scoreOnCallOrder(oncallOrder);
                toast[result.correct ? 'success' : 'error'](result.explanation);
              }}>Check priority</Button>
              <Button size="sm" variant="ghost" onClick={() => setOncallOrder([])}>Reset order</Button>
            </div>
          </section>
        ) : null}

        {section === 'Capacity' ? (
          <section className="flex flex-col gap-3" aria-label="Capacity operations">
            {CAPACITY_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="Target RPS" htmlFor="cap-rps"><Input id="cap-rps" type="number" value={capacityRps} onChange={(event) => setCapacityRps(Number(event.target.value) || 0)} /></Field>
              <Field label="Processing ms" htmlFor="cap-ms"><Input id="cap-ms" type="number" value={capacityMs} onChange={(event) => setCapacityMs(Number(event.target.value) || 1)} /></Field>
            </div>
            <p className="text-sm">{capacity.littleLaw}</p>
            <p className="text-sm">Theoretical concurrency {capacity.concurrency}. Bottleneck {capacity.bottleneck}.</p>
            <p className="text-sm">One worker can serve about {workers.perWorkerRps} rps. With 30 percent headroom, about {workers.workersWithHeadroom} workers are needed.</p>
            <p className="text-sm">Queue lag {queue.lag}. Useful consumers {queue.usefulConsumers}.</p>
            <p className="text-sm">Workbench failure lab: {failure.userVisible}</p>
            {capacity.assumptions.map((item) => <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>)}
            {workers.assumptions.map((item) => <p key={item} className="text-xs text-[var(--text-muted)]">{item}</p>)}
          </section>
        ) : null}

        {section === 'Deployments' ? (
          <section className="flex flex-col gap-3" aria-label="Deployment monitoring">
            {DEPLOY_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <p className="text-sm">Orders error rate before release {before.aggregated}. After release {after.aggregated}. Delta {deploy.errorDelta}.</p>
            <p className="text-sm">p95 before {beforeP95.aggregated} ms. After {afterP95.aggregated} ms.</p>
            <p className="text-sm">{deploy.regression ? 'The synthetic release looks like a regression.' : 'No regression detected in this window.'}</p>
            <p className="text-xs text-[var(--text-muted)]">{deploy.note}</p>
            <Button size="sm" variant="secondary" onClick={() => { setScenario('deploy'); setSection('Incidents'); setIncidentId('deploy'); setFindings({}); }}>Investigate the deployment incident</Button>
          </section>
        ) : null}

        {section === 'Toil' ? (
          <section className="flex flex-col gap-3" aria-label="Toil reduction">
            {TOIL_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
            <p className="text-sm">Identify repetitive operational work and propose a safer automation. Do not reward staying up all night.</p>
            <Textarea aria-label="Toil proposal" value={toilText} onChange={(event) => setToilText(event.target.value)} rows={4} />
            <Button size="sm" variant="secondary" onClick={() => {
              const result = scoreToilProposal(toilText);
              toast[result.ok ? 'success' : 'error'](result.ok ? 'Proposal names a durable improvement' : result.issues[0]);
            }}>Evaluate proposal</Button>
          </section>
        ) : null}

        {section === 'Queries' ? (
          <section className="flex flex-col gap-3" aria-label="Query lab">
            {QUERY_EXERCISES.map((item) => (
              <button key={item.id} type="button" className="text-left text-xs text-[var(--accent)] cursor-pointer" onClick={() => setQuery(item.query)}>
                {item.title}: {item.explanation} Common mistake: {item.mistake}
              </button>
            ))}
            <Textarea aria-label="Query editor" value={query} onChange={(event) => setQuery(event.target.value)} rows={3} />
            {queryResult.ok ? <p className="text-sm">Result {String(queryResult.value)}. {queryResult.explanation}</p> : <p className="text-sm">{queryResult.error}</p>}
            <Button size="sm" variant="secondary" onClick={() => {
              const exercise = QUERY_EXERCISES.find((item) => item.query === query.trim());
              const result = evaluateEducationalQuery(query, scenario);
              if (!exercise || !result.ok) {
                toast.error('Run a documented exercise query that the educational evaluator accepts.');
                return;
              }
              persist({
                ...progress,
                completedQueryIds: progress.completedQueryIds.includes(exercise.id) ? progress.completedQueryIds : [...progress.completedQueryIds, exercise.id],
              });
              toast.success('Query exercise recorded in this browser');
            }}>Record successful exercise</Button>
            <p className="text-xs text-[var(--text-muted)]">Educational evaluator for a documented subset. Not Prometheus, Loki, or TraceQL.</p>
          </section>
        ) : null}

        {section === 'Health map' ? (
          <section className="flex flex-col gap-3" aria-label="Service health map">
            <p className="text-sm">This view reads the active workbench design, or the saas-api preset if the canvas is empty. It does not add a second diagram editor.</p>
            <ul className="flex flex-col gap-2">
              {topology.nodes.map((node) => {
                const mappedService = mapNodeKindToOpsService(node.kind);
                const mapped = health.find((item) => item.service === mappedService);
                const deps = topology.edges.filter((edge) => edge.sourceId === node.id).map((edge) => topology.nodes.find((item) => item.id === edge.targetId)?.label ?? edge.targetId);
                return (
                  <li key={node.id}>
                    <button
                      type="button"
                      className="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2 text-left text-xs cursor-pointer"
                      onClick={() => setSelectedHealth(mappedService ?? node.kind)}
                    >
                      <span className="font-medium">{node.label}</span> · {mapped?.status ?? 'unmapped'} · depends on {deps.join(', ') || 'none'}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="text-sm">Selected operational service: {selectedHealth}. A failure here can raise errors or latency on callers that depend on it.</p>
            {onOpenPlayground ? <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Edit the design in Playground</Button> : null}
          </section>
        ) : null}

        {section === 'Security' ? (
          <section className="flex flex-col gap-3" aria-label="Observability security">
            {SECURITY_NOTES.map((item) => <p key={item} className="text-sm text-[var(--text-secondary)]">{item}</p>)}
          </section>
        ) : null}

        {section === 'Paths' ? (
          <section className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-label="SRE learning paths">
            {SRE_PATHS.map((path) => (
              <article key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <h2 className="text-sm font-semibold">{path.title}</h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{path.items.join(', ')}</p>
                {onOpenLesson ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {path.lessons.map((lessonId) => (
                      <Button key={lessonId} size="sm" variant="ghost" onClick={() => onOpenLesson(lessonId)}>{lessonId}</Button>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
            <p className="text-xs text-[var(--text-muted)] md:col-span-2">{mastery.note}</p>
            <p className="text-xs text-[var(--text-muted)]">Evidence count {mastery.evidenceCount} of 5. Mastery recorded: {mastery.mastered ? 'yes' : 'not yet'}.</p>
            <p className="text-xs text-[var(--text-muted)]">Completed incident scenarios in this browser: {progress.completedIncidentIds.join(', ') || 'none'}.</p>
          </section>
        ) : null}

        {section === 'Interview' ? (
          <section className="flex flex-col gap-3" aria-label="SRE interview preparation">
            {INTERVIEW_PROMPTS.map((item) => (
              <article key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <p className="text-sm">{item.prompt}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Scored answer: {item.id}</p>
              </article>
            ))}
            {onOpenInterviews ? <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open Question Bank</Button> : null}
            <p className="text-xs text-[var(--text-muted)]">Canonical scored answers remain in the existing SRE Question Bank. This list does not invent a second assessment engine.</p>
          </section>
        ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
