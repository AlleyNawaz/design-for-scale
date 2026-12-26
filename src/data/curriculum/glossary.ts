export interface CurriculumGlossaryEntry {
  term: string;
  definition: string;
  explanation: string;
  example: string;
  related: string[];
  lessonIds: string[];
}

/**
 * Central curriculum glossary. Every lessonIds value must be a published structured lesson.
 * Domain glossaries remain in their own modules. This list is the shared engineering vocabulary.
 */
export const CURRICULUM_GLOSSARY: CurriculumGlossaryEntry[] = [
  {
    term: 'Latency',
    definition: 'The time one request or operation waits before it finishes.',
    explanation:
      'Latency is a duration, usually measured in milliseconds. A cache hit has lower latency than a database miss because the answer is nearby. Tail latency, such as p99, describes the slowest requests, not the average.',
    example: 'A profile read that waits 80 ms for the database has 80 ms of latency for that request.',
    related: ['Throughput', 'Caching'],
    lessonIds: ['LES-024', 'LES-080', 'LES-097'],
  },
  {
    term: 'Throughput',
    definition: 'How many operations a system finishes in a unit of time.',
    explanation:
      'Throughput is a rate, such as requests per second. High throughput does not guarantee low latency. A queue can finish many jobs per second while each job still waits a long time.',
    example: 'An API that completes 2,000 requests per second has a throughput of 2,000 RPS.',
    related: ['Latency', 'Backpressure'],
    lessonIds: ['LES-024', 'LES-097', 'LES-110'],
  },
  {
    term: 'Availability',
    definition: 'The share of time or requests for which a service successfully answers.',
    explanation:
      'Availability is often written in nines, such as 99.9 percent. It is not the same as durability. A service can be up and still lose data, or keep data and still be down.',
    example: 'An SLO of 99.9 percent monthly availability allows about 43.8 minutes of failed service in a 30-day month.',
    related: ['Durability', 'Fault tolerance'],
    lessonIds: ['LES-110', 'LES-102', 'LES-113'],
  },
  {
    term: 'Durability',
    definition: 'The promise that committed data survives crashes and remains recoverable.',
    explanation:
      'Durability depends on writing to stable storage and keeping recoverable copies. Replication copies data quickly, including mistakes. Tested backups and point-in-time recovery are what make durability operational.',
    example: 'A database that fsyncs the write-ahead log before acknowledging COMMIT is protecting durability.',
    related: ['Replication', 'Availability'],
    lessonIds: ['LES-061', 'LES-062', 'LES-063'],
  },
  {
    term: 'Consistency',
    definition: 'The rules for which writes a reader is allowed to observe.',
    explanation:
      'Consistency is not one switch. Linearizability makes a single object look like one atomic copy. Eventual consistency only promises that replicas converge after writes stop. Product settings often tune this per query.',
    example: 'After updating a profile, a read-your-writes rule means the same user should see the new name immediately.',
    related: ['Eventual consistency', 'Replication'],
    lessonIds: ['LES-088', 'LES-089', 'LES-062'],
  },
  {
    term: 'Concurrency',
    definition: 'Multiple tasks making progress in overlapping time.',
    explanation:
      'Concurrency is about structure: many requests or threads in flight. Parallelism is about running at the same instant on multiple cores. Concurrent code needs rules for shared state, or it produces races.',
    example: 'Two checkout requests updating the same inventory row at once are concurrent.',
    related: ['Race condition', 'Deadlock'],
    lessonIds: ['LES-037', 'LES-038', 'LES-062'],
  },
  {
    term: 'Idempotency',
    definition: 'Repeating an operation has the same effect as doing it once.',
    explanation:
      'Networks retry. If a payment request times out, the client may send it again. An idempotency key lets the server return the first result instead of charging twice.',
    example: 'A POST /payments request carries Idempotency-Key: 7f3c. A retry with the same key returns the original payment.',
    related: ['At-least-once delivery', 'Partial failure'],
    lessonIds: ['LES-086', 'LES-087', 'LES-120'],
  },
  {
    term: 'Replication',
    definition: 'Keeping copies of the same data on more than one machine.',
    explanation:
      'Replication improves fault tolerance and can scale reads. Copies lag, so readers can see stale data. Failover must fence the old leader or two primaries can accept conflicting writes.',
    example: 'A PostgreSQL primary streams WAL to a standby in another availability zone.',
    related: ['Consistency', 'Sharding'],
    lessonIds: ['LES-063', 'LES-088', 'LES-092'],
  },
  {
    term: 'Sharding',
    definition: 'Splitting data across multiple independent database servers by a shard key.',
    explanation:
      'Sharding scales writes past one primary. Cross-shard joins and transactions become expensive. A bad shard key creates a hot shard that absorbs most traffic.',
    example: 'A multi-tenant SaaS stores each tenant on a shard chosen by tenant_id.',
    related: ['Partitioning', 'Replication'],
    lessonIds: ['LES-063', 'LES-090', 'LES-125'],
  },
  {
    term: 'Partitioning',
    definition: 'Splitting one logical table or topic into smaller pieces.',
    explanation:
      'Database partitioning often happens inside one server. Kafka partitioning splits a topic into ordered logs. Sharding is the multi-server form of the same idea: choose a key, accept cross-piece limits.',
    example: 'An orders table partitioned by month keeps each physical chunk smaller for vacuum and queries.',
    related: ['Sharding', 'Horizontal scaling'],
    lessonIds: ['LES-063', 'LES-119', 'LES-090'],
  },
  {
    term: 'Serialization',
    definition: 'Turning an in-memory value into bytes that can be stored or sent.',
    explanation:
      'JSON, Protocol Buffers, and Avro are serialization formats. The receiver must deserialize with a compatible schema. Schema changes need compatibility rules or old readers break.',
    example: 'A service serializes an Order object to JSON before writing it to a Kafka topic.',
    related: ['Deserialization', 'API compatibility'],
    lessonIds: ['LES-085', 'LES-121', 'LES-003'],
  },
  {
    term: 'Deserialization',
    definition: 'Turning stored or received bytes back into an in-memory value.',
    explanation:
      'Deserialization must reject unexpected types and untrusted payloads. Deserializing attacker-controlled objects can become remote code execution in unsafe libraries.',
    example: 'A webhook handler parses the raw JSON body only after the signature check succeeds.',
    related: ['Serialization', 'Authentication'],
    lessonIds: ['LES-085', 'LES-086', 'LES-116'],
  },
  {
    term: 'Deadlock',
    definition: 'Two or more tasks wait forever because each holds a resource the other needs.',
    explanation:
      'Deadlock requires mutual exclusion, hold-and-wait, no preemption, and circular wait. Locking resources in a global order breaks circular wait.',
    example: 'Transfer A to B locks A then B, while transfer B to A locks B then A. Both wait forever.',
    related: ['Race condition', 'Concurrency'],
    lessonIds: ['LES-038', 'LES-062'],
  },
  {
    term: 'Race condition',
    definition: 'The result depends on the unpredictable timing of concurrent operations.',
    explanation:
      'A check-then-act sequence is a common race: two requests both see stock = 1 and both sell the last item. Atomic updates, locks, or transactions close the window.',
    example: 'Two threads read balance 100, both subtract 80, and the last write leaves 20 instead of rejecting one withdrawal.',
    related: ['Concurrency', 'Idempotency'],
    lessonIds: ['LES-037', 'LES-062', 'LES-101'],
  },
  {
    term: 'Backpressure',
    definition: 'A slow consumer signals the producer to stop or slow down.',
    explanation:
      'Without backpressure, queues grow until memory or disk fills. Prefetch limits, bounded queues, and HTTP 429 responses are practical forms of backpressure.',
    example: 'A worker sets prefetch to 10 so the broker does not dump 10,000 unacked jobs into one process.',
    related: ['Throughput', 'Rate limiting'],
    lessonIds: ['LES-119', 'LES-086', 'LES-095'],
  },
  {
    term: 'Fault tolerance',
    definition: 'The ability to keep providing a correct service after some components fail.',
    explanation:
      'Fault tolerance uses redundancy, retries with limits, timeouts, and failover. Retrying a non-idempotent write is not fault tolerance. It can duplicate the failure.',
    example: 'A service with two healthy replicas can lose one instance and still serve traffic.',
    related: ['Replication', 'Availability'],
    lessonIds: ['LES-087', 'LES-095', 'LES-113'],
  },
  {
    term: 'Observability',
    definition: 'The ability to understand internal system state from its outputs.',
    explanation:
      'Metrics, logs, and traces answer different questions. Metrics show rates and percentiles. Logs show events. Traces show one request across services. Observability supports SLOs. It does not replace them.',
    example: 'A trace shows that checkout latency comes from a slow inventory query, not from the payment API.',
    related: ['Availability', 'Latency'],
    lessonIds: ['LES-110', 'LES-111', 'LES-112'],
  },
  {
    term: 'Horizontal scaling',
    definition: 'Adding more machines to share load.',
    explanation:
      'Horizontal scaling helps when work can be partitioned. Shared state, hot keys, and coordination limit how far it goes. Adding machines without measuring the bottleneck wastes money.',
    example: 'An API tier grows from 2 to 8 identical stateless servers behind a load balancer.',
    related: ['Vertical scaling', 'Load balancing'],
    lessonIds: ['LES-096', 'LES-074', 'LES-104'],
  },
  {
    term: 'Vertical scaling',
    definition: 'Giving one machine more CPU, memory, or disk.',
    explanation:
      'Vertical scaling is often the simplest first step. It has a hardware ceiling and usually keeps a single point of failure unless paired with replicas.',
    example: 'Moving PostgreSQL from 16 GB to 64 GB of RAM to keep the working set in memory.',
    related: ['Horizontal scaling', 'Caching'],
    lessonIds: ['LES-096', 'LES-063', 'LES-011'],
  },
  {
    term: 'Eventual consistency',
    definition: 'If writes stop, replicas eventually converge to the same value.',
    explanation:
      'Eventual consistency does not say how long "eventually" takes, and it does not promise that a reader sees the latest write. Applications that need read-your-writes must pin reads or track versions.',
    example: 'A like counter updated in one region may appear a second later in another region.',
    related: ['Consistency', 'Replication'],
    lessonIds: ['LES-089', 'LES-088', 'LES-066'],
  },
  {
    term: 'Caching',
    definition: 'Keeping a nearby copy of expensive data so later requests can reuse it.',
    explanation:
      'A cache hit reuses the copy. A cache miss loads the source. TTL, eviction, and invalidation decide how long the copy lives and when it is removed. Caches can serve stale data.',
    example: 'After the first homepage render, later visitors read the HTML from Redis instead of rebuilding it.',
    related: ['Latency', 'Invalidation'],
    lessonIds: ['LES-080', 'LES-075', 'LES-098'],
  },
  {
    term: 'Lockfile',
    definition: 'A file that pins the exact dependency versions a project installs.',
    explanation:
      'package.json often allows a version range. The lockfile records the resolved graph so CI and laptops install the same packages. Deleting the lockfile makes builds drift.',
    example: 'A caret range ^1.2.0 can install 1.2.4 today and 1.3.0 tomorrow unless the lockfile pins 1.2.4.',
    related: ['Semantic versioning', 'Supply chain'],
    lessonIds: ['LES-054', 'LES-118'],
  },
  {
    term: 'Code review',
    definition: 'A structured inspection of a proposed change before it joins the shared branch.',
    explanation:
      'Review looks for correctness, security, contracts, tests, and maintainability. Formatting nits should not hide a blocking defect. Comments should be specific and actionable.',
    example: 'A reviewer blocks a pull request that concatenates user input into SQL, even if the code is neatly formatted.',
    related: ['Pull request', 'Blocking defect'],
    lessonIds: ['LES-052', 'LES-159'],
  },
  {
    term: 'Semantic versioning',
    definition: 'A MAJOR.MINOR.PATCH scheme that signals breaking, additive, and compatible changes.',
    explanation:
      'MAJOR changes break existing callers. MINOR changes add compatible behavior. PATCH changes fix bugs without changing the contract. Adding an optional field is usually MINOR. Removing a field is MAJOR.',
    example: 'Renaming userId to accountId and deleting userId is a MAJOR change for clients that still read userId.',
    related: ['API contract', 'Lockfile'],
    lessonIds: ['LES-054', 'LES-084'],
  },
];
