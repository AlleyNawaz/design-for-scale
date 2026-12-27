import type { NodeKind, Protocol, TopologyEdge, TopologyNode } from '../schema';

export interface ConnectionCheck {
  ok: boolean;
  reason?: string;
  protocol: Protocol;
  sync: boolean;
}

const ALLOWED: Record<NodeKind, Partial<Record<NodeKind, Protocol[]>>> = {
  client: {
    cdn: ['HTTP', 'HTTPS', 'WebSocket'],
    load_balancer: ['HTTP', 'HTTPS', 'TCP', 'WebSocket'],
    api_gateway: ['HTTP', 'HTTPS', 'WebSocket'],
    service: ['HTTP', 'HTTPS', 'WebSocket'],
  },
  cdn: {
    load_balancer: ['HTTP', 'HTTPS'],
    api_gateway: ['HTTP', 'HTTPS'],
    service: ['HTTP', 'HTTPS'],
    object_store: ['HTTPS', 'S3'],
    database: ['SQL'],
  },
  load_balancer: {
    api_gateway: ['HTTP', 'HTTPS', 'TCP'],
    service: ['HTTP', 'HTTPS', 'gRPC', 'TCP', 'WebSocket'],
    worker: ['HTTP', 'HTTPS'],
  },
  api_gateway: {
    service: ['HTTP', 'HTTPS', 'gRPC'],
    worker: ['HTTP', 'HTTPS'],
    cache: ['TCP'],
    search: ['HTTPS'],
  },
  service: {
    service: ['HTTP', 'HTTPS', 'gRPC', 'TCP'],
    cache: ['TCP'],
    database: ['SQL', 'TCP'],
    replica: ['SQL', 'TCP'],
    queue: ['AMQP', 'STREAM'],
    search: ['HTTPS', 'TCP'],
    object_store: ['S3', 'HTTPS'],
    worker: ['gRPC', 'HTTPS'],
    api_gateway: ['HTTPS', 'gRPC'],
  },
  worker: {
    database: ['SQL', 'TCP'],
    replica: ['SQL', 'TCP'],
    cache: ['TCP'],
    queue: ['AMQP', 'STREAM'],
    object_store: ['S3', 'HTTPS'],
    search: ['HTTPS'],
    service: ['gRPC', 'HTTPS'],
  },
  cache: {
    database: ['SQL', 'TCP'],
    replica: ['SQL', 'TCP'],
  },
  queue: {
    worker: ['AMQP', 'STREAM'],
    service: ['AMQP', 'STREAM'],
  },
  database: {
    replica: ['SQL', 'TCP'],
    queue: ['AMQP', 'STREAM'],
    search: ['HTTPS'],
  },
  replica: {
    database: ['SQL'],
  },
  object_store: {
    queue: ['AMQP', 'STREAM'],
    worker: ['S3'],
  },
  search: {
    database: ['SQL', 'TCP'],
  },
};

export function defaultProtocolFor(source: TopologyNode, target: TopologyNode): Protocol {
  const allowed = ALLOWED[source.kind]?.[target.kind];
  if (allowed && allowed.length > 0) return allowed[0];
  return target.kind === 'database' || target.kind === 'replica'
    ? 'SQL'
    : target.kind === 'queue'
      ? 'AMQP'
      : target.kind === 'object_store'
        ? 'S3'
        : target.kind === 'cache'
          ? 'TCP'
          : 'HTTPS';
}

export function validateConnection(
  source: TopologyNode | undefined,
  target: TopologyNode | undefined,
  protocol?: Protocol,
  existing?: TopologyEdge[],
): ConnectionCheck {
  if (!source || !target) {
    return { ok: false, reason: 'Both ends of a connection must exist.', protocol: 'HTTPS', sync: true };
  }
  if (source.id === target.id) {
    return { ok: false, reason: 'A component cannot connect to itself.', protocol: 'HTTPS', sync: true };
  }
  if (existing?.some((edge) => edge.sourceId === source.id && edge.targetId === target.id)) {
    return { ok: false, reason: 'That connection already exists.', protocol: 'HTTPS', sync: true };
  }
  if (target.kind === 'client') {
    return {
      ok: false,
      reason: 'Clients start requests. Do not draw a request edge into a client.',
      protocol: 'HTTPS',
      sync: true,
    };
  }
  if (source.kind === 'database' && (target.kind as string) === 'client') {
    return {
      ok: false,
      reason: 'A database should not be a public request source.',
      protocol: 'SQL',
      sync: true,
    };
  }

  const allowed = ALLOWED[source.kind]?.[target.kind];
  const chosen = protocol ?? defaultProtocolFor(source, target);
  if (!allowed) {
    return {
      ok: false,
      reason: `${source.label} cannot send a request to ${target.label} in this educational model.`,
      protocol: chosen,
      sync: true,
    };
  }
  if (protocol && !allowed.includes(protocol)) {
    return {
      ok: false,
      reason: `${protocol} is not a valid protocol from ${source.kind} to ${target.kind}. Use ${allowed.join(', ')}.`,
      protocol: chosen,
      sync: true,
    };
  }
  if ((source.kind === 'client' || source.kind === 'cdn') && (chosen === 'SQL' || chosen === 'AMQP' || chosen === 'STREAM')) {
    return {
      ok: false,
      reason: 'Public clients should not speak SQL or queue protocols directly.',
      protocol: chosen,
      sync: true,
    };
  }
  if (source.kind === 'database' && target.kind !== 'replica' && target.kind !== 'queue' && target.kind !== 'search') {
    return {
      ok: false,
      reason: 'A primary database may replicate to a replica or emit change events. It should not call application clients.',
      protocol: chosen,
      sync: false,
    };
  }

  const sync = !(target.kind === 'queue' || chosen === 'AMQP' || chosen === 'STREAM' || chosen === 'S3');
  return { ok: true, protocol: chosen, sync };
}

export function inspectConnections(nodes: TopologyNode[], edges: TopologyEdge[]): ConnectionCheck[] {
  const map = new Map(nodes.map((node) => [node.id, node]));
  return edges.map((edge) =>
    validateConnection(map.get(edge.sourceId), map.get(edge.targetId), edge.protocol),
  );
}
