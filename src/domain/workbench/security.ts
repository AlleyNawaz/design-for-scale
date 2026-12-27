import type { Blueprint } from '../schema';

export interface SecurityFinding {
  id: string;
  severity: 'info' | 'warn' | 'danger';
  title: string;
  explanation: string;
  nodeId?: string;
  suggestion: string;
  lessonId: string;
}

export function inspectSecurity(blueprint: Blueprint): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  const clients = blueprint.nodes.filter((node) => node.kind === 'client');
  const gateways = blueprint.nodes.filter((node) => node.kind === 'api_gateway');
  const databases = blueprint.nodes.filter((node) => node.kind === 'database' || node.kind === 'replica');

  for (const client of clients) {
    for (const edge of blueprint.edges.filter((item) => item.sourceId === client.id)) {
      const target = blueprint.nodes.find((node) => node.id === edge.targetId);
      if (target && (target.kind === 'database' || target.kind === 'replica')) {
        findings.push({
          id: `public-db-${edge.id}`,
          severity: 'danger',
          title: 'Public database exposure',
          explanation: `${client.label} connects directly to ${target.label}. A database on a public path has no application authorization boundary.`,
          nodeId: target.id,
          suggestion: 'Place an API gateway or service in front of the database and keep the store on a private network.',
          lessonId: 'LES-085',
        });
      }
      if (edge.protocol === 'HTTP') {
        findings.push({
          id: `plain-http-${edge.id}`,
          severity: 'warn',
          title: 'Plain HTTP on a client connection',
          explanation: 'HTTP does not encrypt credentials or payloads in transit.',
          nodeId: client.id,
          suggestion: 'Use HTTPS at the public trust boundary.',
          lessonId: 'LES-072',
        });
      }
    }
  }

  if (clients.length > 0 && gateways.length === 0) {
    findings.push({
      id: 'missing-auth-boundary',
      severity: 'warn',
      title: 'Missing authentication boundary',
      explanation: 'Public clients reach the system without an API gateway that can authenticate and rate-limit.',
      suggestion: 'Add an API gateway or an equivalent authenticated front door.',
      lessonId: 'LES-086',
    });
  }

  for (const gateway of gateways) {
    if (gateway.config?.authRequired === false) {
      findings.push({
        id: `gateway-open-${gateway.id}`,
        severity: 'warn',
        title: 'Gateway authentication disabled',
        explanation: `${gateway.label} is configured to route requests without authentication.`,
        nodeId: gateway.id,
        suggestion: 'Require authentication for protected routes and fail closed if the auth service is down.',
        lessonId: 'LES-086',
      });
    }
  }

  const serviceEdges = blueprint.edges.filter((edge) => {
    const source = blueprint.nodes.find((node) => node.id === edge.sourceId);
    const target = blueprint.nodes.find((node) => node.id === edge.targetId);
    return source?.kind === 'service' && target?.kind === 'service';
  });
  for (const edge of serviceEdges) {
    if (edge.protocol === 'HTTP') {
      findings.push({
        id: `svc-http-${edge.id}`,
        severity: 'info',
        title: 'Service connection without TLS',
        explanation: 'Internal HTTP can leak service credentials if the network is shared or compromised.',
        suggestion: 'Use HTTPS, mTLS, or another authenticated service identity mechanism.',
        lessonId: 'LES-086',
      });
    }
  }

  const adminNotes = blueprint.nodes.filter((node) => /admin/i.test(`${node.label} ${node.notes ?? ''}`) && node.kind !== 'api_gateway');
  for (const node of adminNotes) {
    findings.push({
      id: `admin-${node.id}`,
      severity: 'warn',
      title: 'Administrative surface needs a boundary',
      explanation: `${node.label} mentions administration. Unrestricted admin endpoints are a common design flaw.`,
      nodeId: node.id,
      suggestion: 'Put admin routes behind authentication, authorization, and audit logging.',
      lessonId: 'LES-086',
    });
  }

  if (databases.length > 0 && !blueprint.nodes.some((node) => /encrypt|tls|kms|secret/i.test(`${node.notes ?? ''} ${node.subtitle ?? ''}`))) {
    findings.push({
      id: 'encryption-undocumented',
      severity: 'info',
      title: 'Encryption and secrets are not documented',
      explanation: 'The topology does not record TLS, encryption at rest, or secret handling.',
      suggestion: 'Document where TLS terminates, how secrets are stored, and who can read audit logs.',
      lessonId: 'LES-086',
    });
  }

  const objectStores = blueprint.nodes.filter((node) => node.kind === 'object_store');
  for (const store of objectStores) {
    const publicEdge = blueprint.edges.find((edge) => {
      const source = blueprint.nodes.find((node) => node.id === edge.sourceId);
      return edge.targetId === store.id && source?.kind === 'client';
    });
    if (publicEdge) {
      findings.push({
        id: `public-store-${store.id}`,
        severity: 'danger',
        title: 'Public object store path',
        explanation: `${store.label} is reached directly from a client. Object storage needs identity, authorization, and a private or signed access path.`,
        nodeId: store.id,
        suggestion: 'Put object access behind an authenticated service and keep the store private.',
        lessonId: 'LES-117',
      });
    }
  }

  if (blueprint.nodes.some((node) => node.kind === 'service') && !blueprint.nodes.some((node) => /audit|log/i.test(`${node.label} ${node.notes ?? ''}`))) {
    findings.push({
      id: 'audit-undocumented',
      severity: 'info',
      title: 'Audit logging is not documented',
      explanation: 'Services exist, but the diagram does not record who can read security-relevant logs.',
      suggestion: 'Document authentication, authorization, and admin actions in an append-only audit trail.',
      lessonId: 'LES-114',
    });
  }

  return findings;
}
