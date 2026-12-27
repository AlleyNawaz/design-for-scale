export interface ComparisonDimension {
  id: string;
  label: string;
  left: string;
  right: string;
}

export interface ArchitectureComparison {
  id: string;
  title: string;
  leftName: string;
  rightName: string;
  summary: string;
  dimensions: ComparisonDimension[];
  caution: string;
}

export const ARCHITECTURE_COMPARISONS: ArchitectureComparison[] = [
  {
    id: 'monolith-microservices',
    title: 'Monolith versus microservices',
    leftName: 'Monolith',
    rightName: 'Microservices',
    summary: 'A monolith keeps calls in process. Microservices trade that simplicity for independent deploy and scale.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'One deployable, simpler local reasoning', right: 'Network contracts, versioning, and distributed failure' },
      { id: 'performance', label: 'Performance assumptions', left: 'In-process calls are cheap', right: 'Each hop adds latency and partial failure' },
      { id: 'reliability', label: 'Reliability', left: 'One crash can take every module down', right: 'Faults can stay local if callers isolate them' },
      { id: 'consistency', label: 'Consistency', left: 'Local transactions are easier', right: 'Cross-service workflows need sagas or outbox patterns' },
      { id: 'cost', label: 'Operational cost', left: 'Fewer moving parts', right: 'More deploys, telemetry, and on-call surfaces' },
      { id: 'security', label: 'Security', left: 'One trust boundary inside the process', right: 'Every service hop needs identity and authorization' },
      { id: 'scale', label: 'Scalability', left: 'Scale the whole unit', right: 'Scale hot services independently' },
      { id: 'maintain', label: 'Maintainability', left: 'Module boundaries must stay disciplined', right: 'Team ownership is clearer if data ownership is clear' },
    ],
    caution: 'Neither shape is universally better. Team size, consistency needs, and operational maturity decide.',
  },
  {
    id: 'sql-nosql',
    title: 'SQL versus NoSQL',
    leftName: 'Relational SQL',
    rightName: 'Document or key-value store',
    summary: 'SQL favors constraints and transactions. Document and key-value stores favor flexible records and keyed access.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'Schema and migrations are explicit', right: 'Schema lives more in application code' },
      { id: 'performance', label: 'Performance assumptions', left: 'Joins and indexes are strong for relational queries', right: 'Point lookups are fast; ad hoc joins are weaker' },
      { id: 'reliability', label: 'Reliability', left: 'Mature backup and failover patterns', right: 'Depends on the product and replication model' },
      { id: 'consistency', label: 'Consistency', left: 'Strong transactions are the default teaching model', right: 'Often tunable, sometimes eventual' },
      { id: 'cost', label: 'Operational cost', left: 'Vertical scale hits a ceiling', right: 'Horizontal partition can be cheaper at large key volume' },
      { id: 'security', label: 'Security', left: 'Roles, RLS, and constraints', right: 'Still needs network isolation and scoped credentials' },
      { id: 'scale', label: 'Scalability', left: 'Read replicas help reads, not writes', right: 'Partition keys decide scale and hot spots' },
      { id: 'maintain', label: 'Maintainability', left: 'Constraints catch bad writes early', right: 'Flexible documents can hide incompatible readers' },
    ],
    caution: 'Choose from access patterns and consistency needs, not from fashion.',
  },
  {
    id: 'sync-async',
    title: 'Synchronous versus asynchronous communication',
    leftName: 'Synchronous request',
    rightName: 'Asynchronous queue or stream',
    summary: 'Synchronous calls wait for the answer. Asynchronous work accepts a message and continues later.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'Easier request tracing', right: 'Needs retries, idempotency, and lag monitoring' },
      { id: 'performance', label: 'Performance assumptions', left: 'User waits for every dependency', right: 'User path can return before slow work finishes' },
      { id: 'reliability', label: 'Reliability', left: 'A slow dependency blocks the caller', right: 'Queues absorb spikes if consumers keep up' },
      { id: 'consistency', label: 'Consistency', left: 'Caller sees the result immediately', right: 'Readers may see lag until the consumer finishes' },
      { id: 'cost', label: 'Operational cost', left: 'Fewer brokers', right: 'Broker capacity and dead-letter handling' },
      { id: 'security', label: 'Security', left: 'Auth happens on the request', right: 'Messages need producer and consumer authorization' },
      { id: 'scale', label: 'Scalability', left: 'Caller concurrency tracks dependency latency', right: 'Consumers scale separately from producers' },
      { id: 'maintain', label: 'Maintainability', left: 'Stack traces stay in one request', right: 'Debugging needs correlation ids across hops' },
    ],
    caution: 'Use async for work the user does not need in the same response. Do not hide a required confirmation behind a queue.',
  },
  {
    id: 'single-db-replicas',
    title: 'Single database versus read replicas',
    leftName: 'Single primary',
    rightName: 'Primary plus read replicas',
    summary: 'Replicas add read capacity and failover options. They do not add write capacity.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'One source of truth', right: 'Routing, lag, and failover' },
      { id: 'performance', label: 'Performance assumptions', left: 'All reads and writes share one node', right: 'Reads can move off the primary' },
      { id: 'reliability', label: 'Reliability', left: 'Primary loss is a full outage', right: 'A replica can be promoted, with care' },
      { id: 'consistency', label: 'Consistency', left: 'Reads see committed primary data', right: 'Replica reads can be stale' },
      { id: 'cost', label: 'Operational cost', left: 'Lower', right: 'More storage and replica operations' },
      { id: 'security', label: 'Security', left: 'One store to isolate', right: 'Every replica holds the same sensitive data' },
      { id: 'scale', label: 'Scalability', left: 'Write and read limits are the same machine', right: 'Read scale improves; writes still hit the primary' },
      { id: 'maintain', label: 'Maintainability', left: 'Simpler operations', right: 'Must monitor lag and replica health' },
    ],
    caution: 'Add replicas for read scale or failover, then decide which reads may be stale.',
  },
  {
    id: 'cache-no-cache',
    title: 'Cache versus no cache',
    leftName: 'No cache',
    rightName: 'Cache in front of the store',
    summary: 'A cache reduces origin load for repeated reads and introduces invalidation and stampede risk.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'One read path', right: 'Hit, miss, TTL, and invalidation' },
      { id: 'performance', label: 'Performance assumptions', left: 'Every read pays store latency', right: 'Hits are cheap; misses pay both hops' },
      { id: 'reliability', label: 'Reliability', left: 'Store is always on the path', right: 'Origin must survive a cold cache' },
      { id: 'consistency', label: 'Consistency', left: 'Reads see the store', right: 'Stale values exist until TTL or invalidation' },
      { id: 'cost', label: 'Operational cost', left: 'Store capacity must carry all reads', right: 'Memory cost versus store savings' },
      { id: 'security', label: 'Security', left: 'Authorization stays at the store or service', right: 'Cache keys must not mix private responses' },
      { id: 'scale', label: 'Scalability', left: 'Read scale equals store scale', right: 'Hot keys can still overload one cache node' },
      { id: 'maintain', label: 'Maintainability', left: 'Fewer moving parts', right: 'Need eviction, stampede, and penetration plans' },
    ],
    caution: 'A cache is useful for repeated reads. It is not a substitute for a correct data model.',
  },
  {
    id: 'region',
    title: 'Single region versus multi-region',
    leftName: 'Single region',
    rightName: 'Multi-region',
    summary: 'Multi-region can reduce user latency and survive a regional loss. It complicates consistency and operations.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'One failure domain to operate', right: 'Replication, routing, and conflict handling' },
      { id: 'performance', label: 'Performance assumptions', left: 'Distant users pay cross-region latency', right: 'Users can be served closer to home' },
      { id: 'reliability', label: 'Reliability', left: 'Regional loss is a full outage', right: 'Another region can take traffic if failover is real' },
      { id: 'consistency', label: 'Consistency', left: 'One primary is simpler', right: 'Cross-region writes need a consistency choice' },
      { id: 'cost', label: 'Operational cost', left: 'Lower', right: 'Duplicate capacity and data transfer' },
      { id: 'security', label: 'Security', left: 'One residency boundary', right: 'Data residency and key management multiply' },
      { id: 'scale', label: 'Scalability', left: 'Regional capacity limit', right: 'Traffic can split by geography' },
      { id: 'maintain', label: 'Maintainability', left: 'Simpler deploys', right: 'Every change must consider replica lag and failover' },
    ],
    caution: 'Multi-region is not automatically more reliable. Failover that has never been tested is a hope, not a control.',
  },
  {
    id: 'poll-websocket',
    title: 'Polling versus WebSockets',
    leftName: 'Polling',
    rightName: 'WebSockets',
    summary: 'Polling is simple request/response. WebSockets keep a connection open for server push.',
    dimensions: [
      { id: 'complexity', label: 'Complexity', left: 'Ordinary HTTP', right: 'Connection lifecycle, fan-out, and reconnect' },
      { id: 'performance', label: 'Performance assumptions', left: 'Wasted requests when nothing changed', right: 'Lower update latency, more connection state' },
      { id: 'reliability', label: 'Reliability', left: 'Each poll is independent', right: 'Gateway restart drops sockets' },
      { id: 'consistency', label: 'Consistency', left: 'Client sees data as of the last poll', right: 'Push can be fresher if the server emits correctly' },
      { id: 'cost', label: 'Operational cost', left: 'More request volume', right: 'Connection capacity and idle sockets' },
      { id: 'security', label: 'Security', left: 'Auth on each request', right: 'Authenticate the upgrade and each channel' },
      { id: 'scale', label: 'Scalability', left: 'Scale with RPS', right: 'Scale with concurrent connections' },
      { id: 'maintain', label: 'Maintainability', left: 'Easier to cache and debug', right: 'Need presence, backpressure, and reconnect rules' },
    ],
    caution: 'Use WebSockets when the server must push. Polling is enough when updates can wait.',
  },
];
