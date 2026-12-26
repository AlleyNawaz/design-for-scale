import type { Blueprint } from './schema';

export type ReviewSeverity = 'pass' | 'info' | 'warn' | 'critical';

export interface SdValidationFinding {
  id: string;
  dimension:
    | 'Requirements'
    | 'Responsibility'
    | 'Data Ownership'
    | 'Communication'
    | 'Security'
    | 'Reliability'
    | 'Observability'
    | 'Scalability'
    | 'Cost & Ops';
  severity: ReviewSeverity;
  title: string;
  explanation: string;
  suggestion: string;
}

export interface SdArchitectureReview {
  scorePct: number;
  summary: string;
  findings: SdValidationFinding[];
  reflectionQuestions: string[];
  disclaimer: string;
}

export function runArchitectureReview(blueprint: Blueprint): SdArchitectureReview {
  const findings: SdValidationFinding[] = [];
  const lowerCtx = `${blueprint.name} ${blueprint.summary} ${blueprint.domain}`.toLowerCase();
  const isPayment = /payment|ledger|billing|checkout|bank|financial/.test(lowerCtx);
  const isMultiTenant = /multi-tenant|saas|tenant|workspace/.test(lowerCtx);
  const hasPublicEdge = blueprint.nodes.some((n) => n.kind === 'client');
  const hasGatewayOrLb = blueprint.nodes.some((n) => n.kind === 'api_gateway' || n.kind === 'load_balancer');
  const hasQueue = blueprint.nodes.some((n) => n.kind === 'queue');
  const dbs = blueprint.nodes.filter((n) => n.kind === 'database');

  const missingRespNodes = blueprint.nodes.filter(
    (n) => n.kind !== 'client' && (!n.subtitle?.trim() && !n.notes?.trim()),
  );
  findings.push({
    id: 'resp-clarity',
    dimension: 'Responsibility',
    severity: missingRespNodes.length > 0 ? 'warn' : 'pass',
    title:
      missingRespNodes.length > 0
        ? `${missingRespNodes.length} component(s) lack clear responsibility descriptions`
        : 'All non-client components state a clear responsibility',
    explanation:
      missingRespNodes.length > 0
        ? `Components missing subtitle/notes: ${missingRespNodes.map((n) => n.label).join(', ')}.`
        : 'Each service, store, and edge layer defines what it owns.',
    suggestion: 'Fill in subtitle or notes describing inputs, outputs, and single responsibility for each node.',
  });

  const unownedDbs = dbs.filter((n) => !n.notes?.trim() && !n.subtitle?.trim());
  findings.push({
    id: 'db-ownership',
    dimension: 'Data Ownership',
    severity: dbs.length === 0 ? 'info' : unownedDbs.length > 0 ? 'warn' : 'pass',
    title:
      dbs.length === 0
        ? 'No primary database declared in topology'
        : unownedDbs.length > 0
          ? `${unownedDbs.length} database(s) have undocumented ownership or schema scope`
          : 'Primary databases declare explicit ownership notes',
    explanation:
      'Every persistent store needs one owning service responsible for schema migrations, backups, and access boundaries.',
    suggestion: 'Add owning service and backup/partition strategy inside each database node notes field.',
  });

  const unlabeledEdges = blueprint.edges.filter((e) => !e.label?.trim());
  findings.push({
    id: 'edge-labels',
    dimension: 'Communication',
    severity: unlabeledEdges.length > 2 ? 'warn' : 'pass',
    title:
      unlabeledEdges.length > 2
        ? `${unlabeledEdges.length} connections have no descriptive label`
        : 'Connections use protocols and labels clearly',
    explanation: 'Protocols are typed, and labeling intent (e.g., "POST /orders", "Outbox events") makes diagrams self-explanatory.',
    suggestion: 'Add concise action labels to critical synchronous and asynchronous edges.',
  });

  findings.push({
    id: 'public-auth',
    dimension: 'Security',
    severity: hasPublicEdge && !hasGatewayOrLb ? 'critical' : 'pass',
    title:
      hasPublicEdge && !hasGatewayOrLb
        ? 'Public client traffic reaches services with no API Gateway or Load Balancer'
        : 'Ingress boundary uses gateway/load balancer protection',
    explanation:
      'Public APIs need TLS termination, auth token validation, rate limiting, and routing isolation before hitting internal services.',
    suggestion: 'Insert an API Gateway (preferred) or L7 Load Balancer between Client Apps and backend services.',
  });

  if (isPayment) {
    const mentionsIdempotency = blueprint.nodes.some((n) =>
      /idempoten|ledger|outbox|reconcil/i.test(`${n.label} ${n.subtitle ?? ''} ${n.notes ?? ''}`),
    ) || blueprint.decisions.some((d) => /idempoten|ledger|outbox/i.test(`${d.title} ${d.decision}`));
    findings.push({
      id: 'payment-idempotency',
      dimension: 'Reliability',
      severity: mentionsIdempotency ? 'pass' : 'critical',
      title: mentionsIdempotency
        ? 'Payment idempotency / ledger strategy is documented'
        : 'Payment system lacks explicit idempotency or ledger strategy',
      explanation: 'Network retries without idempotency keys can double-charge customers or corrupt balances.',
      suggestion: 'Document idempotency keys, append-only ledger invariants, and reconciliation jobs in node notes or ADRs.',
    });
  }

  if (isMultiTenant) {
    const mentionsTenant = blueprint.nodes.some((n) =>
      /tenant|rls|silo|pool|bridge|isolat/i.test(`${n.label} ${n.subtitle ?? ''} ${n.notes ?? ''}`),
    ) || blueprint.decisions.some((d) => /tenant|rls|silo|pool|bridge/i.test(`${d.title} ${d.decision}`));
    findings.push({
      id: 'tenant-isolation',
      dimension: 'Security',
      severity: mentionsTenant ? 'pass' : 'warn',
      title: mentionsTenant
        ? 'Multi-tenant isolation model is documented'
        : 'Multi-tenant SaaS lacks explicit isolation model (Silo/Bridge/Pool)',
      explanation: 'Shared SaaS systems require tenant-scoped RLS/keys, quotas, and noisy-neighbor limits.',
      suggestion: 'Record Silo/Bridge/Pool isolation and noisy-neighbor throttling in node notes or an ADR.',
    });
  }

  const spofNodes = blueprint.nodes.filter(
    (n) => n.kind !== 'client' && (n.replicas < 2 || !n.multiAz),
  );
  findings.push({
    id: 'ha-redundancy',
    dimension: 'Reliability',
    severity: spofNodes.length > 0 ? 'warn' : 'pass',
    title:
      spofNodes.length > 0
        ? `${spofNodes.length} component(s) run single-replica or single-AZ`
        : 'All components run replicated across multiple AZs',
    explanation:
      spofNodes.length > 0
        ? `Potential SPOFs: ${spofNodes.map((n) => n.label).join(', ')}.`
        : 'Multi-AZ replication removes single-node/single-zone failure points.',
    suggestion: 'Enable Multi-AZ and >= 2 replicas on critical path services, gateways, and databases.',
  });

  if (hasQueue) {
    const mentionsDlq = blueprint.nodes.some((n) =>
      /dlq|dead[- ]letter|retry|idempoten/i.test(`${n.label} ${n.subtitle ?? ''} ${n.notes ?? ''}`),
    );
    findings.push({
      id: 'queue-dlq',
      dimension: 'Reliability',
      severity: mentionsDlq ? 'pass' : 'warn',
      title: mentionsDlq
        ? 'Queue retry / dead-letter handling is noted'
        : 'Queue lacks explicit retry or dead-letter queue (DLQ) note',
      explanation: 'Poison-pill messages stall consumer groups forever without bounded retries and a DLQ.',
      suggestion: 'Add retry budget, exponential backoff, DLQ routing, and idempotent consumer notes on the queue node.',
    });
  }

  const hasObsNote = blueprint.nodes.some((n) =>
    /metric|trace|log|observ|alert|slo|monitor/i.test(`${n.label} ${n.subtitle ?? ''} ${n.notes ?? ''}`),
  ) || blueprint.decisions.some((d) => /metric|trace|log|observ|slo|monitor/i.test(`${d.title} ${d.decision}`));
  findings.push({
    id: 'observability',
    dimension: 'Observability',
    severity: hasObsNote ? 'pass' : 'info',
    title: hasObsNote
      ? 'Observability / SLO expectations are captured'
      : 'No explicit observability, metrics, or SLO note found',
    explanation: 'Production systems need SLIs/SLOs, structured logs, metrics, and distributed tracing across service boundaries.',
    suggestion: 'Document p95/p99 latency SLOs, error budgets, and telemetry exporters in ADRs or node notes.',
  });

  const hasAdr = blueprint.decisions.length > 0;
  findings.push({
    id: 'adr-rationale',
    dimension: 'Requirements',
    severity: hasAdr ? 'pass' : 'warn',
    title: hasAdr
      ? `${blueprint.decisions.length} Architecture Decision Record(s) attached`
      : 'No ADRs explain major trade-offs yet',
    explanation: 'Strong designs defend why one approach beat alternatives under stated constraints.',
    suggestion: 'Add at least one ADR in the Trade-offs tab comparing 2-3 realistic options.',
  });

  const weights: Record<ReviewSeverity, number> = { pass: 1, info: 0.75, warn: 0.45, critical: 0 };
  const scorePct =
    findings.length > 0
      ? Math.round((findings.reduce((acc, f) => acc + weights[f.severity], 0) / findings.length) * 100)
      : 0;

  return {
    scorePct,
    summary:
      scorePct >= 85
        ? 'Well-structured blueprint with clear boundaries, redundancy, and documented rationale.'
        : scorePct >= 65
          ? 'Solid foundation with a few missing operational, security, or documentation guardrails.'
          : 'Early draft: address critical boundary, redundancy, and trade-off findings before finalizing.',
    findings,
    reflectionQuestions: [
      'Which single component fails first at 10x peak traffic?',
      'What happens to user reads if the cache cluster is completely unavailable?',
      'Which data consistency trade-off did you choose and why?',
      'How would you detect a silent regional latency regression within 5 minutes?',
    ],
    disclaimer:
      'Deterministic rule-based architectural review generated locally from blueprint metadata. Educational feedback only, not an AI critique or hiring score.',
  };
}
