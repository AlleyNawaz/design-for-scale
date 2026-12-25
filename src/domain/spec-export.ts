import {
  formatBandwidthMbps,
  formatCount,
  formatCurrency,
  formatLatency,
  formatPercent,
  formatRps,
  formatShortDate,
  formatSlaPercent,
  formatStorageGb,
} from './format';
import type { CapacityResult, TopologyAnalysis } from './engine';
import type { Blueprint } from './schema';

export function computeDecisionWinner(decision: Blueprint['decisions'][number]) {
  const ranked = decision.options.map((option) => {
    const score = decision.criteria.reduce((sum, criterion) => {
      const val = option.scores[criterion.id] ?? 0;
      return sum + val * criterion.weight;
    }, 0);
    const maxScore = decision.criteria.reduce((sum, criterion) => sum + 5 * criterion.weight, 0);
    return { option, score, maxScore, pct: maxScore > 0 ? (score / maxScore) * 100 : 0 };
  });
  ranked.sort((a, b) => b.score - a.score);
  return ranked;
}

export function generateMarkdownSpec(
  blueprint: Blueprint,
  capacity: CapacityResult,
  analysis: TopologyAnalysis,
): string {
  const lines: string[] = [];

  lines.push(`# ${blueprint.name}`);
  lines.push('');
  lines.push(`> ${blueprint.summary || 'Architecture specification generated with Design for Scale.'}`);
  lines.push('');
  lines.push(`- **Domain:** ${blueprint.domain}`);
  lines.push(`- **Last updated:** ${formatShortDate(blueprint.updatedAt)}`);
  lines.push(`- **Target SLA:** ${formatSlaPercent(blueprint.targetSla)} (${Math.round(capacity.annualDowntimeMinutes)} min/yr error budget)`);
  lines.push(`- **Target p95 latency:** ${formatLatency(blueprint.targetP95Ms)}`);
  lines.push(`- **Estimated monthly infra:** ${formatCurrency(capacity.totalMonthlyCost)}`);
  lines.push('');

  lines.push('## 1. Capacity Estimates');
  lines.push('');
  lines.push('| Metric | Value | Notes |');
  lines.push('| --- | --- | --- |');
  lines.push(`| Daily active users | ${formatCount(blueprint.capacity.dau, 'user')} | ${blueprint.capacity.requestsPerUserPerDay} req/user/day |`);
  lines.push(`| Average throughput | ${formatRps(capacity.avgRps)} | ${formatPercent(blueprint.capacity.readPercent, 0)} read / ${formatPercent(100 - blueprint.capacity.readPercent, 0)} write |`);
  lines.push(`| Peak throughput | ${formatRps(capacity.peakRps)} | ${blueprint.capacity.peakMultiplier}× peak multiplier |`);
  lines.push(`| Origin read load | ${formatRps(capacity.originReadRps)} | After ${formatPercent(blueprint.capacity.cacheHitPercent)} cache hit ratio |`);
  lines.push(`| Peak bandwidth | ${formatBandwidthMbps(capacity.ingressMbps)} in / ${formatBandwidthMbps(capacity.egressMbps)} out | ${blueprint.capacity.avgRequestKb} KB req / ${blueprint.capacity.avgResponseKb} KB res |`);
  lines.push(`| ${blueprint.capacity.retentionYears}-year storage | ${formatStorageGb(capacity.totalStorageGb)} | ${blueprint.capacity.replicationFactor}× replication |`);
  lines.push(`| Cache working set | ${formatStorageGb(capacity.cacheRamGb)} | ${formatPercent(blueprint.capacity.workingSetPercent, 0)} of daily reads |`);
  lines.push('');

  lines.push('## 2. Topology Summary');
  lines.push('');
  lines.push(`- **Critical path latency:** ${formatLatency(analysis.criticalPathLatencyMs)}`);
  lines.push(`- **Compounded availability:** ${formatSlaPercent(analysis.compositeAvailabilityPct)}`);
  lines.push(`- **Nodes:** ${formatCount(blueprint.nodes.length, 'component')} · ${formatCount(blueprint.edges.length, 'connection')}`);
  lines.push('');

  if (blueprint.nodes.length > 0) {
    lines.push('| Component | Replicas | Multi-AZ | Peak Load | Capacity | Utilization | Latency |');
    lines.push('| --- | ---: | :---: | ---: | ---: | ---: | ---: |');
    for (const node of blueprint.nodes) {
      const m = analysis.nodeMetrics[node.id];
      const capLabel = node.kind === 'client' ? '—' : formatRps(m?.effectiveCapacityRps ?? 0);
      const utilLabel = node.kind === 'client' ? '—' : formatPercent((m?.utilization ?? 0) * 100, 0);
      lines.push(
        `| ${node.label} | ${node.replicas} | ${node.multiAz ? 'Yes' : 'No'} | ${formatRps(m?.loadRps ?? 0)} | ${capLabel} | ${utilLabel} | ${formatLatency(node.latencyMs)} |`,
      );
    }
    lines.push('');
  }

  lines.push('## 3. Bottlenecks & Risks');
  lines.push('');
  if (analysis.findings.length === 0) {
    lines.push('No bottlenecks, single points of failure, or SLA violations detected under current assumptions.');
  } else {
    for (const f of analysis.findings) {
      const tag = f.severity === 'danger' ? 'CRITICAL' : f.severity === 'warn' ? 'WARNING' : 'NOTE';
      lines.push(`- **[${tag}] ${f.title}** — ${f.description} *Remediation:* ${f.remediation}`);
    }
  }
  lines.push('');

  lines.push('## 4. Architecture Decision Records');
  lines.push('');
  if (blueprint.decisions.length === 0) {
    lines.push('No ADRs recorded yet.');
  } else {
    for (const d of blueprint.decisions) {
      const ranked = computeDecisionWinner(d);
      const winner = ranked[0];
      lines.push(`### ${d.title} (${d.status.toUpperCase()})`);
      lines.push('');
      if (d.context) lines.push(`- **Context:** ${d.context}`);
      if (d.decision) lines.push(`- **Decision:** ${d.decision}`);
      if (d.consequences) lines.push(`- **Consequences:** ${d.consequences}`);
      if (winner) {
        lines.push(`- **Top-scored option:** ${winner.option.label} (${winner.score}/${winner.maxScore})`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}
