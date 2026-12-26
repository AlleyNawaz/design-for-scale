import type { EngineeringCaseStudy } from '@/domain/engineering-case';

const ACCESSED = '2026-12-26';

export const DOCUMENTED_SYSTEM_CASES: EngineeringCaseStudy[] = [
  {
    id: 'ecs-dynamo-2007',
    title: 'Amazon Dynamo key-value store, SOSP 2007',
    shortDescription:
      'A historical paper study of Dynamo partitioning, sloppy quorums, vector clocks, and always-writable shopping-cart storage.',
    domain: 'Distributed systems',
    difficulty: 'advanced',
    learningObjectives: [
      'Explain why Dynamo favored write availability and pushed conflict resolution to reads.',
      'Compute the meaning of N, R, and W without treating a sloppy quorum as a strict majority quorum.',
      'Separate the 2007 Dynamo paper from later public DynamoDB product behavior.',
    ],
    prerequisites: ['LES-088', 'LES-090'],
    estimatedReadingMinutes: 24,
    technicalConcepts: ['Consistent hashing', 'Quorum', 'Vector clocks', 'Hinted handoff', 'Eventual consistency'],
    architectureComponents: ['Hash ring with virtual nodes', 'Preference list', 'Coordinator', 'Hinted replica store', 'Merkle anti-entropy'],
    relatedLessonIds: ['LES-065', 'LES-088', 'LES-089', 'LES-090'],
    relatedPathIds: ['path-distributed', 'path-database'],
    glossaryTerms: ['Consistency', 'Eventual consistency', 'Replication', 'Partitioning', 'Availability'],
    practiceLabIds: ['sd-distributed-cache'],
    followUpCaseIds: ['ecs-kafka-partition-log', 'ecs-postgres-standby'],
    publicationStatus: 'published',
    evidenceClass: 'documented_historical_paper',
    organization: 'Amazon',
    architectureType: 'Leaderless replicated key-value store',
    studySequence: [
      'Read LES-088 and LES-090.',
      'Study the 2007 Dynamo paper claims in this case.',
      'Complete the N, R, and W challenge.',
      'Compare with PostgreSQL primary-standby replication.',
    ],
    problemBackground: {
      system: 'Dynamo, an internal Amazon highly available key-value store described in the 2007 SOSP paper.',
      purpose: 'Store small primary-key objects for services that need high write availability, such as shopping carts.',
      users: 'Amazon services described in the paper, including shopping cart, session, and catalog workloads. The paper calls these Amazon services and later Amazon internal services.',
      problem:
        'Relational databases and consistency-first replication were a poor fit for services that must accept writes during failures.',
      whyInteresting:
        'The paper is a primary source for a production design that accepts conflicting versions in exchange for availability.',
    },
    requirements: {
      functional: [
        'Get and put opaque objects by key.',
        'Keep writes available during server and network failures for target applications.',
        'Return conflicting versions to the client when the store cannot reconcile them.',
      ],
      nonFunctional: [
        'Incremental scale-out by adding storage nodes.',
        'Service-configurable trade-offs among consistency, availability, latency, and durability.',
      ],
      performance: [
        'Amazon SLAs in the paper are stated at the 99.9th percentile. One example SLA is 300 ms for 99.9 percent of requests at 500 requests per second.',
      ],
      availability: [
        'Target applications such as shopping carts should be able to write even during failures.',
      ],
      security: [
        'The paper states that Dynamo was built for a single administrative domain where all nodes are assumed to be trusted.',
      ],
      data: [
        'Objects are usually smaller than 1 MB.',
        'Operations are single-key. Dynamo does not provide isolation or multi-key transactions.',
      ],
      operational: [
        'Each using service ran its own Dynamo instances.',
        'The paper reports live measurements on a couple hundred nodes and says full membership works well at that size.',
      ],
    },
    claims: [
      {
        statement:
          'The 2007 paper describes Dynamo as an eventually consistent key-value store that partitions and replicates data with consistent hashing and uses object versioning.',
        kind: 'verified_public_fact',
        sourceIds: ['dynamo-sosp-2007'],
      },
      {
        statement:
          'Dynamo uses configurable N, R, and W. A successful get or put waits for R or W responses. Sloppy quorums use the first N healthy nodes on the preference list.',
        kind: 'verified_public_fact',
        sourceIds: ['dynamo-sosp-2007'],
      },
      {
        statement:
          'Always-writable carts are a product choice. Deleted items can reappear after a merge, and the application must understand that trade-off. On a fixed replica set, R + W > N is an educational reading of overlapping quorums. The 2007 paper describes a quorum-like technique and does not use that inequality as a formula.',
        kind: 'engineering_interpretation',
        sourceIds: ['dynamo-sosp-2007'],
      },
      {
        statement:
          'This case does not describe current Amazon DynamoDB. Public DynamoDB behavior must be taken from current DynamoDB documentation, not from this paper.',
        kind: 'educational_assumption',
        sourceIds: ['dynamo-sosp-2007'],
      },
    ],
    architecture: {
      components: [
        { name: 'Client or load balancer', responsibility: 'Send get and put requests to a Dynamo node.' },
        { name: 'Coordinator', responsibility: 'Usually the first of the top N nodes in the preference list. It fans the request out.' },
        { name: 'Preference list', responsibility: 'Ordered distinct physical nodes responsible for a key, including extra nodes for failure.' },
        { name: 'Virtual nodes', responsibility: 'Give each physical node several ring positions to spread load.' },
        { name: 'Hinted handoff', responsibility: 'Temporarily store a replica meant for an unreachable node and deliver it later.' },
        { name: 'Merkle anti-entropy', responsibility: 'Find and repair divergent replicas after permanent or missed failures.' },
      ],
      dataFlow: [
        'A put is coordinated, versioned with a vector clock, written locally, and sent to the N highest-ranked reachable nodes.',
        'The write succeeds after W minus 1 other nodes respond, in the paper description that includes the local write.',
        'A get waits for R responses and returns causally unrelated versions together.',
      ],
      communication: [
        'Clients may use a generic load balancer or a partition-aware library.',
        'Membership changes propagate by gossip. Seeds prevent logical ring partitions.',
      ],
      storage: ['Local persistent store on each node for keys in its ranges.', 'A separate local store for hinted replicas.'],
      externalDependencies: ['Amazon internal request framework over HTTP, as described in the paper.'],
      failureBoundaries: [
        'A temporary node failure is handled by the next healthy preference-list node.',
        'A data-center failure is handled by spreading a key preference list across data centers.',
      ],
    },
    diagrams: [
      {
        id: 'dynamo-2007-write',
        kind: 'sequence',
        title: 'Dynamo 2007 write coordination',
        caption: 'Simplified from the SOSP paper get and put description.',
        explanation:
          'The coordinator versions the object and writes it to the first N healthy nodes. Hinted handoff can place a replica on a substitute node. This is the 2007 paper design.',
        messages: [
          { from: 'Client', to: 'Coordinator', label: 'put(key, value, context)' },
          { from: 'Coordinator', to: 'Preference nodes', label: 'versioned write' },
          { from: 'Preference nodes', to: 'Coordinator', label: 'W acknowledgements' },
          { from: 'Coordinator', to: 'Client', label: 'write result' },
        ],
      },
    ],
    decisions: [
      {
        id: 'dynamo-write-availability',
        title: 'Prefer write availability and reconcile on read',
        context: 'Shopping-cart updates should not be rejected because a replica is unreachable.',
        problem: 'Consistency-first replication can refuse writes when it cannot reach enough replicas.',
        constraints: [
          'The application can merge carts.',
          'Some deleted items may reappear after a merge.',
        ],
        alternatives: [
          { name: 'Reject writes without a majority', summary: 'Keeps a simpler read path and reduces availability.' },
          { name: 'Last write wins in the store', summary: 'Keeps one value and can drop a concurrent update.' },
          { name: 'Keep sibling versions and reconcile on read', summary: 'Preserves updates and pushes merge work to the client.' },
        ],
        chosenApproach: 'Dynamo keeps divergent versions and asks the client to reconcile them.',
        reasoning:
          'The paper treats a forgotten cart update as worse than a later merge. Application semantics decide how to collapse versions.',
        tradeoffs: [
          'Reads become more complex.',
          'Vector clocks can grow and may be truncated.',
          'Clients must handle multiple versions.',
        ],
        risks: ['A client that ignores sibling versions can hide conflicts.'],
        consequences: ['Applications using this model need explicit conflict handling.'],
        reconsiderWhen: [
          'The data cannot be merged safely, such as a financial balance.',
          'The product requires linearizable reads and can accept rejected writes.',
        ],
      },
    ],
    scalingChallenges: [
      'Basic consistent hashing can assign uneven load. Virtual nodes reduce that imbalance.',
      'A node join or leave changes key ranges and Merkle trees.',
      'Cross-data-center replication adds latency to quorum waits.',
    ],
    failureScenarios: [
      {
        title: 'Temporary replica failure',
        whatHappens: 'A preferred node is unreachable during a write.',
        architectureResponse: 'A sloppy quorum writes to the next healthy node and stores a hint for later handoff.',
        remainingVulnerability: 'If the hinted replica is lost before handoff, anti-entropy must repair the original replica.',
      },
      {
        title: 'Concurrent writes during a partition',
        whatHappens: 'Two coordinators accept updates to older versions.',
        architectureResponse: 'Vector clocks detect sibling versions. A later read returns both for reconciliation.',
        remainingVulnerability: 'Clock truncation can make ancestry harder to prove.',
      },
    ],
    lessons: {
      important: [
        'Availability, consistency, latency, and durability are configured, not assumed.',
        'A sloppy quorum is not the same as a strict quorum on a fixed replica set.',
        'Conflict handling belongs in the data model when writes are never rejected.',
      ],
      misconceptions: [
        'Dynamo in this paper is not a relational database and not a current DynamoDB tutorial.',
        'Eventual consistency still needs a story for concurrent updates.',
      ],
      tradeoffs: [
        'W = 1 maximizes write availability and weakens durability.',
        'Higher R and W improve overlap and increase tail latency because the coordinator waits for the slowest required replica.',
      ],
      recommendations: [
        'Choose N, R, and W from the operation, not from a slogan.',
        'Keep financial ledgers on a consistency model that can reject unsafe writes.',
      ],
      relatedConcepts: ['Hinted handoff', 'Merkle trees', 'Gossip membership'],
      furtherQuestions: [
        'Which of your writes can be merged later, and which must be rejected if replicas disagree?',
        'How would you explain a reappearing deleted cart item to a product owner?',
      ],
    },
    challenges: [
      {
        id: 'ecs-dynamo-2007:quorum-choice',
        title: 'Choose N, R, and W for two workloads',
        kind: 'architecture_decision',
        prompt:
          'Using the 2007 Dynamo model, choose N, R, and W for a shopping cart and for a configuration value that must not show stale or conflicting reads. Explain hinted handoff for the cart.',
        requirements: [
          'State N, R, and W for each workload.',
          'Say whether R + W > N.',
          'Explain one failure the chosen values still allow.',
        ],
        alternatives: [
          'Use N = 3, W = 1, R = 1 for both workloads.',
          'Use overlapping quorums for the configuration value and a more available write setting for the cart.',
          'Reject every write unless all replicas acknowledge.',
        ],
        evaluationCriteria: [
          'The cart design preserves writes during a single node failure.',
          'The configuration design explains the stale-read risk.',
          'The answer distinguishes sloppy quorum from strict quorum.',
        ],
        referenceDiscussion:
          'A cart can use a lower W to stay writable, then merge versions on read. A configuration value that must not surprise readers needs a stronger overlap or a different store. R + W > N is an educational reading of overlap on a fixed replica set. The paper itself says a successful get or put waits for R or W nodes, and a common production setting was (3, 2, 2). A sloppy quorum can acknowledge a write on substitute nodes, so overlap is weaker during failure.',
        relatedPracticeLabId: 'sd-distributed-cache',
      },
    ],
    capacity: {
      title: 'Educational quorum latency check',
      assumptions: [
        'The paper states that get or put latency is dictated by the slowest of the R or W replicas.',
        'This exercise uses invented teaching latencies, not Amazon measurements.',
        'N = 3, W = 2.',
      ],
      steps: [
        { label: 'Replica acknowledgement times', formula: '12 ms, 18 ms, 40 ms', result: 'three replica samples' },
        { label: 'W = 2 wait', formula: 'second fastest acknowledgement', result: '18 ms coordinator wait' },
        { label: 'W = 3 wait', formula: 'slowest acknowledgement', result: '40 ms coordinator wait' },
      ],
      uncertainty:
        'These numbers are hypothetical teaching samples. They show why raising W can move tail latency. They are not production Dynamo measurements.',
    },
    assessmentQuestions: [
      {
        id: 'dynamo-q1',
        question: 'What does a Dynamo sloppy quorum do when a preferred node is down?',
        options: [
          'It fails the write until the preferred node returns.',
          'It writes to the next healthy node on the preference list and leaves a hint.',
          'It elects a new primary with Raft.',
          'It drops the key from the ring.',
        ],
        correctIndex: 1,
        explanation: 'The paper describes hinted handoff onto the first N healthy nodes.',
      },
      {
        id: 'dynamo-q2',
        question: 'Why does this case refuse to describe current DynamoDB from the 2007 paper?',
        options: [
          'The paper is a historical source for internal Dynamo, not a current DynamoDB architecture document.',
          'The paper was never published.',
          'DynamoDB does not store keys.',
          'Amazon asked educators to ignore the paper.',
        ],
        correctIndex: 0,
        explanation: 'Historical papers and current products must stay separate unless a current source supports the claim.',
      },
    ],
    sources: [
      {
        id: 'dynamo-sosp-2007',
        title: 'Dynamo: Amazon Highly Available Key-value Store',
        publisher: 'ACM SOSP / Amazon',
        url: 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf',
        publicationDate: '2007',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'Consistent hashing, virtual nodes, and preference lists',
          'N, R, W, sloppy quorum, and hinted handoff',
          'Vector clocks and shopping-cart reconciliation',
        ],
        limitation: 'The paper describes Dynamo in 2007 and withholds some absolute production figures.',
      },
    ],
  },
  {
    id: 'ecs-kafka-partition-log',
    title: 'Apache Kafka partitioned log, consumers, and replication',
    shortDescription:
      'A documentation study of Kafka topics as partitioned logs, pull-based consumers, and in-sync replica commit rules.',
    domain: 'Event-driven architecture',
    difficulty: 'intermediate',
    learningObjectives: [
      'Explain why a partition is the unit of order and of replication.',
      'Describe consumer offsets and why a consumer can rewind.',
      'State the documented commit rule for in-sync replicas and the producer acks trade-off.',
    ],
    prerequisites: ['LES-119', 'LES-088'],
    estimatedReadingMinutes: 20,
    technicalConcepts: ['Partitioned log', 'Consumer groups', 'In-sync replicas', 'At-least-once delivery', 'Idempotent producer'],
    architectureComponents: ['Broker', 'Topic partition leader', 'Follower replica', 'Producer', 'Consumer group'],
    relatedLessonIds: ['LES-094', 'LES-119', 'LES-120', 'LES-095'],
    relatedPathIds: ['path-distributed', 'path-backend'],
    glossaryTerms: ['Partitioning', 'Replication', 'Idempotency', 'Throughput', 'Durability'],
    practiceLabIds: ['sd-notification'],
    followUpCaseIds: ['ecs-job-processing', 'ecs-dynamo-2007'],
    publicationStatus: 'published',
    evidenceClass: 'documented_product_docs',
    organization: 'Apache Kafka',
    architectureType: 'Partitioned replicated log',
    studySequence: [
      'Read LES-119.',
      'Study the Kafka 3.6 design documentation in this case.',
      'Complete the partition and consumer challenge.',
      'Apply the log model to the hypothetical job-processing case.',
    ],
    problemBackground: {
      system: 'Apache Kafka, as described in the Kafka 3.6 design documentation.',
      purpose: 'Provide a unified platform for high-volume real-time feeds, backlog-tolerant loads, and derived streams.',
      users: 'Application producers and consumers that publish and read event streams.',
      problem: 'Traditional per-consumer queues make retention, replay, and multi-subscriber fan-out expensive.',
      whyInteresting:
        'Kafka keeps an append-only log and lets consumers track their own offsets. That choice changes delivery, replay, and scaling.',
    },
    requirements: {
      functional: [
        'Accept produced messages onto topic partitions.',
        'Let consumers fetch from a chosen offset.',
        'Replicate partition logs for failover.',
      ],
      nonFunctional: [
        'High throughput through sequential disk I/O and batching.',
        'Consumers should be able to catch up after falling behind.',
      ],
      performance: [
        'The documentation argues that sequential disk access and page cache can outperform naive random I/O designs.',
        'Waiting for a committed write can take on the order of 10 ms in the documentation discussion of durability trade-offs.',
      ],
      availability: [
        'Replication allows failover when a broker fails, as long as an in-sync replica remains.',
        'The documentation states Kafka may not remain available in the presence of network partitions.',
      ],
      security: [
        'The design page notes that sendfile is not used when SSL is enabled.',
      ],
      data: [
        'Each partition is a totally ordered log.',
        'Messages are retained for a configured period rather than deleted immediately after consumption.',
      ],
      operational: [
        'Producers ask cluster metadata for partition leaders and send directly to those leaders.',
      ],
    },
    claims: [
      {
        statement:
          'Kafka 3.6 documentation describes a topic as a set of totally ordered partitions. Within a consumer group, each partition is consumed by exactly one consumer at a time.',
        kind: 'verified_public_fact',
        sourceIds: ['kafka-36-design'],
      },
      {
        statement:
          'A message is committed when all replicas in the in-sync replica set have applied it. Committed messages are not lost while at least one in-sync replica remains alive.',
        kind: 'verified_public_fact',
        sourceIds: ['kafka-36-design'],
      },
      {
        statement:
          'Pull-based consumption lets a slow consumer fall behind instead of being overwhelmed by a broker push.',
        kind: 'engineering_interpretation',
        sourceIds: ['kafka-36-design'],
      },
      {
        statement:
          'This case follows Kafka 3.6 design documentation. Later Kafka releases may change controller or protocol details.',
        kind: 'educational_assumption',
        sourceIds: ['kafka-36-design'],
      },
    ],
    architecture: {
      components: [
        { name: 'Producer', responsibility: 'Choose a partition, often by key, and send batches to the partition leader.' },
        { name: 'Partition leader', responsibility: 'Accept writes and serve reads for that partition.' },
        { name: 'Follower replicas', responsibility: 'Fetch from the leader and keep a matching log.' },
        { name: 'Consumer', responsibility: 'Pull from its current offset and optionally rewind.' },
        { name: 'Consumer group', responsibility: 'Share partitions so each partition has one active consumer in the group.' },
      ],
      dataFlow: [
        'The producer sends a batch to the leader of the chosen partition.',
        'Followers pull the new log entries.',
        'Consumers fetch linear chunks from their offsets.',
      ],
      communication: [
        'Metadata requests locate leaders.',
        'Consumers long-poll when no data is available.',
      ],
      storage: ['Each partition log is a directory of segment files on the broker filesystem.'],
      externalDependencies: ['Producer and consumer applications.', 'Filesystem and page cache on each broker.'],
      failureBoundaries: [
        'A partition remains available while an in-sync replica can become leader.',
        'A network partition can reduce availability even when some brokers are alive.',
      ],
    },
    diagrams: [
      {
        id: 'kafka-partition-replicas',
        kind: 'architecture',
        title: 'One Kafka partition and its consumers',
        caption: 'Based on Kafka 3.6 design documentation.',
        explanation:
          'The leader accepts writes. Followers pull the log. Each consumer group reads a partition from one member at a time and stores progress as an offset.',
        items: [
          { label: 'Producer', detail: 'key to partition', tone: 'default' },
          { label: 'Leader replica', detail: 'append and serve', tone: 'accent' },
          { label: 'Follower replicas', detail: 'pull from leader', tone: 'default' },
          { label: 'Consumer group A', detail: 'offset in this partition', tone: 'ok' },
          { label: 'Consumer group B', detail: 'independent offset', tone: 'ok' },
        ],
      },
    ],
    decisions: [
      {
        id: 'kafka-pull-offsets',
        title: 'Let consumers pull and store offsets',
        context: 'Brokers that track every consumed message must handle acknowledgements, duplicates, and deletion.',
        problem: 'If a broker marks a message consumed before the consumer finishes, a crash can lose work. If it waits, it must track in-flight state.',
        constraints: [
          'Many consumers may read the same log.',
          'Some consumers need replay after a bug fix.',
        ],
        alternatives: [
          { name: 'Broker-tracked destructive queue', summary: 'Simple for one consumer and weak for replay and fan-out.' },
          { name: 'Push from broker to consumer', summary: 'Low delay and easy to overwhelm a slow consumer.' },
          { name: 'Pull log with consumer offsets', summary: 'Cheap acknowledgements, replay, and natural backpressure.' },
        ],
        chosenApproach: 'Kafka consumers pull from an offset and checkpoint that offset.',
        reasoning:
          'One integer per partition replaces per-message broker state. Independent groups can read the same log at different speeds.',
        tradeoffs: [
          'Consumers must be idempotent if they process a message and crash before committing the offset.',
          'Retention uses disk for replay and backlog.',
        ],
        risks: ['A stuck consumer in a group stalls only its partitions, and lag becomes the health signal.'],
        consequences: ['Operators watch consumer lag rather than queue depth alone.'],
        reconsiderWhen: [
          'The workload needs per-message broker-side priority rather than ordered partition logs.',
        ],
      },
    ],
    scalingChallenges: [
      'A partition is the unit of consumer parallelism inside one group. Extra consumers beyond the partition count sit idle.',
      'A hot key sends disproportionate traffic to one partition.',
      'Retention and replica count multiply disk use.',
    ],
    failureScenarios: [
      {
        title: 'Leader broker failure',
        whatHappens: 'The leader for a partition disappears.',
        architectureResponse: 'A remaining in-sync replica can become the new leader. Committed messages stay available if one in-sync replica remains alive.',
        remainingVulnerability: 'Uncommitted messages and producers that did not wait for commit can lose writes.',
      },
      {
        title: 'Consumer crash after processing',
        whatHappens: 'The consumer handled a message and failed before committing the offset.',
        architectureResponse: 'After restart, the consumer reads the same offset again.',
        remainingVulnerability: 'The application must tolerate duplicate processing.',
      },
    ],
    lessons: {
      important: [
        'Order is per partition, not per topic.',
        'Replication commit rules and producer acks are separate choices.',
        'At-least-once delivery pushes duplicate handling into consumers.',
      ],
      misconceptions: [
        'Adding consumers beyond the partition count does not increase group parallelism.',
        'Exactly-once claims need careful reading of producer, broker, and consumer failure cases.',
      ],
      tradeoffs: [
        'acks=all waits for the in-sync set and increases publish latency.',
        'A weaker acknowledgement returns sooner and can lose a write if the leader fails.',
      ],
      recommendations: [
        'Choose partition keys that spread load and preserve required locality.',
        'Make consumers idempotent.',
        'Size retention for replay and recovery, not only for the fastest consumer.',
      ],
      relatedConcepts: ['Consumer lag', 'Idempotent producer', 'Minimum in-sync replicas'],
      furtherQuestions: [
        'Which events in your system need a key that preserves order?',
        'What happens to lag if one partition receives a celebrity key?',
      ],
    },
    challenges: [
      {
        id: 'ecs-kafka-partition-log:partition-plan',
        title: 'Choose partitions, keys, and acknowledgements',
        kind: 'architecture_decision',
        prompt:
          'A notification pipeline must preserve order per user, scale to 12 consumers in one group, and keep payment alerts durable. Choose partition count, key, and producer acknowledgement behavior.',
        requirements: [
          'State the partition key and why order is per user.',
          'Choose a partition count that can use 12 consumers.',
          'Choose acknowledgement behavior for payment alerts.',
        ],
        alternatives: [
          'Use one partition so every event stays globally ordered.',
          'Use at least 12 partitions keyed by user id, and wait for committed writes on payment alerts.',
          'Use random partitions and acknowledge as soon as the producer sends.',
        ],
        evaluationCriteria: [
          'The design can keep per-user order.',
          'The design can use 12 consumers in one group.',
          'The design states the durability trade-off of the acknowledgement setting.',
        ],
        referenceDiscussion:
          'Keying by user id keeps one user on one partition and therefore in order. At least 12 partitions are required before 12 consumers in one group can all work. Payment alerts should wait for the documented commit path if loss after a leader failure is unacceptable. Random partitions improve spread and break per-user order. A single partition preserves global order and caps group parallelism at one consumer.',
        relatedPracticeLabId: 'sd-notification',
      },
    ],
    capacity: {
      title: 'Educational consumer parallelism check',
      assumptions: [
        'One consumer group.',
        'Each partition is consumed by one member of that group at a time.',
        'The numbers are teaching inputs, not a measured Kafka cluster.',
      ],
      steps: [
        { label: 'Partitions', formula: 'given', result: '8 partitions' },
        { label: 'Consumers in the group', formula: 'given', result: '12 consumers' },
        { label: 'Active consumers', formula: 'min(partitions, consumers)', result: '8 active, 4 idle' },
      ],
      uncertainty: 'Real throughput also depends on message size, batching, disk, and consumer work. This check only shows the parallelism cap.',
    },
    assessmentQuestions: [
      {
        id: 'kafka-q1',
        question: 'Where does Kafka document message order?',
        options: [
          'Across the whole topic, even with many partitions',
          'Inside one partition',
          'Only after a consumer restarts',
          'Only when there is one broker',
        ],
        correctIndex: 1,
        explanation: 'The design documentation describes each partition as a totally ordered sequence.',
      },
      {
        id: 'kafka-q2',
        question: 'What can a consumer do with its offset?',
        options: [
          'It can rewind and re-consume retained messages.',
          'It can delete the broker log immediately.',
          'It can change the replication factor.',
          'It can elect the controller.',
        ],
        correctIndex: 0,
        explanation: 'The documentation presents rewind and re-consumption as a deliberate consumer capability.',
      },
    ],
    sources: [
      {
        id: 'kafka-36-design',
        title: 'Design',
        publisher: 'Apache Kafka 3.6 documentation',
        url: 'https://kafka.apache.org/36/design/design/',
        publicationDate: '2023-10-10',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'Partitioned logs, pull consumers, and offsets',
          'Leader, follower, and in-sync replica commit rule',
          'Producer acknowledgement trade-off',
        ],
        limitation:
          'This page is Kafka 3.6 documentation. Kafka 3.6.0 was released on 2023-10-10. The cited page showed a last-modified date of 2025-12-19 when checked. Newer Kafka documentation may differ in controller implementation details.',
      },
    ],
  },
  {
    id: 'ecs-postgres-standby',
    title: 'PostgreSQL log-shipping standbys and failover limits',
    shortDescription:
      'A documentation study of warm standby, streaming replication, slots, and the difference between high availability and backup.',
    domain: 'Database engineering',
    difficulty: 'intermediate',
    learningObjectives: [
      'Explain file-based log shipping and streaming replication from PostgreSQL documentation.',
      'Describe the data-loss window of asynchronous replication.',
      'Identify why a standby, a slot, and a backup solve different problems.',
    ],
    prerequisites: ['LES-063', 'LES-088'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['WAL', 'Warm standby', 'Streaming replication', 'Replication slots', 'Synchronous replication'],
    architectureComponents: ['Primary', 'Standby', 'WAL archive', 'WAL sender and receiver', 'Replication slot'],
    relatedLessonIds: ['LES-062', 'LES-063', 'LES-088', 'LES-113'],
    relatedPathIds: ['path-database', 'path-reliability'],
    glossaryTerms: ['Replication', 'Durability', 'Availability', 'Consistency'],
    practiceLabIds: [],
    followUpCaseIds: ['ecs-gitlab-2017-database', 'ecs-dynamo-2007'],
    publicationStatus: 'published',
    evidenceClass: 'documented_product_docs',
    organization: 'PostgreSQL',
    architectureType: 'Primary and standby database',
    studySequence: [
      'Read LES-063.',
      'Study the PostgreSQL standby documentation in this case.',
      'Complete the failover-choice challenge.',
      'Re-read the GitLab 2017 incident with these mechanics in mind.',
    ],
    problemBackground: {
      system: 'PostgreSQL high availability using log-shipping standby servers, as described in current PostgreSQL documentation.',
      purpose: 'Keep one or more standby servers ready to take over if the primary fails.',
      users: 'Application operators and services that read or write a PostgreSQL database.',
      problem: 'A single database host is a failure domain. Recovery from a base backup takes longer than promoting a warm standby.',
      whyInteresting:
        'The documentation is precise about asynchronous loss, archive placement, slots, and the fact that restore from backup is disaster recovery rather than fast failover.',
    },
    requirements: {
      functional: [
        'Ship WAL from a primary to one or more standbys.',
        'Promote a standby when the primary cannot continue.',
        'Optionally serve read-only queries on a hot standby.',
      ],
      nonFunctional: [
        'Keep the standby close to the primary.',
        'Avoid recycling WAL that a standby still needs.',
      ],
      performance: [
        'Documentation says streaming delay is typically under one second if the standby can keep up.',
      ],
      availability: [
        'Warm standby aims at high availability. Base-backup restore is described as disaster recovery because it takes longer.',
      ],
      security: [
        'WAL streams can expose privileged information. Replication connections should use a dedicated role and restricted host rules.',
      ],
      data: [
        'Asynchronous shipping can lose transactions that committed on the primary and have not yet reached the standby.',
      ],
      operational: [
        'Primary and standby major versions must match for log shipping.',
        'The WAL archive should remain reachable when the primary is down.',
      ],
    },
    claims: [
      {
        statement:
          'PostgreSQL documentation describes log shipping as asynchronous by default, with a data-loss window if the primary fails catastrophically.',
        kind: 'verified_public_fact',
        sourceIds: ['pg-warm-standby'],
      },
      {
        statement:
          'Streaming replication sends WAL as it is generated. Replication slots can keep WAL until a standby has received it, and an abandoned slot can fill pg_wal.',
        kind: 'verified_public_fact',
        sourceIds: ['pg-warm-standby'],
      },
      {
        statement:
          'A standby improves failover time and still copies the same logical mistakes the primary commits.',
        kind: 'engineering_interpretation',
        sourceIds: ['pg-warm-standby'],
      },
      {
        statement:
          'This case follows current PostgreSQL documentation accessed on 2026-12-26. Operators must still read the documentation for their installed major version.',
        kind: 'educational_assumption',
        sourceIds: ['pg-warm-standby'],
      },
    ],
    architecture: {
      components: [
        { name: 'Primary', responsibility: 'Accept writes and generate WAL.' },
        { name: 'Standby', responsibility: 'Replay WAL. It can be warm for failover or hot for read-only queries.' },
        { name: 'WAL archive', responsibility: 'Store WAL files where the standby can still reach them if the primary is down.' },
        { name: 'WAL sender and receiver', responsibility: 'Stream WAL over a replication connection.' },
        { name: 'Replication slot', responsibility: 'Prevent premature WAL removal for a known standby.' },
      ],
      dataFlow: [
        'A transaction commits on the primary and produces WAL.',
        'The standby receives WAL by file shipping, streaming, or both.',
        'On promotion, the standby finishes available WAL and becomes a primary.',
      ],
      communication: [
        'Streaming uses a TCP replication connection authenticated in pg_hba.conf.',
        'File shipping copies 16 MB WAL segments.',
      ],
      storage: ['Primary data directory and pg_wal.', 'Standby data directory.', 'Optional archive outside the primary.'],
      externalDependencies: ['Network path between primary and standby.', 'Archive storage that is not only on the primary.'],
      failureBoundaries: [
        'Standby promotion covers primary host loss if the standby is current enough.',
        'A mistaken DELETE is replayed to the standby and needs backup or delayed recovery.',
      ],
    },
    diagrams: [
      {
        id: 'pg-standby-flow',
        kind: 'flowchart',
        title: 'PostgreSQL standby WAL path',
        caption: 'Based on PostgreSQL log-shipping documentation.',
        explanation:
          'The primary writes WAL. The standby restores archive files, local pg_wal, or a streaming connection. Promotion uses WAL already available. A backup remains a separate recovery path.',
        items: [
          { label: 'Primary writes WAL', detail: 'after transaction commit', tone: 'accent' },
          { label: 'Archive or stream', detail: 'standby receives WAL', tone: 'default' },
          { label: 'Standby replays', detail: 'warm or hot standby', tone: 'ok' },
          { label: 'Promote', detail: 'standby becomes writer', tone: 'warn' },
          { label: 'Backup restore', detail: 'disaster recovery path', tone: 'default' },
        ],
      },
    ],
    decisions: [
      {
        id: 'pg-async-vs-sync',
        title: 'Choose asynchronous or synchronous replication',
        context: 'Streaming replication is asynchronous by default. Synchronous replication can wait for a standby.',
        problem: 'Operators must choose between a smaller data-loss window and the latency or availability cost of waiting.',
        constraints: [
          'A synchronous standby that is down can block commits if the configuration requires it.',
          'Asynchronous replication can lose recent commits after primary loss.',
        ],
        alternatives: [
          { name: 'Asynchronous streaming', summary: 'Lower commit latency and a possible loss window.' },
          { name: 'Synchronous streaming', summary: 'A commit waits for the chosen standby durability level.' },
          { name: 'Backup only', summary: 'Longer recovery and a larger data-loss window.' },
        ],
        chosenApproach:
          'The right choice depends on the recovery point objective. Documentation leaves the mode configurable and states the default asynchronous behavior.',
        reasoning:
          'If losing the last second of commits is unacceptable, asynchronous failover is the wrong default. If the standby is far away, synchronous commit can dominate write latency.',
        tradeoffs: [
          'Synchronous replication couples commit latency to the standby and network.',
          'Asynchronous replication keeps writes moving and can lose unreplicated commits.',
        ],
        risks: ['Promoting a lagging asynchronous standby can surprise users with missing recent writes.'],
        consequences: ['Failover runbooks must state the expected data-loss window.'],
        reconsiderWhen: [
          'The standby moves to another region.',
          'The application can retry and reconcile lost writes.',
        ],
      },
    ],
    scalingChallenges: [
      'Read-only queries can move to a hot standby and still see replay delay.',
      'A disconnected slot can retain enough WAL to fill disk.',
      'Cascading replication reduces primary connections and remains asynchronous.',
    ],
    failureScenarios: [
      {
        title: 'Primary crash with asynchronous standby',
        whatHappens: 'Recent committed transactions may not have reached the standby.',
        architectureResponse: 'Promote the standby and accept the documented loss window, then reconcile if the application can.',
        remainingVulnerability: 'Users can lose acknowledged writes unless synchronous replication or another durability path was required.',
      },
      {
        title: 'WAL recycled before the standby catches up',
        whatHappens: 'Streaming without an archive or slot can recycle needed WAL.',
        architectureResponse: 'Reinitialize the standby from a new base backup, or prevent recycling with wal_keep_size, a slot, or an archive.',
        remainingVulnerability: 'A forgotten slot can later fill pg_wal on the primary.',
      },
    ],
    lessons: {
      important: [
        'Warm standby is high availability. Backup restore is disaster recovery.',
        'Asynchronous replication has a data-loss window.',
        'Replication copies logical mistakes.',
      ],
      misconceptions: [
        'A running standby does not prove that backups restore.',
        'A replication slot is not free. It can retain WAL until disk fills.',
      ],
      tradeoffs: [
        'Synchronous commit buys durability and spends latency.',
        'Hot standby reads buy capacity and can return slightly older data.',
      ],
      recommendations: [
        'Monitor replay lag.',
        'Keep the archive off the primary host.',
        'Test promotion and backup restore separately.',
      ],
      relatedConcepts: ['WAL', 'RPO', 'Read-your-writes'],
      furtherQuestions: [
        'What data-loss window can this application accept after failover?',
        'How will you notice a disconnected slot before disk fills?',
      ],
    },
    challenges: [
      {
        id: 'ecs-postgres-standby:failover-choice',
        title: 'Choose a PostgreSQL recovery design',
        kind: 'architecture_decision',
        prompt:
          'An application needs fast failover and must also survive a mistaken table deletion. Design the primary, standby, archive, and backup roles.',
        requirements: [
          'Separate failover from deletion recovery.',
          'Place the WAL archive where it remains reachable if the primary is down.',
          'State the asynchronous data-loss window.',
        ],
        alternatives: [
          'Use one standby and no backups.',
          'Use a standby for failover, an external archive, and tested base backups.',
          'Use only nightly dumps and accept a long restore.',
        ],
        evaluationCriteria: [
          'The design can promote a standby after primary host loss.',
          'The design can recover from a mistaken deletion that already reached the standby.',
          'The design monitors lag and slot disk risk.',
        ],
        referenceDiscussion:
          'Use a standby for fast promotion, keep WAL archives off the primary, and keep tested base backups for mistakes that replication will copy. Asynchronous failover needs an explicit loss window. Slots or an archive prevent WAL recycling, and slot growth needs a disk alarm. Dumps alone can work for small databases and usually miss a tight recovery-time objective.',
      },
    ],
    assessmentQuestions: [
      {
        id: 'pg-q1',
        question: 'Why does PostgreSQL documentation call log shipping asynchronous?',
        options: [
          'WAL records are shipped after transaction commit.',
          'Standbys never replay WAL.',
          'The primary waits for every standby by default.',
          'Archives are optional and therefore synchronous.',
        ],
        correctIndex: 0,
        explanation: 'The documentation states that WAL is shipped after commit, which creates a data-loss window.',
      },
      {
        id: 'pg-q2',
        question: 'What risk does the documentation warn about for replication slots?',
        options: [
          'Slots encrypt the database.',
          'Slots can retain so much WAL that pg_wal fills up.',
          'Slots disable failover.',
          'Slots convert PostgreSQL into a document store.',
        ],
        correctIndex: 1,
        explanation: 'The caution in the documentation is disk growth from retained WAL.',
      },
    ],
    sources: [
      {
        id: 'pg-warm-standby',
        title: '26.2. Log-Shipping Standby Servers',
        publisher: 'PostgreSQL Global Development Group',
        url: 'https://www.postgresql.org/docs/current/warm-standby.html',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'Warm standby, file shipping, and streaming replication',
          'Asynchronous default and data-loss window',
          'Slots, archive placement, and replication authentication',
        ],
        limitation: 'The current documentation can change. Match operational steps to the installed PostgreSQL major version.',
      },
    ],
  },
  {
    id: 'ecs-stripe-idempotency',
    title: 'Stripe API idempotency keys for safe payment retries',
    shortDescription:
      'A public API study of Stripe idempotency keys, retry rules, and the client design needed when a payment request times out.',
    domain: 'Backend architecture',
    difficulty: 'intermediate',
    learningObjectives: [
      'Explain the documented Stripe idempotency-key contract for API v1.',
      'Design a client retry that does not create a second charge after a timeout.',
      'Separate the public API contract from unpublished Stripe internal architecture.',
    ],
    prerequisites: ['LES-086', 'LES-087'],
    estimatedReadingMinutes: 16,
    technicalConcepts: ['Idempotency', 'Retries', 'Timeouts', 'Payment APIs'],
    architectureComponents: ['Merchant client', 'Idempotency-Key header', 'Stripe API v1', 'Stored first response'],
    relatedLessonIds: ['LES-062', 'LES-086', 'LES-087', 'LES-094'],
    relatedPathIds: ['path-backend', 'path-system-design'],
    glossaryTerms: ['Idempotency', 'Consistency', 'Durability', 'Latency'],
    practiceLabIds: ['sd-payments'],
    followUpCaseIds: ['ecs-payment-ledger', 'ecs-url-shortener'],
    publicationStatus: 'published',
    evidenceClass: 'documented_public_api',
    organization: 'Stripe',
    architectureType: 'Public API retry contract',
    studySequence: [
      'Read LES-086 and LES-087.',
      'Study the Stripe idempotency documentation in this case.',
      'Complete the timeout-retry challenge.',
      'Continue to the hypothetical payment-ledger case for internal ledger design.',
    ],
    problemBackground: {
      system: 'Stripe public API idempotent requests, as described in Stripe API reference documentation.',
      purpose: 'Let clients retry create or update requests without accidentally performing the same operation twice.',
      users: 'Developers integrating Stripe payments and other mutating API calls.',
      problem: 'A network timeout leaves the client unsure whether the first request succeeded.',
      whyInteresting:
        'The public contract is precise enough to design a safe client. It is not a map of Stripe internal services.',
    },
    requirements: {
      functional: [
        'Retry a mutating request after a connection error.',
        'Return the saved result for a repeated key when the documented conditions hold.',
        'Reject a reused key whose parameters do not match the original request.',
      ],
      nonFunctional: [
        'Clients must generate keys with enough entropy.',
        'Keys must not contain sensitive personal data.',
      ],
      performance: [
        'The documentation does not publish a latency target for the idempotency layer.',
      ],
      availability: [
        'Retries are part of surviving connection errors.',
      ],
      security: [
        'Avoid email addresses or personal identifiers as idempotency keys.',
      ],
      data: [
        'API v1 saves status code and body after endpoint execution begins.',
        'API v1 removes keys after they are at least 24 hours old.',
      ],
      operational: [
        'All API v1 POST requests accept idempotency keys.',
        'GET and DELETE requests are already idempotent, and sending a key has no effect.',
      ],
    },
    claims: [
      {
        statement:
          'Stripe API v1 saves the status code and body of the first request made with a given idempotency key after endpoint execution begins. Later retries with the same key return the saved response, including 500 errors.',
        kind: 'verified_public_fact',
        sourceIds: ['stripe-idempotency'],
      },
      {
        statement:
          'API v1 keys can be up to 255 characters and are automatically removed after they are at least 24 hours old. Reusing a removed key is treated as a new request.',
        kind: 'verified_public_fact',
        sourceIds: ['stripe-idempotency'],
      },
      {
        statement:
          'A merchant system still needs its own ledger and order state. The public key contract protects Stripe API retries. It does not by itself design the merchant database.',
        kind: 'engineering_interpretation',
        sourceIds: ['stripe-idempotency'],
      },
      {
        statement:
          'This case does not describe Stripe internal storage, queues, or datacenter topology.',
        kind: 'educational_assumption',
        sourceIds: ['stripe-idempotency'],
      },
    ],
    architecture: {
      components: [
        { name: 'Merchant application', responsibility: 'Create a unique key for one logical payment attempt and persist that key with the order.' },
        { name: 'Idempotency-Key header', responsibility: 'Carry the client key on API v1 POST requests.' },
        { name: 'Stripe API v1', responsibility: 'Recognize retries and return the saved first response after execution begins.' },
        { name: 'Merchant ledger or order row', responsibility: 'Record the local payment intent so a process crash can retry with the same key.' },
      ],
      dataFlow: [
        'The merchant creates an order and stores an idempotency key.',
        'The merchant sends a POST with that key.',
        'If the response is lost, the merchant retries with the same key and the same parameters.',
      ],
      communication: ['HTTPS requests to the Stripe API.'],
      storage: [
        'Stripe stores the first v1 result for the key lifetime described in the documentation.',
        'The merchant must store the key locally. That local store is an educational client requirement, not a published Stripe internal schema.',
      ],
      externalDependencies: ['Stripe API availability and the documented key lifetime.'],
      failureBoundaries: [
        'Validation failures and concurrent-key conflicts do not save an idempotent result, and those requests can be retried.',
        'After key expiry, a reused key is a new request.',
      ],
    },
    diagrams: [
      {
        id: 'stripe-idempotent-retry',
        kind: 'sequence',
        title: 'Safe retry with a stored idempotency key',
        caption: 'Client sequence around the public Stripe API v1 contract.',
        explanation:
          'The merchant persists the key before the first POST. A timeout retries the same key. Stripe returns the saved result if the first execution began. The merchant then updates its own order from that result.',
        messages: [
          { from: 'Merchant', to: 'Local order store', label: 'save key with order' },
          { from: 'Merchant', to: 'Stripe API', label: 'POST with Idempotency-Key' },
          { from: 'Stripe API', to: 'Merchant', label: 'timeout or saved result' },
          { from: 'Merchant', to: 'Stripe API', label: 'retry same key and parameters' },
        ],
      },
    ],
    decisions: [
      {
        id: 'stripe-client-key-store',
        title: 'Persist the idempotency key before calling the API',
        context: 'A process can crash after Stripe accepts a charge and before the merchant stores the response.',
        problem: 'If the retry generates a new key, Stripe treats it as a new request.',
        constraints: [
          'The key must stay stable for the logical attempt.',
          'Parameters must stay the same on retry.',
        ],
        alternatives: [
          { name: 'Generate a new key on every retry', summary: 'Simple and unsafe after a timeout.' },
          { name: 'Persist one key per logical attempt', summary: 'Lets a retry recover the first result.' },
          { name: 'Never retry', summary: 'Avoids duplicates and leaves paid orders unfinished.' },
        ],
        chosenApproach: 'Store one key with the local order before the first request, and reuse it until the attempt is resolved.',
        reasoning:
          'The public API can recognize a retry only when the client presents the same key. The merchant process must remember that key across crashes.',
        tradeoffs: [
          'Key storage adds a local write before the payment call.',
          'A key reused after 24 hours can create a new request.',
        ],
        risks: ['Using a user email as the key leaks personal data into logs and keys.'],
        consequences: ['Order state machines need a pending state for unknown outcomes.'],
        reconsiderWhen: [
          'The integration moves to an API version whose idempotency behavior differs from the v1 contract described here.',
        ],
      },
    ],
    scalingChallenges: [
      'A retry storm after a timeout can multiply load if clients do not bound retries.',
      'Keys must remain unique across concurrent checkouts.',
    ],
    failureScenarios: [
      {
        title: 'Timeout after the charge succeeds',
        whatHappens: 'The merchant does not see the response.',
        architectureResponse: 'Retry with the same key and parameters. API v1 returns the saved status and body.',
        remainingVulnerability: 'If the merchant retries with a new key, a second charge can be created.',
      },
      {
        title: 'Retry after key expiry',
        whatHappens: 'The original key is older than the documented v1 lifetime.',
        architectureResponse: 'Treat the local order as needing reconciliation against Stripe records before creating a new attempt.',
        remainingVulnerability: 'Blindly retrying with the old key can create a new charge.',
      },
    ],
    lessons: {
      important: [
        'A timeout is an unknown outcome.',
        'Idempotency keys make retries safe only when the client reuses the key and parameters.',
        'Public API contracts do not reveal internal architecture.',
      ],
      misconceptions: [
        'GET is already idempotent. A key on GET has no effect.',
        'A saved 500 response can be returned on retry for API v1.',
      ],
      tradeoffs: [
        'Automatic retries improve completion and require stable keys.',
      ],
      recommendations: [
        'Store the key before the first call.',
        'Compare parameters on retry.',
        'Reconcile expired or ambiguous attempts against the payment provider.',
      ],
      relatedConcepts: ['At-least-once delivery', 'Outbox', 'Ledger'],
      furtherQuestions: [
        'Where does your checkout store the key if the web process dies?',
        'How do you detect a retry that changed the amount?',
      ],
    },
    challenges: [
      {
        id: 'ecs-stripe-idempotency:timeout-retry',
        title: 'Design a safe payment retry',
        kind: 'architecture_decision',
        prompt:
          'A checkout service calls a payment API that supports idempotency keys. The first request times out. Design the local state, retry, and reconciliation path.',
        requirements: [
          'Show where the key is stored.',
          'Define what happens on timeout, success, and key expiry.',
          'Prevent a second charge for the same checkout intent.',
        ],
        alternatives: [
          'Retry immediately with a new key.',
          'Persist one key per checkout intent and retry with the same parameters.',
          'Mark the order paid as soon as the request is sent.',
        ],
        evaluationCriteria: [
          'The design treats timeout as unknown.',
          'The design reuses the key.',
          'The design has a reconciliation path after key expiry.',
        ],
        referenceDiscussion:
          'Create the local order in a pending state and store a unique key first. Send the payment request with that key. On timeout, retry the same key and parameters. On success, record the provider result. After the documented key lifetime, look up the provider payment before starting a new attempt. Marking an order paid before a confirmed result creates false success. A new key after timeout creates duplicate-charge risk.',
        relatedPracticeLabId: 'sd-payments',
      },
    ],
    assessmentQuestions: [
      {
        id: 'stripe-q1',
        question: 'What does Stripe API v1 do when a key is reused with different parameters?',
        options: [
          'It ignores the difference and creates a second object.',
          'It errors to prevent accidental misuse.',
          'It deletes the original object.',
          'It converts the request into a GET.',
        ],
        correctIndex: 1,
        explanation: 'The documentation says the idempotency layer compares parameters and errors if they differ.',
      },
      {
        id: 'stripe-q2',
        question: 'What should a client avoid using as an idempotency key?',
        options: [
          'A random UUID',
          'An email address or other personal identifier',
          'A locally stored checkout attempt id with high entropy',
          'A random string shorter than 255 characters',
        ],
        correctIndex: 1,
        explanation: 'Stripe advises against sensitive data such as email addresses or personal identifiers.',
      },
    ],
    sources: [
      {
        id: 'stripe-idempotency',
        title: 'Idempotent requests',
        publisher: 'Stripe',
        url: 'https://docs.stripe.com/api/idempotent_requests',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'API v1 saved status and body after execution begins',
          '255 character keys and removal after at least 24 hours',
          'POST accepts keys; GET and DELETE keys have no effect',
        ],
        limitation: 'This page documents the public API contract. It does not describe Stripe internal architecture. API v2 retry behavior differs and is only summarized on the same page.',
      },
    ],
  },
];
