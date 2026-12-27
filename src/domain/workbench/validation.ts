import type { Blueprint } from '../schema';
import { inspectConnections } from './connections';
import { inspectSecurity } from './security';
import { validateNodeConfig } from './config';

export interface WorkbenchFinding {
  id: string;
  severity: 'info' | 'warn' | 'danger';
  title: string;
  explanation: string;
  whyItMatters: string;
  suggestion: string;
  nodeId?: string;
  lessonId: string;
}

export function validateArchitecture(blueprint: Blueprint): {
  findings: WorkbenchFinding[];
  disclaimer: string;
} {
  const findings: WorkbenchFinding[] = [];
  const connected = new Set(blueprint.edges.flatMap((edge) => [edge.sourceId, edge.targetId]));

  for (const node of blueprint.nodes) {
    if (blueprint.nodes.length > 1 && !connected.has(node.id)) {
      findings.push({
        id: `orphan-${node.id}`,
        severity: 'warn',
        title: `${node.label} has no connections`,
        explanation: 'An isolated component cannot participate in request flow or failure analysis.',
        whyItMatters: 'Unconnected boxes look like architecture without describing communication.',
        suggestion: 'Connect the component or remove it from the design.',
        nodeId: node.id,
        lessonId: 'LES-080',
      });
    }
    for (const error of validateNodeConfig(node)) {
      findings.push({
        id: `config-${node.id}-${error}`,
        severity: 'warn',
        title: `${node.label} has an invalid setting`,
        explanation: error,
        whyItMatters: 'Simulations ignore or reject values outside the documented range.',
        suggestion: 'Correct the configuration before trusting the simulation output.',
        nodeId: node.id,
        lessonId: 'LES-080',
      });
    }
    if (node.kind !== 'client' && node.replicas < 2) {
      findings.push({
        id: `spof-${node.id}`,
        severity: 'warn',
        title: `${node.label} is a single instance`,
        explanation: 'One replica means one crash can remove the component.',
        whyItMatters: 'A single point of failure turns a host fault into a user-visible outage.',
        suggestion: 'Run at least two replicas across failure domains if the component is on the request path.',
        nodeId: node.id,
        lessonId: 'LES-110',
      });
    }
    if ((node.kind === 'load_balancer' || node.kind === 'service') && node.config?.healthChecks === false) {
      findings.push({
        id: `health-${node.id}`,
        severity: 'warn',
        title: `${node.label} has health checks disabled`,
        explanation: 'Traffic can continue to failed instances.',
        whyItMatters: 'Failover depends on detecting that an instance is unhealthy.',
        suggestion: 'Enable health checks and define what healthy means.',
        nodeId: node.id,
        lessonId: 'LES-073',
      });
    }
    if (node.kind === 'service' && (node.config?.timeoutMs === undefined || Number(node.config.timeoutMs) <= 0)) {
      findings.push({
        id: `timeout-${node.id}`,
        severity: 'info',
        title: `${node.label} has no timeout configured`,
        explanation: 'A missing timeout lets a slow dependency hold request capacity.',
        whyItMatters: 'Timeouts are the first bound on cascading latency.',
        suggestion: 'Set a dependency timeout and a retry limit.',
        nodeId: node.id,
        lessonId: 'LES-110',
      });
    }
    if (node.kind === 'service' && typeof node.config?.retries === 'number' && node.config.retries > 3) {
      findings.push({
        id: `retry-${node.id}`,
        severity: 'warn',
        title: `${node.label} retry limit is high`,
        explanation: 'Unbounded or large retry budgets amplify load during an outage.',
        whyItMatters: 'Retries can turn a partial failure into a retry storm.',
        suggestion: 'Use a small retry limit, backoff, and a circuit breaker.',
        nodeId: node.id,
        lessonId: 'LES-110',
      });
    }
  }

  inspectConnections(blueprint.nodes, blueprint.edges).forEach((check, index) => {
    if (!check.ok) {
      const edge = blueprint.edges[index];
      findings.push({
        id: `edge-${edge.id}`,
        severity: 'danger',
        title: 'Invalid or incomplete connection',
        explanation: check.reason ?? 'The connection is not architecturally valid.',
        whyItMatters: 'A diagram can look connected while describing an impossible or unsafe call.',
        suggestion: 'Change the protocol or reconnect through a valid tier.',
        nodeId: edge.sourceId,
        lessonId: 'LES-085',
      });
    }
  });

  for (const finding of inspectSecurity(blueprint)) {
    findings.push({
      id: finding.id,
      severity: finding.severity,
      title: finding.title,
      explanation: finding.explanation,
      whyItMatters: 'Unsafe data flow is a design defect even when the happy path works.',
      suggestion: finding.suggestion,
      nodeId: finding.nodeId,
      lessonId: finding.lessonId,
    });
  }

  if (blueprint.capacity.dau > 0 && blueprint.nodes.every((node) => node.kind === 'client' || node.replicas * node.maxRpsPerReplica > 0)) {
    const db = blueprint.nodes.find((node) => node.kind === 'database');
    if (db && blueprint.capacity.cacheHitPercent < 20 && blueprint.capacity.readPercent > 80) {
      findings.push({
        id: 'capacity-cache',
        severity: 'info',
        title: 'Read-heavy load with a low cache hit assumption',
        explanation: 'Most reads will reach the database under the current capacity inputs.',
        whyItMatters: 'Capacity estimates are only as good as the hit-ratio assumption.',
        suggestion: 'Revisit cache design or lower the assumed read load on the primary.',
        nodeId: db.id,
        lessonId: 'LES-074',
      });
    }
  }

  return {
    findings,
    disclaimer:
      'These are educational architecture checks from diagram metadata and simulation settings. They are not a professional architecture review and do not declare a design production-ready.',
  };
}
