import type { ComponentType, NodeKind, Protocol } from '../schema';

export type LibraryCategory =
  | 'Client and access'
  | 'Application'
  | 'Data'
  | 'Messaging'
  | 'Infrastructure';

export interface ComponentLibraryEntry {
  type: ComponentType;
  kind: NodeKind;
  name: string;
  category: LibraryCategory;
  description: string;
  responsibilities: string[];
  useCases: string[];
  performance: string;
  failureBehavior: string;
  security: string;
  relatedLessonIds: string[];
  defaultProtocol: Protocol;
}

export const COMPONENT_LIBRARY: ComponentLibraryEntry[] = [
  {
    type: 'web_client',
    kind: 'client',
    name: 'Web client',
    category: 'Client and access',
    description: 'Browser application that starts user requests and renders responses.',
    responsibilities: ['Collect user actions', 'Send HTTPS requests', 'Handle timeouts visible to the user'],
    useCases: ['Public websites', 'Admin consoles', 'Read-heavy content sites'],
    performance: 'Client latency includes DNS, TLS, and network round trips before any server work starts.',
    failureBehavior: 'A failed request becomes a user-visible error unless the client retries or shows a cached page.',
    security: 'Never trust the browser. Tokens and authorization decisions belong on the server.',
    relatedLessonIds: ['LES-072'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'mobile_client',
    kind: 'client',
    name: 'Mobile client',
    category: 'Client and access',
    description: 'Phone or tablet app that talks to backend APIs over unreliable networks.',
    responsibilities: ['Retry carefully', 'Cache local reads', 'Protect stored tokens'],
    useCases: ['Consumer apps', 'Field tools', 'Offline-first readers'],
    performance: 'Mobile networks add jitter. Timeouts and payload size matter more than on a office LAN.',
    failureBehavior: 'Lost connectivity should pause writes or queue them locally instead of duplicating them blindly.',
    security: 'Store secrets in the platform keystore. Certificate pinning is optional and operationally costly.',
    relatedLessonIds: ['LES-072'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'dns',
    kind: 'cdn',
    name: 'DNS',
    category: 'Client and access',
    description: 'Resolves a hostname to an address before the first application byte is sent.',
    responsibilities: ['Name resolution', 'Traffic steering', 'Failover records'],
    useCases: ['Global entry', 'Blue/green cutover', 'Regional routing'],
    performance: 'A cold DNS lookup adds tens of milliseconds. Cached answers are cheap but can delay failover.',
    failureBehavior: 'If DNS fails, clients cannot find the service even when every server is healthy.',
    security: 'Use DNSSEC where it fits. Do not put secrets in DNS records.',
    relatedLessonIds: ['LES-071'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'cdn',
    kind: 'cdn',
    name: 'CDN',
    category: 'Client and access',
    description: 'Edge cache that serves static or cacheable responses close to users.',
    responsibilities: ['TLS termination', 'Cache hits', 'Origin shield'],
    useCases: ['Static assets', 'Public read APIs with cache headers', 'Media delivery'],
    performance: 'A cache hit avoids origin latency. A miss adds an origin fetch.',
    failureBehavior: 'If the CDN is down, clients may fail even when origin is healthy unless DNS bypass exists.',
    security: 'Cache only responses that are safe to share. Private data needs correct cache keys and headers.',
    relatedLessonIds: ['LES-073'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'load_balancer',
    kind: 'load_balancer',
    name: 'Load balancer',
    category: 'Client and access',
    description: 'Distributes requests across healthy backend instances.',
    responsibilities: ['Health checks', 'Connection distribution', 'Failover'],
    useCases: ['Horizontal service scale', 'Rolling deploys', 'Multi-AZ ingress'],
    performance: 'Adds a small hop. Poor health checks send traffic to slow instances.',
    failureBehavior: 'A single load balancer without a pair or anycast front door is a single point of failure.',
    security: 'Terminate TLS deliberately. Restrict admin ports.',
    relatedLessonIds: ['LES-073'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'api_gateway',
    kind: 'api_gateway',
    name: 'API gateway',
    category: 'Client and access',
    description: 'Public API front door for authentication, rate limits, and routing.',
    responsibilities: ['Authenticate callers', 'Rate limit', 'Route to services', 'Validate requests'],
    useCases: ['Public HTTP APIs', 'Partner APIs', 'Mobile backends'],
    performance: 'Gateway work adds latency. A slow auth check becomes the request floor.',
    failureBehavior: 'If the gateway is down, every public route fails. If auth is down, protected routes should fail closed.',
    security: 'This is a trust boundary. Do not forward unauthenticated traffic to private services.',
    relatedLessonIds: ['LES-085'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'reverse_proxy',
    kind: 'load_balancer',
    name: 'Reverse proxy',
    category: 'Client and access',
    description: 'Terminates client connections and forwards them to internal services.',
    responsibilities: ['Hide internal addresses', 'TLS termination', 'Simple routing'],
    useCases: ['Single service front door', 'Static plus API split', 'Internal ingress'],
    performance: 'Keep-alive and buffering change tail latency. Mis-sized buffers add delay.',
    failureBehavior: 'A proxy crash drops in-flight requests unless clients retry idempotent calls.',
    security: 'Do not expose upstream admin endpoints through the proxy.',
    relatedLessonIds: ['LES-073'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'waf',
    kind: 'api_gateway',
    name: 'Web application firewall',
    category: 'Client and access',
    description: 'Inspects HTTP requests for common attack patterns before they reach the app.',
    responsibilities: ['Block known bad requests', 'Rate suspicious clients', 'Log blocked traffic'],
    useCases: ['Public websites', 'Login endpoints', 'Partner APIs'],
    performance: 'Rule evaluation adds latency. Over-broad rules create false positives.',
    failureBehavior: 'Fail-open keeps the site up and weakens protection. Fail-closed protects the app and can cause an outage.',
    security: 'A WAF is defense in depth. It does not replace authentication or authorization.',
    relatedLessonIds: ['LES-085'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'monolith',
    kind: 'service',
    name: 'Monolith',
    category: 'Application',
    description: 'One deployable application that owns several business capabilities.',
    responsibilities: ['Serve requests', 'Own transactions', 'Keep modules explicit'],
    useCases: ['Early products', 'Strongly consistent workflows', 'Small teams'],
    performance: 'In-process calls are cheap. A single process can still saturate CPU, memory, or the database.',
    failureBehavior: 'A process crash takes every module down together. Scale the whole unit.',
    security: 'One deployable still needs internal authorization between modules and data stores.',
    relatedLessonIds: ['LES-080'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'backend_service',
    kind: 'service',
    name: 'Backend service',
    category: 'Application',
    description: 'Stateless application tier that handles business requests.',
    responsibilities: ['Validate input', 'Apply business rules', 'Call stores and queues'],
    useCases: ['HTTP APIs', 'Domain services', 'BFF layers'],
    performance: 'CPU time, downstream calls, and connection pools dominate latency.',
    failureBehavior: 'A crashed replica should be removed by health checks. Shared dependencies can still fail the whole tier.',
    security: 'Authenticate callers. Authorize every sensitive action. Do not trust gateway headers alone.',
    relatedLessonIds: ['LES-080'],
    defaultProtocol: 'gRPC',
  },
  {
    type: 'microservice',
    kind: 'service',
    name: 'Microservice',
    category: 'Application',
    description: 'Independently deployable service with a narrow ownership boundary.',
    responsibilities: ['Own one capability', 'Publish a contract', 'Fail independently'],
    useCases: ['Large teams', 'Independent scale', 'Clear data ownership'],
    performance: 'Network hops and fan-out replace in-process calls. Tail latency compounds.',
    failureBehavior: 'One service can fail without taking every other service down, unless callers retry without limits.',
    security: 'Service identity and mutual authentication matter once the network is no longer trusted.',
    relatedLessonIds: ['LES-080'],
    defaultProtocol: 'gRPC',
  },
  {
    type: 'worker',
    kind: 'worker',
    name: 'Worker',
    category: 'Application',
    description: 'Background consumer that processes jobs outside the request path.',
    responsibilities: ['Pull work', 'Process idempotently', 'Acknowledge or retry'],
    useCases: ['Email', 'Image processing', 'Analytics fan-out'],
    performance: 'Throughput depends on consumer count, processing time, and partition count.',
    failureBehavior: 'A crash before ack causes redelivery. Without idempotency, the job runs twice.',
    security: 'Workers need least-privilege credentials for queues and stores.',
    relatedLessonIds: ['LES-119'],
    defaultProtocol: 'AMQP',
  },
  {
    type: 'scheduler',
    kind: 'worker',
    name: 'Scheduler',
    category: 'Application',
    description: 'Starts periodic or delayed work on a clock.',
    responsibilities: ['Emit due jobs', 'Avoid duplicate ticks', 'Record last run'],
    useCases: ['Nightly reports', 'Retries', 'Lease renewal'],
    performance: 'A single scheduler is simple. Duplicate schedulers need locking or leader election.',
    failureBehavior: 'If the scheduler dies, jobs stall. If two schedulers run, jobs may double.',
    security: 'Scheduled jobs often run with powerful credentials. Limit what they can touch.',
    relatedLessonIds: ['LES-119'],
    defaultProtocol: 'AMQP',
  },
  {
    type: 'auth_service',
    kind: 'service',
    name: 'Authentication service',
    category: 'Application',
    description: 'Issues and verifies identity for users and services.',
    responsibilities: ['Login', 'Token issue', 'Token verification', 'Session revoke'],
    useCases: ['User login', 'API keys', 'Service-to-service identity'],
    performance: 'Every protected request may wait on token verification. Cache public keys carefully.',
    failureBehavior: 'If auth is down, protected routes should fail closed. Public read routes may degrade.',
    security: 'This is a high-value target. Protect secrets, rotate keys, and audit admin actions.',
    relatedLessonIds: ['LES-086'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'relational_db',
    kind: 'database',
    name: 'Relational database',
    category: 'Data',
    description: 'Authoritative transactional store with SQL queries and constraints.',
    responsibilities: ['Durable writes', 'Transactions', 'Indexes', 'Constraints'],
    useCases: ['Ledgers', 'Orders', 'User accounts'],
    performance: 'Indexes, connection pools, and write contention dominate. Reads can move to replicas.',
    failureBehavior: 'Primary loss needs failover. Replicas can serve stale reads during lag.',
    security: 'Keep the database off the public internet. Use least-privilege roles and encryption.',
    relatedLessonIds: ['LES-090'],
    defaultProtocol: 'SQL',
  },
  {
    type: 'document_db',
    kind: 'database',
    name: 'Document database',
    category: 'Data',
    description: 'Stores flexible documents, usually keyed by id, with secondary indexes.',
    responsibilities: ['Document reads and writes', 'Secondary indexes', 'Replication'],
    useCases: ['Catalogs', 'Content', 'Evolving schemas'],
    performance: 'Good for keyed access. Cross-document transactions and joins are more limited than SQL.',
    failureBehavior: 'Replica lag and partition keys decide whether a read is fresh and local.',
    security: 'Document stores still need network isolation and scoped credentials.',
    relatedLessonIds: ['LES-090'],
    defaultProtocol: 'TCP',
  },
  {
    type: 'key_value',
    kind: 'cache',
    name: 'Key-value store',
    category: 'Data',
    description: 'Low-latency store for small values addressed by key.',
    responsibilities: ['Get and set by key', 'TTL', 'Optional persistence'],
    useCases: ['Sessions', 'Feature flags', 'Hot counters'],
    performance: 'Excellent for point lookups. Poor for ad hoc queries.',
    failureBehavior: 'Memory stores can lose data on restart unless persistence or replication is configured.',
    security: 'Do not store raw secrets without encryption and access control.',
    relatedLessonIds: ['LES-074'],
    defaultProtocol: 'TCP',
  },
  {
    type: 'cache',
    kind: 'cache',
    name: 'Cache',
    category: 'Data',
    description: 'In-memory tier that absorbs repeated reads in front of a slower store.',
    responsibilities: ['Serve hits', 'Fill misses', 'Evict under memory pressure'],
    useCases: ['Hot keys', 'Session reads', 'Computed responses'],
    performance: 'Hit ratio decides origin load. A stampede can overload the database after expiry.',
    failureBehavior: 'Cache loss sends traffic to origin. Origin must survive a cold cache.',
    security: 'Cache keys must include tenant and auth context when responses are private.',
    relatedLessonIds: ['LES-074'],
    defaultProtocol: 'TCP',
  },
  {
    type: 'search',
    kind: 'search',
    name: 'Search engine',
    category: 'Data',
    description: 'Inverted index for full-text, faceted, and fuzzy queries.',
    responsibilities: ['Index documents', 'Serve queries', 'Stay eventually consistent with the source of truth'],
    useCases: ['Product search', 'Log search', 'Autocomplete'],
    performance: 'Query cost depends on index size, filters, and shard fan-out.',
    failureBehavior: 'Search can lag the primary store. It is usually not the system of record.',
    security: 'Filter results by authorization. An index leak is a data leak.',
    relatedLessonIds: ['LES-124'],
    defaultProtocol: 'HTTPS',
  },
  {
    type: 'object_store',
    kind: 'object_store',
    name: 'Object storage',
    category: 'Data',
    description: 'Durable blob store for media, backups, and immutable artifacts.',
    responsibilities: ['Store objects', 'Serve large payloads', 'Lifecycle rules'],
    useCases: ['Images', 'Backups', 'Data lake files'],
    performance: 'High throughput, higher first-byte latency than memory or local disk.',
    failureBehavior: 'Regional durability is high. Application bugs can still delete or overwrite objects.',
    security: 'Use private buckets, signed URLs, and encryption. Public buckets leak data.',
    relatedLessonIds: ['LES-090'],
    defaultProtocol: 'S3',
  },
  {
    type: 'read_replica',
    kind: 'replica',
    name: 'Read replica',
    category: 'Data',
    description: 'Follower copy that scales reads and does not accept authoritative writes.',
    responsibilities: ['Apply replication stream', 'Serve read queries', 'Promote only during failover'],
    useCases: ['Read-heavy APIs', 'Reporting', 'Failover standby'],
    performance: 'Replicas add read capacity. They do not add write capacity.',
    failureBehavior: 'Lag creates stale reads. A replica is not a backup.',
    security: 'Replicas hold the same sensitive data as the primary and need the same isolation.',
    relatedLessonIds: ['LES-090'],
    defaultProtocol: 'SQL',
  },
  {
    type: 'message_queue',
    kind: 'queue',
    name: 'Message queue',
    category: 'Messaging',
    description: 'Durable buffer that decouples producers from consumers.',
    responsibilities: ['Accept messages', 'Deliver to consumers', 'Retry and dead-letter'],
    useCases: ['Background jobs', 'Spike absorption', 'Workflow handoff'],
    performance: 'Queueing delay grows when produce rate exceeds consume rate.',
    failureBehavior: 'At-least-once delivery is common. Consumers must tolerate duplicates.',
    security: 'Authorize producers and consumers separately. Encrypt payloads that carry secrets.',
    relatedLessonIds: ['LES-119'],
    defaultProtocol: 'AMQP',
  },
  {
    type: 'event_stream',
    kind: 'queue',
    name: 'Event stream',
    category: 'Messaging',
    description: 'Partitioned append-only log that consumers read by offset.',
    responsibilities: ['Append events', 'Retain by time or size', 'Track consumer offsets'],
    useCases: ['Event-driven systems', 'Change data capture', 'Fan-out to many readers'],
    performance: 'Partition count caps useful consumer parallelism inside one group.',
    failureBehavior: 'Ordering is per partition, not global. Replays re-deliver history.',
    security: 'Retention means old events remain readable. Control who can consume each topic.',
    relatedLessonIds: ['LES-120'],
    defaultProtocol: 'STREAM',
  },
  {
    type: 'websocket_gateway',
    kind: 'service',
    name: 'WebSocket gateway',
    category: 'Messaging',
    description: 'Holds long-lived bidirectional connections for push and chat.',
    responsibilities: ['Upgrade connections', 'Fan out messages', 'Track presence'],
    useCases: ['Chat', 'Live dashboards', 'Collaborative editing signals'],
    performance: 'Connection count, not only RPS, becomes the capacity limit.',
    failureBehavior: 'A gateway restart drops sockets. Clients must reconnect and resubscribe.',
    security: 'Authenticate the upgrade. Authorize each channel. Do not broadcast private events.',
    relatedLessonIds: ['LES-085'],
    defaultProtocol: 'WebSocket',
  },
  {
    type: 'monitor',
    kind: 'service',
    name: 'Monitoring system',
    category: 'Infrastructure',
    description: 'Collects metrics, logs, and traces so operators can see failures.',
    responsibilities: ['Ingest telemetry', 'Alert on SLOs', 'Support incident review'],
    useCases: ['Latency SLOs', 'Error budgets', 'Capacity planning'],
    performance: 'Telemetry should not sit on the user request path unless it is sampled carefully.',
    failureBehavior: 'If monitoring is down, the product may still run while operators are blind.',
    security: 'Logs can contain tokens and personal data. Redact and restrict access.',
    relatedLessonIds: ['LES-110'],
    defaultProtocol: 'HTTPS',
  },
];

export const COMPONENT_LIBRARY_BY_TYPE = Object.fromEntries(
  COMPONENT_LIBRARY.map((entry) => [entry.type, entry]),
) as Record<ComponentType, ComponentLibraryEntry>;

export const LIBRARY_CATEGORIES: LibraryCategory[] = [
  'Client and access',
  'Application',
  'Data',
  'Messaging',
  'Infrastructure',
];

export function defaultComponentType(kind: NodeKind): ComponentType {
  switch (kind) {
    case 'client':
      return 'web_client';
    case 'cdn':
      return 'cdn';
    case 'load_balancer':
      return 'load_balancer';
    case 'api_gateway':
      return 'api_gateway';
    case 'service':
      return 'backend_service';
    case 'worker':
      return 'worker';
    case 'cache':
      return 'cache';
    case 'queue':
      return 'message_queue';
    case 'database':
      return 'relational_db';
    case 'replica':
      return 'read_replica';
    case 'object_store':
      return 'object_store';
    case 'search':
      return 'search';
  }
}
