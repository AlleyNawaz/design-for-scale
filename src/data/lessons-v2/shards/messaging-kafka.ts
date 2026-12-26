import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const MESSAGING_KAFKA_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-119',
    domainId: 'DOM-19',
    courseId: 'CRS-31',
    moduleId: 'MOD-31-01',
    lessonType: 'distributed',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-081', 'LES-088'],
    relatedLessonIds: ['LES-090', 'LES-094', 'LES-095'],
    prevLessonId: 'LES-118',
    nextLessonId: 'LES-120',
    tags: ['kafka', 'rabbitmq', 'message-queues', 'pub-sub', 'partitions', 'kraft'],
    title: 'Queues vs Pub/Sub vs Event Logs (RabbitMQ vs Kafka Internals)',
    summary: 'Compare destructive task queues (RabbitMQ), push-based pub/sub routing, and durable append-only event logs (Kafka). Understand partitions, offsets, consumer groups, ISR replication, KRaft vs ZooKeeper, and cloud messaging options.',
    outcomePreview: 'You will pick the right broker architecture for work queues, complex routing, or replayable event streaming.',
    whyItMatters: 'Treating Kafka like a simple RabbitMQ task queue causes head-of-line blocking and replay pain, while forcing a destructive queue to serve analytics replay loses history permanently.',
    learningObjectives: [
      'Compare destructive ACK deletion in RabbitMQ with retained append-only offset logs in Kafka.',
      'Explain Kafka topics, partitions, replicas, In-Sync Replicas (ISR), sequential disk I/O, zero-copy sendfile, and modern KRaft metadata quorums vs historical ZooKeeper.',
    ],
    prerequisiteReview: [
      { concept: 'Async Workers & Queues', recap: 'Decoupling slow work keeps user-facing API latency low.', lessonId: 'LES-081' },
      { concept: 'Leader-Follower Replication', recap: 'Replicas copy ordered updates to tolerate broker crashes.', lessonId: 'LES-088' },
    ],
    coreExplanation: {
      intuition: 'RabbitMQ works like a smart post office that hands each letter to one worker and shreds it once stamped done. Kafka works like an immutable shared ledger book where every team keeps its own bookmark (offset) and can flip backward to re-read pages anytime.',
      definition: 'Message brokers decouple producers from consumers using queues (point-to-point destructive removal), pub/sub exchanges (fan-out/topic routing), or partitioned append-only commit logs (durable retention with consumer-tracked offsets).',
      keyTerms: [
        { term: 'Partition & Offset', meaning: 'Ordered append-only log shard inside a Kafka topic; each record gets a sequential integer offset.' },
        { term: 'In-Sync Replica (ISR)', meaning: 'Follower replicas caught up to the partition leader within configured lag thresholds.' },
        { term: 'Consumer Group', meaning: 'Pool of workers splitting partitions so each partition goes to at most one consumer in the group.' },
        { term: 'KRaft', meaning: 'Modern Kafka Raft metadata quorum replacing the external ZooKeeper cluster (standard since Kafka 3.x/4.0).' },
      ],
      mechanics: [
        'A queue hands each job to one worker and removes it after acknowledgement. Pub/sub fans one message out to many subscribers. An event log keeps an ordered history so consumers can replay from their own offset.',
        'Kafka appends records sequentially to disk segments backed by the OS page cache and serves consumers via zero-copy sendfile, avoiding extra user-space copies.',
        'RabbitMQ routes messages through Direct, Fanout, Topic, or Headers exchanges into durable queues. Prefetch limits cap unacked in-flight items per worker.',
        'Delivery guarantees are a later topic. Brokers commonly retry, so consumers should expect duplicates unless they store idempotency keys. LES-120 covers at-most-once, at-least-once, and effectively-once.',
      ],
      internalSteps: [
        'Producer hashes key -> selects target topic partition -> sends batch to partition leader.',
        'Leader appends to log segment, replicates to ISR followers, and advances high watermark.',
        'Consumer group coordinator assigns partitions (1 partition -> max 1 consumer per group).',
        'Consumer polls batches starting at its committed offset and commits progress after work finishes.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les119-kafka-groups',
        kind: 'architecture',
        title: 'Kafka Topic Partitions Mapped to Consumer Group',
        caption: 'Adding a 4th consumer to a 3-partition topic leaves the 4th consumer completely idle.',
        explanation: 'Each partition is ordered independently and read exclusively by one worker inside a single consumer group.',
        items: [
          { label: 'Producer', detail: 'hash(order_id) % 3', tone: 'accent' },
          { label: 'Partition 0', detail: 'offs 0..120 -> C1', tone: 'ok' },
          { label: 'Partition 1', detail: 'offs 0..95 -> C2', tone: 'ok' },
          { label: 'Partition 2', detail: 'offs 0..110 -> C3', tone: 'ok' },
          { label: 'Consumer C4', detail: 'Idle (no partition)', tone: 'warn' },
        ],
      },
      {
        id: 'diag-les119-broker-compare',
        kind: 'comparison',
        title: 'Messaging Systems Comparison Matrix',
        caption: 'Choose based on retention, replay, routing complexity, and operations budget.',
        explanation: 'Managed services (SQS, SNS, Kinesis, GCP Pub/Sub, Azure Service Bus/Event Hubs) trade self-hosted tuning for lower ops burden.',
        table: {
          headers: ['System', 'Core Model', 'Replay', 'Key Strength'],
          rows: [
            ['Apache Kafka', 'Partitioned append log', 'Yes (retention/compaction)', 'High throughput, multi-group replay'],
            ['RabbitMQ', 'Smart broker / queues', 'No (deleted on ACK)', 'Rich exchange routing, per-msg TTL/priority'],
            ['Apache Pulsar', 'Decoupled broker + BookKeeper', 'Yes (tiered storage)', 'Queue + stream semantics, geo-replication'],
            ['Redis Streams', 'In-memory log + groups', 'Limited by RAM', 'Ultra-low latency small/medium streams'],
            ['SQS / SNS / Pub/Sub', 'Managed cloud queue/pub-sub', 'Limited (Kinesis/Event Hubs longer)', 'Zero cluster ops, elastic scaling'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Choosing between RabbitMQ, Kafka, and Celery for 3 features',
        scenario: 'Platform needs PDF invoice rendering, rich topic routing for support alerts, and an order event backbone read by 4 teams.',
        steps: [
          'PDF rendering: discrete task with per-job retries and priority -> task queue (RabbitMQ / SQS / Celery).',
          'Support alerts: wildcard routing (`billing.critical.*`) -> RabbitMQ topic exchange or SNS fan-out.',
          'Order events for billing, search, analytics, and replay -> Apache Kafka topic keyed by `order_id`.',
        ],
        conclusion: 'Real architectures often pair a task queue for background jobs with an event log for durable cross-service streaming.',
      },
    ],
    codeExamples: [
      {
        title: 'Deterministic partition routing and consumer lag calculator',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function hashPartition(key, numPartitions) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h % numPartitions;
}
const keys = ['order-101', 'order-102', 'order-101', 'order-103'];
console.log('routing:', keys.map((k) => k + '->p' + hashPartition(k, 3)).join(', '));
const logEnd = [120, 95, 110];
const committed = [100, 95, 80];
const totalLag = logEnd.reduce((sum, end, i) => sum + (end - committed[i]), 0);
console.log('totalLag:', totalLag);`,
        explanation: [
          'Hashing the entity key keeps all events for order-101 inside partition 0 in order.',
          'Consumer lag sums (logEndOffset - committedOffset) across every assigned partition.',
        ],
        expectedOutput: `routing: order-101->p0, order-102->p1, order-101->p0, order-103->p2
totalLag: 50`,
        executionVerified: true,
        complexity: { time: 'O(k + p)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Powers event-driven microservices, CDC pipelines, activity tracking, and async job execution.',
      realSystems: [
        { system: 'Apache Kafka (KRaft)', howUsed: 'Durable partitioned log backing independent billing, search, and analytics consumer groups.' },
        { system: 'RabbitMQ Quorum Queues', howUsed: 'Reliable work distribution with wildcard routing and per-message TTL/DLX controls.' },
      ],
    },
    tradeoffs: {
      benefits: ['Decouples producer and consumer availability, absorbs spikes, and enables independent replay in log brokers.'],
      costsAndLimits: ['Adds operational monitoring (lag, under-replicated partitions), eventual consistency, and schema governance needs.'],
      whenToUse: ['Multiple consumers need independent replay (Kafka) or background tasks need flexible routing/ACKs (RabbitMQ/SQS).'],
      whenNotToUse: ['Simple synchronous CRUD calls where an immediate response is required and no second consumer exists.'],
      alternatives: [
        { option: 'Direct HTTP/gRPC', strengths: 'Simple debugging, immediate response', weaknesses: 'Tight temporal coupling', bestFor: 'Queries and low-fanout sync RPCs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Scaling consumer pods higher than partition count expecting lag to shrink.', whyItHappens: 'Assuming multiple consumers inside one group share a single partition.', howToAvoid: 'Size partitions for peak parallelism or use async worker pools cautiously when order is not required.' },
      { mistake: 'Mixing ZooKeeper and KRaft documentation as identical architectures.', whyItHappens: 'Reading outdated blog posts.', howToAvoid: 'Check Kafka version (KRaft became production-ready in 3.3+ and replaces ZooKeeper in 4.0).' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A topic has 6 partitions and 10 consumer instances inside ONE consumer group. How many consumers actively read partitions?',
        options: ['10 consumers', '6 consumers (4 sit idle)', '1 consumer total', '3 consumers'],
        correctIndex: 1,
        explanation: 'Each partition is assigned to at most one consumer inside a given consumer group.',
      },
      {
        id: 'q2',
        question: 'How does Kafka differ fundamentally from RabbitMQ on message consumption?',
        options: ['Kafka deletes messages on ACK immediately', 'Kafka retains records per retention/compaction rules and tracks consumer offsets', 'RabbitMQ cannot route by key', 'Kafka only allows 1 consumer group'],
        correctIndex: 1,
        explanation: 'Retained offsets enable replay and multiple independent consumer groups.',
      },
    ],
    exercises: [
      {
        id: 'ex-les119-1',
        title: 'Pick the right broker for 4 workloads',
        prompt: 'Choose Queue (RabbitMQ/SQS) or Event Log (Kafka) for: (a) image resize jobs, (b) clickstream analytics + ML backfill, (c) wildcard email routing, (d) immutable audit log.',
        requirements: ['Justify each choice using replay and routing needs.'],
        hints: ['Ask whether multiple teams need historical replay.'],
        evaluationCriteria: ['Correct model matched to all 4 workloads.'],
        solution: '(a) Queue: delete after worker finishes. (b) Event Log: replay + multiple teams. (c) Queue/Pub-Sub with topic exchange. (d) Event Log: durable retention.',
      },
    ],
    interviewConnection: {
      summary: 'Top-frequency backend and data engineering architecture comparison.',
      qbankSubjects: ['data-engineering', 'distributed-systems'],
      commonPrompts: [
        'Compare Apache Kafka and RabbitMQ architecture, ordering, and replay.',
        'Why do extra consumers sit idle when scaling past Kafka partition count?',
      ],
      followUps: ['How did KRaft replace ZooKeeper?', 'What makes Kafka sequential disk I/O fast?'],
    },
    furtherLearning: [
      { title: 'At-Most-Once, At-Least-Once, Effectively-Once, Ordering and DLQs', reason: 'Handle retries, offset commit crashes, and poison pills cleanly.', lessonId: 'LES-120' },
    ],
    references: [
      { title: 'Apache Kafka Documentation: Design & KRaft', url: 'https://kafka.apache.org/documentation/', kind: 'doc', note: 'Official broker, partition, ISR, and KRaft specification.' },
      { title: 'RabbitMQ Documentation: Exchanges & Queues', url: 'https://www.rabbitmq.com/docs/queues', kind: 'doc', note: 'Official AMQP routing, prefetch, and quorum queue docs.' },
    ],
  },
  {
    id: 'LES-120',
    domainId: 'DOM-19',
    courseId: 'CRS-31',
    moduleId: 'MOD-31-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-119', 'LES-094'],
    relatedLessonIds: ['LES-087', 'LES-095', 'LES-121'],
    prevLessonId: 'LES-119',
    nextLessonId: 'LES-121',
    tags: ['delivery-guarantees', 'idempotency', 'dlq', 'poison-pill', 'offset-commit'],
    title: 'At-Most-Once, At-Least-Once, Effectively-Once, Ordering and DLQs',
    summary: 'Trace offset commit timing before vs after processing, handle duplicate deliveries with durable idempotency keys, understand exactly-once boundaries, and isolate poison messages using retry topics and Dead-Letter Queues (DLQs).',
    outcomePreview: 'You will build resilient consumers that never lose events silently or stall behind a single malformed message.',
    whyItMatters: 'One malformed poison pill crashing a consumer loop halts an entire partition, and committing offsets before processing silently drops paid orders during deploys.',
    learningObjectives: [
      'Trace how offset commit timing (before vs after side effect) produces at-most-once loss vs at-least-once duplication.',
      'Design poison-message isolation using bounded backoff retry topics, Dead-Letter Queues (DLQs), and durable idempotent consumer deduplication.',
    ],
    prerequisiteReview: [
      { concept: 'Transactional Outbox & Sagas', recap: 'DB commit + broker publish cannot share one plain transaction.', lessonId: 'LES-094' },
    ],
    coreExplanation: {
      intuition: 'Marking a task done before you actually do it means losing work if you trip halfway. Marking it done after you do it means you might accidentally do it twice if the lights go out before your checkmark saves.',
      definition: 'At-most-once commits before processing (may lose, never duplicates). At-least-once commits after processing (never loses, may duplicate). Effectively-once pairs at-least-once with durable idempotent deduplication. Note that Kafka EOS transactions only cover Kafka-to-Kafka read-process-write boundaries, not arbitrary external HTTP APIs.',
      keyTerms: [
        { term: 'Idempotent Consumer', meaning: 'Worker checking unique event_id inside the same DB transaction as the state update.' },
        { term: 'Poison Message', meaning: 'Malformed or always-failing record that causes endless consumer crash loops.' },
        { term: 'Dead-Letter Queue (DLQ)', meaning: 'Quarantine topic/queue receiving events that exhausted retry budgets so healthy traffic moves on.' },
      ],
      mechanics: [
        'Disable auto-commit for critical workflows; commit offsets manually ONLY after DB writes succeed (or write state + processed_event_id + offset atomically in the same store).',
        'Cooperative sticky rebalancing moves only affected partitions during rolling deploys instead of pausing the whole consumer group.',
      ],
      internalSteps: [
        'Receive record -> check processed_event_ids inside local DB transaction.',
        'If already processed, skip side effect and commit offset.',
        'On transient error (503/timeout), route to delayed retry topic with backoff + jitter.',
        'After max attempts or permanent validation error, publish to DLQ with error metadata and alert.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les120-dlq',
        kind: 'flowchart',
        title: 'Main Topic -> Retry Topics -> DLQ Loop',
        caption: 'Non-blocking retry topics prevent one bad record from stalling healthy orders behind it.',
        explanation: 'A DLQ does NOT magically fix bad data; engineers inspect, patch the bug or payload, and replay idempotently.',
        items: [
          { label: 'Main Topic', detail: 'Normal throughput', tone: 'ok' },
          { label: 'Retry 10s / 60s', detail: 'Transient failures', tone: 'warn' },
          { label: 'DLQ Topic', detail: 'Poison quarantined', tone: 'danger' },
          { label: 'Replay Tool', detail: 'Fix & reprocess safely', tone: 'accent' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Stopping a duplicate refund after consumer crash',
        scenario: 'Payment worker refunded $50 in PostgreSQL, then crashed before committing Kafka offset 412.',
        steps: [
          'Restarted consumer polls offset 412 again (at-least-once delivery).',
          'Handler opens DB transaction and inserts `event_id=evt_412` into `processed_events` with UNIQUE constraint.',
          'Unique violation triggers clean skip; refund is NOT duplicated and offset 412 commits.',
        ],
        conclusion: 'At-least-once + atomic deduplication guarantees exactly one business effect.',
      },
    ],
    codeExamples: [
      {
        title: 'Idempotent consumer handler with bounded retry and DLQ routing',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const processed = new Set();
const dlq = [];
function handle(evt, fail) {
  if (processed.has(evt.id)) return 'deduped';
  if (fail && evt.attempts >= 3) { dlq.push(evt.id); return 'dlq'; }
  if (fail) return 'retry';
  processed.add(evt.id);
  return 'applied';
}
console.log('first:', handle({ id: 'e1', attempts: 1 }, false));
console.log('dup:', handle({ id: 'e1', attempts: 2 }, false));
console.log('poison:', handle({ id: 'e2', attempts: 3 }, true), 'dlq:', dlq.join(','));`,
        explanation: [
          'Checking and recording the event ID inside one transaction prevents duplicate execution during replays.',
          'Exhausted attempts quarantine the poison record inside the DLQ.',
        ],
        expectedOutput: `first: applied
dup: deduped
poison: dlq dlq: e2`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(k)' },
      },
    ],
    practicalApplication: {
      summary: 'Required for safe payment, inventory, email, and webhook consumers.',
      realSystems: [
        { system: 'Kafka Transactions (read_committed)', howUsed: 'Atomically updates output topics + consumer offsets inside Kafka-to-Kafka streams.' },
        { system: 'Retry Topics + DLQ Replay', howUsed: 'Keeps core notification and order topics flowing during downstream partner outages.' },
      ],
    },
    tradeoffs: {
      benefits: ['Eliminates silent drops and head-of-line poison stalls while keeping side effects safe.'],
      costsAndLimits: ['Retrying via separate retry topics can reorder events for the same key; DLQs require active alerting and replay runbooks.'],
      whenToUse: ['Always for business-critical events (orders, billing, inventory, state transitions).'],
      whenNotToUse: ['Ephemeral best-effort telemetry where occasional drops cost less than dedupe storage.'],
      alternatives: [
        { option: 'Block & retry in-partition', strengths: 'Preserves strict per-key order', weaknesses: 'One poison message stalls the partition', bestFor: 'Strict ordered ledgers' },
      ],
    },
    commonMistakes: [
      { mistake: 'Claiming Kafka transactions magically give exactly-once emails or Stripe charges.', whyItHappens: 'Ignoring boundaries outside Kafka.', howToAvoid: 'Use idempotency keys on every external side effect.' },
      { mistake: 'Letting a DLQ grow silently with zero alerts or replay tooling.', whyItHappens: 'Treating DLQ as a trash can.', howToAvoid: 'Alert when DLQ depth > 0 and document safe replay procedures.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'If a consumer commits its Kafka offset BEFORE writing to PostgreSQL and crashes mid-write, what happens?',
        options: ['Duplicate row', 'Silent message loss (at-most-once)', 'Exactly-once guarantee', 'DLQ auto-replay'],
        correctIndex: 1,
        explanation: 'The restarted consumer skips past the committed offset and never retries the failed write.',
      },
      {
        id: 'q2',
        question: 'Does moving a failed message to a DLQ fix the underlying bug?',
        options: ['Yes automatically', 'No, it isolates the poison record so healthy events proceed until engineers inspect and replay it', 'Yes if acks=all', 'Only in KRaft'],
        correctIndex: 1,
        explanation: 'DLQ protects availability and requires monitoring + root-cause fix + idempotent replay.',
      },
    ],
    exercises: [
      {
        id: 'ex-les120-1',
        title: 'Choose commit order and dedupe strategy',
        prompt: 'Design an invoice-email consumer that tolerates a brief SMTP 503 outage without sending duplicate invoices or blocking healthy tenants.',
        requirements: ['Specify offset timing, retry cap, dedupe key, and DLQ handling.'],
        hints: ['Combine manual commit, retry topic with backoff, and sent_invoice_keys table.'],
        evaluationCriteria: ['Addresses both loss and duplicates plus poison isolation.'],
        solution: 'Disable auto-commit; check invoice_id in sent_log; retry transient 503s via backoff retry topics (max 3); route persistent bounces to DLQ with alert; commit offset after DB/retry/DLQ handoff succeeds.',
      },
    ],
    interviewConnection: {
      summary: 'Classic senior backend and distributed systems reliability probe.',
      qbankSubjects: ['data-engineering', 'distributed-systems'],
      commonPrompts: [
        'Explain why exactly-once delivery across a broker and external database is a myth.',
        'How do you handle a poison message without halting an entire Kafka partition?',
      ],
      followUps: ['How does cooperative sticky rebalancing help?', 'When do retry topics break per-key order?'],
    },
    furtherLearning: [
      { title: 'Schema Evolution, Retention, Compaction and Stream Processing Intro', reason: 'Evolve event payloads safely and aggregate unbounded streams.', lessonId: 'LES-121' },
    ],
    references: [
      { title: 'Apache Kafka Docs: Semantics & Transactions', url: 'https://kafka.apache.org/documentation/#semantics', kind: 'doc', note: 'Official boundaries of at-most-once, at-least-once, and EOS.' },
      { title: 'Confluent Guide: Dead Letter Queue Patterns', url: 'https://www.confluent.io/blog/error-handling-patterns-in-kafka/', kind: 'guide', note: 'Practical retry topic and poison-pill isolation strategies.' },
    ],
  },
  {
    id: 'LES-121',
    domainId: 'DOM-19',
    courseId: 'CRS-31',
    moduleId: 'MOD-31-01',
    lessonType: 'distributed',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-120'],
    relatedLessonIds: ['LES-094', 'LES-119', 'LES-122'],
    prevLessonId: 'LES-120',
    nextLessonId: 'LES-122',
    tags: ['schema-registry', 'avro', 'log-compaction', 'kafka-streams', 'watermarks', 'windowing'],
    title: 'Schema Evolution, Retention, Compaction and Stream Processing Intro',
    summary: 'Prevent breaking deploys across teams with backward/forward/full schema compatibility, contrast time retention vs key log compaction, and introduce event time vs processing time, tumbling/sliding/session windows, watermarks, and Kafka Streams.',
    outcomePreview: 'You will evolve event schemas safely and reason accurately about late events in real-time streams.',
    whyItMatters: 'One undocumented field rename crashes ten downstream consumers simultaneously, and grouping analytics by server arrival time corrupts dashboards during mobile offline syncs.',
    learningObjectives: [
      'Classify Avro/Protobuf schema edits as backward-compatible, forward-compatible, full-compatible, or breaking.',
      'Contrast time-based retention against log compaction and explain event-time watermarks for tumbling, sliding, and session windows.',
    ],
    prerequisiteReview: [
      { concept: 'Partitions & Delivery', recap: 'Consumers read retained offsets independently across teams.', lessonId: 'LES-120' },
    ],
    coreExplanation: {
      intuition: 'Schema compatibility is a grammar contract between writers and readers upgrading at different times. Log compaction keeps only the latest note posted for each key, while time retention deletes old pages by calendar date.',
      definition: 'Schema Registry enforces compatibility rules (BACKWARD: new reader reads old data; FORWARD: old reader reads new data; FULL: both). Stream processing (e.g., Kafka Streams library, distinct from the Kafka broker itself) transforms unbounded streams into windowed aggregations tracked by event-time watermarks.',
      keyTerms: [
        { term: 'Log Compaction', meaning: 'Retaining at least the latest record per key; a null value (tombstone) deletes the key eventually.' },
        { term: 'Event Time vs Processing Time', meaning: 'When an action occurred on the client vs when the stream processor received the record.' },
        { term: 'Watermark', meaning: 'Heuristic threshold asserting most events older than T have arrived; NOT a guarantee zero late events remain.' },
      ],
      mechanics: [
        'Safe FULL-compatible evolution adds optional fields with defaults and never renames or changes types of existing fields in place.',
        'Kafka Streams runs inside your application processes using KStream (append stream), KTable (compacted changelog state), local RocksDB state stores, and Kafka changelog topics for recovery.',
      ],
      internalSteps: [
        'Producer validates schema change against Registry compatibility mode before publishing.',
        'Log cleaner compacts older segments, keeping latest value per key and dropping tombstoned keys later.',
        'Stream app assigns records into tumbling (fixed non-overlapping), sliding (overlapping), or session (inactivity-gap) windows.',
        'Watermark advances with observed max event time minus allowed lateness; stragglers trigger late-event updates or side outputs.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les121-compaction',
        kind: 'flowchart',
        title: 'Log Compaction Collapsing Duplicate Keys',
        caption: 'Null payload acts as a tombstone deleting u2 after retention grace periods.',
        explanation: 'Ideal for changelog topics (KTable snapshots, user profile state, CDC tables).',
        items: [
          { label: 'Raw Segment', detail: 'u1:v1, u2:a, u1:v2, u2:null', tone: 'default' },
          { label: 'Log Cleaner', detail: 'Keep latest offset/key', tone: 'accent' },
          { label: 'Compacted', detail: 'u1:v2 (u2 tombstoned)', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Auditing 4 schema edits against FULL compatibility',
        scenario: 'Event `OrderCreated { orderId, totalCents }` is read by 6 services deploying independently.',
        steps: [
          'Add optional `couponCode` with default `null`: FULL compatible (old and new both work).',
          'Rename `totalCents` -> `amountCents`: BREAKING (old readers lose field; new readers miss old events).',
          'Change `orderId` from string to int: BREAKING (deserialization crash).',
          'Add required `currency` with NO default: BREAKING for backward reads.',
        ],
        conclusion: 'Use expand-and-contract migrations: add new optional field -> migrate readers -> drop old field later.',
      },
    ],
    codeExamples: [
      {
        title: 'Log compaction simulator collapsing duplicate keys and tombstones',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const segment = [
  { key: 'u1', val: 'v1' },
  { key: 'u2', val: 'a' },
  { key: 'u1', val: 'v2' },
  { key: 'u2', val: null },
];
const compacted = new Map();
for (const r of segment) {
  if (r.val === null) compacted.delete(r.key);
  else compacted.set(r.key, r.val);
}
console.log('compacted:', JSON.stringify(Object.fromEntries(compacted)));`,
        explanation: [
          'Only the latest value per key survives compaction, reducing storage for state/changelog topics.',
          'A null tombstone record removes the key from active state.',
        ],
        expectedOutput: `compacted: {"u1":"v2"}`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(k)' },
      },
    ],
    practicalApplication: {
      summary: 'Connects messaging logs straight into real-time analytics, CDC sync, and event-sourced projections.',
      realSystems: [
        { system: 'Kafka Streams (KStream/KTable)', howUsed: 'Embeds stateful windowed joins and aggregations backed by changelog topics.' },
        { system: 'Schema Registry (Avro/Protobuf)', howUsed: 'Blocks breaking schema PRs before bad events ever hit production topics.' },
      ],
    },
    tradeoffs: {
      benefits: ['Safe independent team deployments, compact state recovery, and accurate event-time analytics.'],
      costsAndLimits: ['Wait windows and allowed lateness trade final-result delay against completeness.'],
      whenToUse: ['Multi-team event contracts, CDC changelogs, and real-time rolling aggregations.'],
      whenNotToUse: ['Tiny single-service scripts where simple versioned JSON endpoints suffice.'],
      alternatives: [
        { option: 'Scheduled batch OLAP', strengths: 'Simpler late-data handling', weaknesses: 'Minutes/hours latency', bestFor: 'Daily finance reporting' },
      ],
    },
    commonMistakes: [
      { mistake: 'Treating a watermark as a mathematical guarantee that no later event can ever arrive.', whyItHappens: 'Misreading textbook heuristics.', howToAvoid: 'Configure allowed lateness or dead-letter/side outputs for late arrivals.' },
      { mistake: 'Confusing Kafka Streams library with the Kafka broker cluster.', whyItHappens: 'Shared naming.', howToAvoid: 'Remember Kafka Streams runs inside YOUR app pods, not inside Kafka brokers.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which schema edit is safe under FULL compatibility (both backward and forward)?',
        options: ['Rename an existing field', 'Add an optional field with a default value', 'Change int to string', 'Delete a required field immediately'],
        correctIndex: 1,
        explanation: 'Optional fields with defaults let old readers ignore new fields and new readers supply defaults on old messages.',
      },
      {
        id: 'q2',
        question: 'Why does a compacted Kafka topic emit a null-value record (tombstone)?',
        options: ['To speed up consumer lag', 'To delete that key from compacted state and downstream KTables', 'To replace KRaft', 'To disable offsets'],
        correctIndex: 1,
        explanation: 'Tombstones signal key deletion so log cleaners can remove older entries for that key.',
      },
    ],
    exercises: [
      {
        id: 'ex-les121-1',
        title: 'Pick window type for 3 analytics queries',
        prompt: 'Select tumbling, sliding, or session window for: (a) orders per calendar minute, (b) rolling 5-min error rate updated every 30s, (c) user visit ending after 15 min idle.',
        requirements: ['Justify overlap and boundary behavior.'],
        hints: ['Check whether windows overlap or close on inactivity gaps.'],
        evaluationCriteria: ['Matches each query to the exact window type.'],
        solution: '(a) Tumbling 1-min window (fixed non-overlapping). (b) Sliding/hopping 5-min/30s window. (c) Session window with 15-min gap.',
      },
    ],
    interviewConnection: {
      summary: 'Core senior data and event-driven systems interview topic.',
      qbankSubjects: ['data-engineering', 'distributed-systems'],
      commonPrompts: [
        'Explain backward vs forward vs full schema compatibility in Kafka.',
        'What is the difference between event time, processing time, and watermarks?',
      ],
      followUps: ['How does a KTable differ from a KStream?', 'How do tombstones work in compacted topics?'],
    },
    furtherLearning: [
      { title: 'OLTP vs OLAP, Columnar Storage (Parquet) and Star Schema Modeling', reason: 'Sink streaming events cleanly into analytical storage.', lessonId: 'LES-122' },
    ],
    references: [
      { title: 'Apache Kafka Streams Documentation', url: 'https://kafka.apache.org/documentation/streams/', kind: 'doc', note: 'Official KStream, KTable, windowing, and state store reference.' },
      { title: 'Confluent Docs: Schema Evolution & Compatibility', url: 'https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html', kind: 'doc', note: 'Clear compatibility matrix for Avro, Protobuf, and JSON Schema.' },
    ],
  },
];
