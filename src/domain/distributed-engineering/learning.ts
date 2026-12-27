export const DISTRIBUTED_JOURNEY = [
  'Name the failure the design must survive',
  'Trace messages, clocks, replicas, or a consensus round on a small cluster',
  'Separate a teaching model from a real multi-node deployment',
  'Connect the mechanism to payments, inventory, chat, or storage',
] as const;

export const DISTRIBUTED_LESSON_LINKS = [
  { id: 'LES-063', title: 'Pooling, replicas, partitioning, and sharding' },
  { id: 'LES-070', title: 'Network protocols and communication' },
  { id: 'LES-086', title: 'Idempotency keys, rate limiting, and signed webhooks' },
  { id: 'LES-087', title: 'Fallacies of distributed computing, partial failures, and timeouts' },
  { id: 'LES-088', title: 'Leader-follower, multi-leader, and leaderless replication' },
  { id: 'LES-089', title: 'Consistency models, CAP, and PACELC' },
  { id: 'LES-090', title: 'Consistent hashing, rebalancing, and virtual nodes' },
  { id: 'LES-091', title: 'Clock skew, Lamport timestamps, vector clocks, and HLC' },
  { id: 'LES-092', title: 'Raft, Paxos intuition, leader election, and split brain' },
  { id: 'LES-093', title: 'Distributed locks, leases, gossip, and service discovery' },
  { id: 'LES-094', title: 'Two-phase commit, sagas, outbox, and event sourcing' },
  { id: 'LES-095', title: 'Backpressure, load shedding, circuit breakers, and bulkheads' },
  { id: 'LES-104', title: 'Multi-region disaster recovery' },
  { id: 'LES-120', title: 'Delivery guarantees, ordering, and dead-letter queues' },
] as const;

export interface DistributedCourseModule {
  id: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  simple: string;
  technical: string;
  terms: Array<{ term: string; meaning: string }>;
  diagram: string[];
  example: string;
  steps: string[];
  useCase: string;
  code: string;
  mistakes: string[];
  exercise: string;
  assessment: string;
  interview: string;
  reading: string;
  connections: string;
}

export const DISTRIBUTED_COURSE_MODULES: DistributedCourseModule[] = [
  {
    id: 'foundations',
    title: 'Foundations of distributed systems',
    objectives: [
      'Explain why one machine becomes many machines.',
      'Compare client-server, peer-to-peer, and service designs.',
    ],
    prerequisites: ['LES-087'],
    simple:
      'A distributed system is a set of computers that work together and look like one service to a user. Each computer can fail on its own. Messages can be late, lost, or repeated. The hard part is not drawing more boxes. The hard part is keeping useful work going when some boxes or links fail.',
    technical:
      'A single process shares memory and a clock. A distributed system shares neither. Nodes communicate by messages. Client-server puts authority on a service. Peer-to-peer lets nodes both request and serve. Horizontal scaling adds nodes. Geographic distribution places copies near users and also adds delay. Coordination is required whenever two nodes must agree on a value, a leader, or a lock. LES-087 already names the fallacies: the network is not reliable, latency is not zero, and topology changes. This module stays on why those facts force timeouts, retries, and explicit ownership.',
    terms: [
      { term: 'Partial failure', meaning: 'Some nodes or links fail while others keep working.' },
      { term: 'Horizontal scaling', meaning: 'Adding machines instead of only enlarging one machine.' },
    ],
    diagram: ['One application process', 'Split into services', 'Messages across a network', 'Independent failures'],
    example: 'A checkout page starts as one process. Orders, payments, and inventory later run on separate services. A timeout from payments does not prove the charge failed.',
    steps: ['Name the nodes.', 'Name the messages.', 'Name one failure that one machine would not have.'],
    useCase: 'A growing shop splits catalog, cart, and payment so each can scale and fail separately.',
    code: 'client -> API -> payment service; timeout means unknown, not failed',
    mistakes: ['Treating a remote call like a local function.', 'Assuming every node sees the same clock.'],
    exercise: 'Take a single-process order app and name three new failures after it is split into three services.',
    assessment: 'Why can a timeout not prove that a remote payment failed?',
    interview: 'Explain how a one-machine application becomes a distributed system and what new failures appear.',
    reading: 'LES-087 and the cluster laboratory.',
    connections: 'Step 45 covers process failure on one machine. Step 49 covers the packets that carry these messages.',
  },
  {
    id: 'models',
    title: 'System, network, and failure models',
    objectives: [
      'Name crash-stop, omission, timing, and Byzantine failures.',
      'Explain why partitions and message loss must be assumed.',
    ],
    prerequisites: ['LES-087'],
    simple:
      'Engineers choose a failure model before they choose an algorithm. A crash-stop node stops and stays stopped. A crash-recovery node can return with durable state. A Byzantine node can lie. A network can drop, duplicate, or reorder messages. If the model is too kind, the algorithm is unsafe.',
    technical:
      'Synchronous models assume bounded delay and bounded clock drift. Asynchronous models assume no such bounds, which makes perfect failure detection impossible. Partially synchronous models assume bounds hold eventually. Omission failures drop messages. Timing failures miss a deadline. A partition splits the cluster into groups that cannot talk. Independent failure domains matter: two replicas in one rack are not two independent failures. A timeout is evidence of suspicion, not proof of a crash.',
    terms: [
      { term: 'Crash-recovery', meaning: 'A node stops and later returns with persisted state.' },
      { term: 'Byzantine failure', meaning: 'A node can send arbitrary or conflicting messages.' },
    ],
    diagram: ['Sender', 'Network may drop or delay', 'Receiver may crash', 'Observer sees only a timeout'],
    example: 'A replica misses three heartbeats. The leader may be crashed, paused, or partitioned. The follower cannot tell which from the timeout alone.',
    steps: ['State the failure model.', 'State what a timeout proves.', 'Name the recovery assumption.'],
    useCase: 'A payment worker that restarts must not charge twice after crash-recovery.',
    code: 'timeout -> suspect; confirm with lease, quorum, or fencing before acting',
    mistakes: ['Treating every timeout as a crash.', 'Ignoring message duplication after a retry.'],
    exercise: 'For a lost acknowledgement, list three histories that look the same to the client.',
    assessment: 'What is the difference between crash-stop and crash-recovery?',
    interview: 'Why can a distributed algorithm not assume every channel is always available?',
    reading: 'LES-087 and the failure laboratory.',
    connections: 'Step 49 explains packet loss. This module explains what that loss means for application correctness.',
  },
  {
    id: 'clocks',
    title: 'Time, clocks, and ordering',
    objectives: [
      'Separate physical time from causal order.',
      'Compute Lamport and vector clock updates.',
    ],
    prerequisites: ['LES-091'],
    simple:
      'Two machines do not share one clock. A wall clock can drift or jump. A later timestamp does not prove that one event caused another. Logical clocks track order. Vector clocks can also detect concurrent events.',
    technical:
      'Clock skew is the difference between clocks at one moment. Clock drift is the rate at which a clock gains or loses time. NTP can reduce skew and can still step time. Lamport clocks increment on local events and take max(local, received)+1 on receive. If a happens before b, then L(a) < L(b). The reverse is not true. Vector clocks keep one counter per node. If neither vector dominates the other, the events are concurrent. Hybrid logical clocks combine a physical component with a logical counter. Timestamps alone do not establish causality when clocks disagree.',
    terms: [
      { term: 'Happens-before', meaning: 'A causal order from local sequence or a message send and receive.' },
      { term: 'Concurrent events', meaning: 'Events that do not causally affect each other.' },
    ],
    diagram: ['Node A local event', 'A sends to B', 'B receive', 'C independent event is concurrent with A'],
    example: 'Two shopping-cart edits on different phones can be concurrent. Last-write-wins by wall clock can drop one edit if a phone clock is fast.',
    steps: ['Assign Lamport times.', 'Assign vector clocks.', 'Mark concurrent pairs.'],
    useCase: 'A collaborative document must merge concurrent edits instead of trusting laptop clocks.',
    code: 'receive: L = max(L, incoming) + 1; vector[self] += 1 after merge',
    mistakes: ['Ordering writes by Date.now() across servers.', 'Treating Lamport order as proof of causality.'],
    exercise: 'Trace three nodes where B receives from A and C never hears from either. Name the concurrent pair.',
    assessment: 'Why can two machines disagree about which write happened first?',
    interview: 'Compare Lamport timestamps and vector clocks, including what each cannot detect.',
    reading: 'LES-091 and the clock laboratory.',
    connections: 'Step 50 covers hardware clocks. This module covers ordering across machines.',
  },
  {
    id: 'messaging',
    title: 'Distributed communication and messaging',
    objectives: [
      'Compare request-response, RPC, queues, and publish-subscribe.',
      'Explain at-most-once, at-least-once, and effectively-once processing.',
    ],
    prerequisites: ['LES-070', 'LES-120'],
    simple:
      'A remote call can fail after the work is done. Retries then create duplicates. Exactly-once delivery across an unreliable network is not a free property. Systems usually retry and make handlers idempotent.',
    technical:
      'RPC hides a message exchange behind a local-looking call and still needs timeouts. Queues buffer work. Publish-subscribe fans one event to many consumers. At-most-once can lose work. At-least-once can duplicate work. Effectively-once processing means the business effect happens once, usually with an idempotency key or a transactional inbox. Ordering is per partition or per key, not global, unless a single sequencer exists. Dead-letter queues hold poison messages. Backpressure slows producers when consumers fall behind. Trace context must travel with the request so one user action can be followed across services. LES-120 already covers Kafka-style delivery. This module stays on application communication.',
    terms: [
      { term: 'Idempotent handler', meaning: 'A handler whose repeated execution has the same business effect as one execution.' },
      { term: 'Dead-letter queue', meaning: 'A holding queue for messages that failed processing after bounded retries.' },
    ],
    diagram: ['Producer', 'Broker', 'Consumer', 'Ack after durable handle', 'Retry or DLQ'],
    example: 'A payment webhook is delivered twice. The ledger stores the event id and ignores the second delivery.',
    steps: ['Choose a delivery guarantee.', 'Name the duplicate path.', 'Name the idempotency key.'],
    useCase: 'Order confirmation emails must not send twice when the broker redelivers.',
    code: 'if inbox.has(eventId) return; apply(); inbox.add(eventId)',
    mistakes: ['Acknowledging before the side effect is durable.', 'Calling exactly-once delivery a network guarantee.'],
    exercise: 'A consumer crashes after charging a card and before ack. Describe the safe retry.',
    assessment: 'Why is idempotent processing required with at-least-once delivery?',
    interview: 'Explain why exactly-once delivery is difficult and what engineers implement instead.',
    reading: 'LES-086, LES-120, and the existing retry laboratory.',
    connections: 'Step 49 covers transport. Step 40 covers stream pipelines. This module covers application delivery semantics.',
  },
  {
    id: 'replication',
    title: 'Replication and distributed data',
    objectives: [
      'Compare leader, multi-leader, and leaderless replication.',
      'Explain quorum reads, lag, and conflict repair.',
    ],
    prerequisites: ['LES-088', 'LES-063'],
    simple:
      'Replication keeps copies of data so a machine failure does not lose the service. Copies also create lag and conflicts. A read from a lagging replica can miss a write the user just made.',
    technical:
      'Leader-follower sends writes to one leader. Multi-leader accepts writes in more than one place and must resolve conflicts. Leaderless designs send writes to several replicas. Synchronous replication waits for copies and raises latency. Asynchronous replication acknowledges earlier and can lose unreplicated writes if the leader dies. Semi-synchronous waits for at least one replica. Quorum reads and writes use R and W. On a fixed replica set, R + W > N makes a read quorum overlap a write quorum. Read repair and anti-entropy, often with Merkle trees, converge replicas. Hinted handoff stores a write for a down replica. Step 46 covers database replication practice. This module covers the distributed trade-off among performance, availability, and consistency.',
    terms: [
      { term: 'Replication lag', meaning: 'The delay before a follower applies a leader write.' },
      { term: 'Anti-entropy', meaning: 'Background repair that compares replicas and copies missing updates.' },
    ],
    diagram: ['Client write', 'Leader', 'Followers apply later', 'Read may see old or new value'],
    example: 'A user updates a profile and immediately reloads. A lagging replica can still show the old name.',
    steps: ['Name the write path.', 'Name the lag window.', 'Choose a conflict rule.'],
    useCase: 'A catalog can serve stale product text. An account balance usually cannot.',
    code: 'async write: ack on leader; follower read may be stale until catch-up',
    mistakes: ['Calling a replica a backup.', 'Using last-write-wins with unsynchronized clocks.'],
    exercise: 'For N=3, W=2, R=2, explain why a read can see the latest successful write if no replica is lost.',
    assessment: 'What can a client observe during asynchronous replication lag?',
    interview: 'Compare synchronous and asynchronous replication, including the failure case of each.',
    reading: 'LES-088 and the replication laboratory.',
    connections: 'Step 46 owns storage engines. This module owns replica behavior across machines.',
  },
  {
    id: 'consistency',
    title: 'Consistency models',
    objectives: [
      'Distinguish linearizability, causal, session, and eventual consistency.',
      'Choose a model from the harm of a stale read.',
    ],
    prerequisites: ['LES-089'],
    simple:
      'Consistency models answer what a client is allowed to observe. They are not interchangeable. A social feed can often show a slightly old post. A bank balance that goes backward after a deposit is a defect.',
    technical:
      'Linearizability makes operations appear to take effect in one real-time order. Sequential consistency keeps one order that need not match real time. Causal consistency preserves cause and effect, so a reply cannot appear before the post. Eventual consistency promises convergence if updates stop. Read-your-writes, monotonic reads, monotonic writes, and consistent prefix are session guarantees. Client-observed consistency can be stronger than replica lag if the client stays on the leader. Eventual consistency is acceptable for a like counter that merges. It is dangerous for inventory that can oversell.',
    terms: [
      { term: 'Linearizability', meaning: 'Each operation appears to happen at one instant between its start and end.' },
      { term: 'Session guarantee', meaning: 'A per-client promise such as read-your-writes.' },
    ],
    diagram: ['Write on leader', 'Client reads leader: fresh', 'Client reads lagging replica: stale'],
    example: 'A collaborative document needs causal or stronger order. A view counter can converge later.',
    steps: ['Name the harmful stale read.', 'Choose the model.', 'Name the latency cost.'],
    useCase: 'Inventory reservation needs a stronger model than a product recommendation count.',
    code: 'balance read after deposit must not return the old balance if the product promised read-your-writes',
    mistakes: ['Calling every model strong consistency.', 'Using eventual consistency for money movement.'],
    exercise: 'For a cart, a feed, and a transfer, name the weakest consistency that is still safe.',
    assessment: 'Why can eventual consistency be acceptable for a feed and dangerous for inventory?',
    interview: 'Explain linearizability versus causal consistency with one client-visible example of each.',
    reading: 'LES-089 and the replication laboratory.',
    connections: 'Database isolation in Step 46 is related and is not the same as replica consistency.',
  },
  {
    id: 'cap',
    title: 'CAP theorem and PACELC',
    objectives: [
      'State CAP only for partition behavior.',
      'Use PACELC for the healthy-state latency trade-off.',
    ],
    prerequisites: ['LES-089'],
    simple:
      'When a network partition splits a cluster, a system cannot keep both linearizable consistency and full availability for every request. CAP does not say a healthy system simply picks any two letters.',
    technical:
      'Consistency in CAP means linearizable or atomic behavior, not every casual use of the word. Availability means every request to a non-failing node receives a response. Partition tolerance means the system continues despite lost messages between groups. Partitions cannot be ignored on a real network. During a partition, a CP design refuses or waits on the minority. An AP design answers and may diverge. PACELC says that if there is a partition, trade availability against consistency, else trade latency against consistency. A system can be PC/EC or PA/EL. The healthy state is the common case.',
    terms: [
      { term: 'Network partition', meaning: 'Some nodes cannot exchange messages even though they are running.' },
      { term: 'PACELC', meaning: 'A refinement that also names the latency versus consistency trade-off when the network is healthy.' },
    ],
    diagram: ['Healthy cluster: latency vs consistency', 'Partition: majority vs minority', 'Heal and reconcile'],
    example: 'A five-node store loses contact with two nodes. Linearizable writes continue on the majority and stop on the minority.',
    steps: ['Ask whether a partition exists.', 'If yes, name C or A behavior.', 'If no, name L or C behavior.'],
    useCase: 'A global cart may stay writable during a regional split. A ledger usually refuses a minority write.',
    code: 'if partition and require linearizable and reachable < quorum: refuse write',
    mistakes: ['Saying a system is CA on an unreliable network.', 'Using CAP to describe ordinary healthy latency.'],
    exercise: 'Describe one healthy read that is fast and possibly stale, and one partitioned write that must refuse.',
    assessment: 'What does PACELC add that CAP does not say?',
    interview: 'Explain CAP without the pick-two slogan, then apply PACELC to a healthy cluster.',
    reading: 'LES-089 and the CAP laboratory.',
    connections: 'Step 38 workbench quorum controls are teaching math. This module owns the theorem statement.',
  },
  {
    id: 'consensus',
    title: 'Consensus algorithms',
    objectives: [
      'Explain agreement, safety, and liveness.',
      'Trace Raft elections and Basic Paxos rounds.',
    ],
    prerequisites: ['LES-092'],
    simple:
      'Consensus lets nodes agree on one value or one log order even when some nodes fail. A majority quorum makes two decisions overlap. Safety means two leaders do not commit conflicting histories. Liveness means the cluster can eventually make progress.',
    technical:
      'Raft elects a leader with terms, RequestVote, and randomized timeouts. A candidate needs a majority and an up-to-date log. The leader replicates with AppendEntries. Followers reject a mismatched previous log entry. An entry commits after a majority stores it, and a leader commits only entries from its current term. Membership changes and snapshots are production concerns beyond the teaching stepper. Basic Paxos uses proposers, acceptors, and learners. Prepare and promise protect a proposal number. Accept and accepted record a value. A later proposer must adopt an already accepted value. Multi-Paxos repeats the idea for a log. Viewstamped Replication and Zab are related replicated-log designs. PBFT handles Byzantine faults with a larger quorum. Proof of Work and Proof of Stake solve a different problem: open membership and adversarial miners or validators. They are not a substitute for Raft inside a trusted database cluster.',
    terms: [
      { term: 'Safety', meaning: 'Nothing bad happens, such as two committed values for one decision.' },
      { term: 'Liveness', meaning: 'Something good eventually happens, such as a new leader after a crash.' },
    ],
    diagram: ['Follower timeout', 'RequestVote', 'Majority', 'Leader', 'AppendEntries', 'Commit'],
    example: 'A three-node metadata store elects one leader. A partitioned old leader cannot commit a new write.',
    steps: ['Start an election.', 'Collect a majority.', 'Replicate and commit.'],
    useCase: 'etcd and many databases use a Raft-style log for cluster metadata. Public docs describe that role. This course does not invent private internals.',
    code: 'vote if term is newer and candidate log is at least as up to date',
    mistakes: ['Deploying four voters and expecting more fault tolerance than three.', 'Confusing blockchain consensus with database consensus.'],
    exercise: 'A five-node cluster splits 2 and 3. Explain which side can elect a leader.',
    assessment: 'Why must a Raft candidate have a log at least as up to date as the voter?',
    interview: 'Trace a Raft election and a leader failure, then contrast Basic Paxos prepare and accept.',
    reading: 'LES-092, the Raft laboratory, and the Paxos laboratory.',
    connections: 'Step 46 mentions Raft for replicated databases. This module teaches the algorithm mechanics.',
  },
  {
    id: 'coordination',
    title: 'Coordination, membership, and locks',
    objectives: [
      'Explain failure detection, gossip, and leases.',
      'Show why fencing tokens protect a shared resource.',
    ],
    prerequisites: ['LES-093'],
    simple:
      'A timeout does not prove a remote machine has crashed. Locks that expire can still be held by a paused process. A fencing token lets storage reject the stale holder.',
    technical:
      'Membership services track who is in the cluster. Heartbeats and suspicion-based detectors trade speed against false alarms. Gossip spreads membership without a single coordinator. Leader election chooses one coordinator. A lease grants ownership until a deadline. A distributed lock without fencing is unsafe for correctness because a garbage-collection pause can outlive the lease. The next holder receives a higher token. Storage rejects a write with an older token. ZooKeeper, etcd, and Consul are public coordination systems with different APIs. This course does not claim a live deployment of any of them.',
    terms: [
      { term: 'Lease', meaning: 'Time-bounded ownership that must be renewed.' },
      { term: 'Fencing token', meaning: 'A monotonic number that storage uses to reject stale writers.' },
    ],
    diagram: ['Client A lease token 1', 'A pauses', 'Lease expires', 'Client B token 2', 'Storage rejects token 1'],
    example: 'A lock holder pauses. Another worker takes the lock and writes. The first worker wakes and must not overwrite the file.',
    steps: ['Acquire a lease.', 'Expire it.', 'Issue a higher token.', 'Reject the stale write.'],
    useCase: 'A scheduler must not let two workers own the same job after a pause.',
    code: 'if token < highestToken: reject; else accept and store token',
    mistakes: ['Using a TTL lock alone for a bank transfer.', 'Treating a missed heartbeat as a proven crash.'],
    exercise: 'Show one history where fencing is off and the stale writer wins.',
    assessment: 'Why does lease expiry not make a lock safe by itself?',
    interview: 'Explain fencing tokens with a paused client and a storage check.',
    reading: 'LES-093 and the lock laboratory.',
    connections: 'Step 42 covers Kubernetes leases at the platform layer. This module covers the correctness rule.',
  },
  {
    id: 'partitioning',
    title: 'Partitioning and distributed storage architecture',
    objectives: [
      'Compare range, hash, and consistent hashing.',
      'Explain rebalancing and hot partitions.',
    ],
    prerequisites: ['LES-090', 'LES-063'],
    simple:
      'Partitioning splits data so one machine does not hold every key. When nodes join or leave, keys must move. Consistent hashing moves fewer keys than modulo hashing.',
    technical:
      'Range partitioning keeps nearby keys together and can create a hot newest range. Hash partitioning spreads keys and makes range scans scatter. Consistent hashing places nodes and keys on a ring. A key belongs to the next node clockwise. Virtual nodes spread load and reduce hot spots. Rebalancing moves only the keys whose owner changed. Cross-partition operations need scatter-gather or a transaction. Hot partitions come from celebrity keys or monotonic ids. Step 46 covers shard keys and database routing. This module covers ownership movement.',
    terms: [
      { term: 'Virtual node', meaning: 'Several ring positions for one physical node.' },
      { term: 'Hot partition', meaning: 'One partition receives far more traffic than the others.' },
    ],
    diagram: ['Key hash', 'Ring', 'Clockwise owner', 'Node join moves only neighboring keys'],
    example: 'Adding a fourth cache node with modulo hashing remaps most keys. A hash ring remaps about one quarter.',
    steps: ['Hash keys and nodes.', 'Find owners.', 'Add a node.', 'Count moved keys.'],
    useCase: 'A session store adds capacity without flushing every session.',
    code: 'owner = first vnode clockwise from hash(key)',
    mistakes: ['Using modulo hashing for a cache that frequently changes size.', 'Choosing a monotonic shard key for a hot write path.'],
    exercise: 'Compare moved-key percentage for modulo and consistent hashing on the same key set.',
    assessment: 'Why do virtual nodes improve balance?',
    interview: 'Explain consistent hashing and what happens when a node is removed.',
    reading: 'LES-090 and the hashing laboratory.',
    connections: 'Step 46 owns shard-key selection. This module owns ring movement.',
  },
  {
    id: 'transactions',
    title: 'Distributed transactions',
    objectives: [
      'Explain 2PC blocking and saga compensation.',
      'Handle partial success without pretending every step can roll back.',
    ],
    prerequisites: ['LES-094'],
    simple:
      'A local transaction commits or aborts on one database. A business workflow often spans payment, inventory, and shipping. If one step succeeds and a later step fails, the earlier step may need a compensation, not a magic undo.',
    technical:
      'Two-phase commit asks participants to prepare, then commit or abort. If the coordinator crashes after prepare, participants can be in doubt and hold locks. Three-phase commit tries to reduce blocking and needs stronger timing assumptions. Sagas run local transactions and compensations. Orchestration uses one coordinator. Choreography uses events. Compensations must be idempotent. A transactional outbox writes the business row and the event in one local transaction. An inbox records processed event ids. Change data capture can publish the outbox. Partial success is a normal distributed outcome.',
    terms: [
      { term: 'In doubt', meaning: 'A participant voted yes and does not yet know commit or abort.' },
      { term: 'Compensating transaction', meaning: 'A later action that semantically undoes an earlier committed step.' },
    ],
    diagram: ['Prepare', 'All yes', 'Coordinator crash', 'Participants in doubt', 'Recover or compensate'],
    example: 'Payment succeeds and inventory reservation fails. The saga refunds or releases, and records the unknown window.',
    steps: ['Name local commits.', 'Name the failure point.', 'Name the compensation or the blocked state.'],
    useCase: 'An order workflow reserves stock, charges a card, and ships. Shipping failure needs a documented compensation.',
    code: 'outbox row commits with order; publisher retries until ack; consumer inbox dedupes',
    mistakes: ['Assuming 2PC always rolls back after a crash.', 'Publishing an event after commit with no outbox.'],
    exercise: 'A transfer debits account A and crashes before crediting B. Describe recovery.',
    assessment: 'Why can participants block after a coordinator crash in 2PC?',
    interview: 'Compare 2PC and a saga for an order workflow, including one partial-success case.',
    reading: 'LES-094 and the transaction laboratory.',
    connections: 'Step 46 covers local ACID. This module covers multi-service atomicity limits.',
  },
  {
    id: 'fault-tolerance',
    title: 'Fault tolerance and resilience',
    objectives: [
      'Choose retries, timeouts, circuit breakers, and load shedding.',
      'Explain cascading failure across dependent services.',
    ],
    prerequisites: ['LES-095', 'LES-087'],
    simple:
      'Fault tolerance keeps a service useful after a failure. Retries help only when they are bounded, delayed, and jittered. Unlimited retries can turn a small outage into a larger one.',
    technical:
      'Redundancy and replication survive node loss. Failover promotes a standby. Active-active serves from more than one site and must handle conflicts. Active-passive waits to promote. Exponential backoff increases delay. Jitter spreads retries. A circuit breaker stops calling a failing dependency. Bulkheads isolate pools. Load shedding rejects excess work. Backpressure slows producers. Disaster recovery names RTO and RPO. Cascading failure happens when timeouts and retries amplify load. Step 39 covers incident response. This module covers the distributed mechanisms.',
    terms: [
      { term: 'Jitter', meaning: 'Random delay that prevents retries from aligning.' },
      { term: 'Bulkhead', meaning: 'An isolated resource pool that stops one dependency from exhausting the whole process.' },
    ],
    diagram: ['Dependency slows', 'Callers retry', 'Queue grows', 'Breaker opens', 'Load shed'],
    example: 'A catalog timeout causes checkout retries. Without a budget, checkout threads fill and the shop fails.',
    steps: ['Set a timeout.', 'Bound retries.', 'Add jitter.', 'Open a breaker.'],
    useCase: 'A recommendation service can degrade. Checkout should shed load before it collapses.',
    code: 'sleep = random(0, min(cap, base * 2^attempt))',
    mistakes: ['Retrying immediately from every client.', 'Sharing one thread pool across every dependency.'],
    exercise: 'Trace a slow payment dependency through timeout, retry, queue growth, and breaker open.',
    assessment: 'Why does jitter reduce a retry storm?',
    interview: 'Explain how a cascading failure develops and name two controls that interrupt it.',
    reading: 'LES-095 and the failure laboratory.',
    connections: 'Step 39 owns on-call practice. This module owns the failure mechanics.',
  },
  {
    id: 'security',
    title: 'Distributed systems security',
    objectives: [
      'Name node identity, mTLS, and replay protection.',
      'Treat membership and coordination as trust boundaries.',
    ],
    prerequisites: ['LES-086'],
    simple:
      'Machines that trust every peer can be joined by an attacker. Service calls need identity, encryption, and authorization. A replayed message can repeat a payment if the receiver does not remember the request id.',
    technical:
      'A trust boundary separates callers that must authenticate. Mutual TLS authenticates both sides. Service identity is not the same as a user session. Authorization decides which caller may change which resource. Secure discovery prevents a client from being pointed at a fake node. Secrets need rotation. Message integrity detects tampering. Replay protection uses nonces, timestamps, or idempotency keys. Byzantine behavior is a security model as well as a failure model. Supply-chain risk includes a compromised node image. Simulators in this course do not scan networks or contact real services.',
    terms: [
      { term: 'Mutual TLS', meaning: 'Both client and server present certificates.' },
      { term: 'Replay attack', meaning: 'A captured valid message is sent again.' },
    ],
    diagram: ['Caller identity', 'mTLS', 'Authorize', 'Check replay id', 'Apply'],
    example: 'A captured transfer request must fail the second time because the ledger already stored the request id.',
    steps: ['Authenticate the node.', 'Authorize the action.', 'Reject a replay.'],
    useCase: 'Cluster membership changes must be authenticated so a stranger cannot vote.',
    code: 'verify cert; check permission; if requestId seen: return stored result',
    mistakes: ['Trusting a private network as authentication.', 'Logging secrets during a coordination debug.'],
    exercise: 'Name the checks a follower should make before accepting a membership change.',
    assessment: 'Why does encryption alone not stop a replay?',
    interview: 'Describe node identity, mTLS, and replay protection for an internal payment call.',
    reading: 'LES-086 and the existing security route.',
    connections: 'Step 43 owns application security labs. This module owns service-to-service trust.',
  },
  {
    id: 'performance',
    title: 'Distributed systems performance',
    objectives: [
      'Explain fan-out, tail latency, and quorum wait.',
      'Separate educational assumptions from measurements.',
    ],
    prerequisites: ['LES-096'],
    simple:
      'A request that waits for many downstream services is only as fast as the slowest required call. As fan-out grows, the chance that one call is slow also grows.',
    technical:
      'Tail latency is a high percentile, not the average. Fan-out multiplies failure probability if every call must succeed. Request amplification happens when one user action becomes many internal calls. Queueing delay rises sharply as utilization approaches one. Batching and connection pooling reduce overhead. Data locality avoids remote reads. Replication and serialization add cost. Quorum latency is the wait for the slowest replica in the quorum, not the fastest. Hot keys overload one partition. These laboratories use labeled assumptions. They are not production benchmarks.',
    terms: [
      { term: 'Tail latency', meaning: 'A high percentile such as p99, which can be much larger than the median.' },
      { term: 'Fan-out', meaning: 'One request that calls many downstream services.' },
    ],
    diagram: ['User request', 'Fan-out to four services', 'Wait for all', 'Tail follows the slowest'],
    example: 'A product page calls catalog, price, inventory, and recommendations. One slow call sets the page time.',
    steps: ['Count downstream calls.', 'Estimate success as a product.', 'Take the slowest required latency.'],
    useCase: 'A search page that waits for ten shards inherits the slowest shard.',
    code: 'success ~= p^n; tail = max(required latencies)',
    mistakes: ['Averaging latencies and ignoring p99.', 'Treating a teaching millisecond as a measured SLA.'],
    exercise: 'If each of 5 calls succeeds with probability 0.99, compute the all-success probability.',
    assessment: 'Why does fan-out raise tail latency?',
    interview: 'Explain request amplification and quorum wait with one page-load example.',
    reading: 'LES-096 and the performance laboratory.',
    connections: 'Step 38 capacity labs estimate load. This module explains multi-service wait.',
  },
  {
    id: 'multiregion',
    title: 'Global and multi-region systems',
    objectives: [
      'Compare active-active and active-passive regions.',
      'Explain cross-region lag, RPO, and write conflicts.',
    ],
    prerequisites: ['LES-104'],
    simple:
      'A global application places copies near users and must survive a regional outage. Distance adds lag. Two regions that both accept writes can conflict.',
    technical:
      'Active-passive keeps one writable region and a standby. Failover has an RTO and can lose unreplicated writes, which is the RPO. Active-active serves more than one region and needs conflict handling or partitioned ownership. Cross-region consistency costs latency. Data sovereignty can forbid copying some records out of a region. Regional isolation limits blast radius. Global traffic routing sends users to a healthy region. Provider features differ. This course separates a theoretical design from a named product capability. LES-104 already introduces multi-region disaster recovery.',
    terms: [
      { term: 'RPO', meaning: 'How much recent data the design may lose after a failure.' },
      { term: 'RTO', meaning: 'How long recovery may take before service returns.' },
    ],
    diagram: ['Users', 'Regional routing', 'Region A writes', 'Async copy to Region B', 'Failover'],
    example: 'A shop writes orders in one region and replicates asynchronously. A regional loss can drop the last unreplicated orders.',
    steps: ['Name the writable regions.', 'Name the lag.', 'Name failover and conflict rules.'],
    useCase: 'A global chat can keep regional presence and still need a conflict rule for profile edits.',
    code: 'if region down: route to standby; report possible RPO loss',
    mistakes: ['Claiming zero data loss with asynchronous cross-region copy.', 'Treating one cloud diagram as every provider.'],
    exercise: 'Choose active-passive or active-active for a ledger and for a public feed, and justify each.',
    assessment: 'Why does asynchronous multi-region replication create an RPO?',
    interview: 'Design a regional failover and state the consistency and data-loss trade-off.',
    reading: 'LES-104 and the multi-region notes in the replication laboratory.',
    connections: 'Step 42 covers cloud regions. This module covers distributed write and failover trade-offs.',
  },
  {
    id: 'advanced',
    title: 'Snapshots, CRDTs, logs, and state machines',
    objectives: [
      'Explain CRDT merge and Chandy-Lamport snapshots.',
      'Know when these tools add unnecessary complexity.',
    ],
    prerequisites: ['LES-094', 'LES-091'],
    simple:
      'Some systems need a consistent picture of many nodes, or a merge that does not lose concurrent updates. CRDTs and snapshots solve those problems. They are not required for every service.',
    technical:
      'A distributed snapshot records a global state without stopping every node. Chandy-Lamport uses marker messages on FIFO channels. CRDTs converge if merge is commutative, associative, and idempotent. A G-Counter sums per-replica counts. A PN-Counter keeps increments and decrements. An OR-Set keeps unique add tags so a concurrent add can survive a remove. Event sourcing stores facts as a log. Log compaction keeps the latest value per key. Stream processors must state their delivery limits. State machine replication applies the same committed log on every replica. Consensus-backed services use that log for metadata. These tools add operational cost. A single-leader database is often enough.',
    terms: [
      { term: 'CRDT', meaning: 'A replicated data type whose merge converges without a coordinator.' },
      { term: 'State machine replication', meaning: 'Replicas apply the same ordered commands and reach the same state.' },
    ],
    diagram: ['Replica A update', 'Replica B update', 'Merge', 'Same converged value'],
    example: 'An offline cart can merge two device edits with an OR-Set. A bank transfer should not be a casual CRDT.',
    steps: ['Name concurrent updates.', 'Apply merge.', 'Check convergence.'],
    useCase: 'Collaborative presence counts can use a CRDT. Payment capture usually needs a stronger coordinator.',
    code: 'G-Counter merge: max per replica, then sum',
    mistakes: ['Using a CRDT where a single owner is simpler and safer.', 'Calling a snapshot a backup.'],
    exercise: 'Merge two G-Counters after A increments twice and B increments once.',
    assessment: 'Which three merge properties let a CRDT converge?',
    interview: 'Explain OR-Set merge and one case where a CRDT is the wrong tool.',
    reading: 'LES-094, LES-091, and the CRDT laboratory.',
    connections: 'Step 40 covers stream processing. This module covers convergence and snapshot theory.',
  },
];

export const DISTRIBUTED_PATHS = [
  { id: 'path-distributed-foundations', title: 'Distributed Systems Foundations', lessonIds: ['LES-087', 'LES-088'] },
  { id: 'path-distributed-messaging', title: 'Distributed Communication and Messaging', lessonIds: ['LES-086', 'LES-120'] },
  { id: 'path-distributed-replication', title: 'Replication and Consistency', lessonIds: ['LES-088', 'LES-089'] },
  { id: 'path-distributed-consensus', title: 'Consensus Algorithms', lessonIds: ['LES-091', 'LES-092'] },
  { id: 'path-distributed-storage', title: 'Distributed Storage Engineering', lessonIds: ['LES-090', 'LES-063'] },
  { id: 'path-distributed-fault-tolerance', title: 'Fault Tolerance and Resilience', lessonIds: ['LES-095', 'LES-087'] },
  { id: 'path-distributed-transactions', title: 'Distributed Transactions', lessonIds: ['LES-094', 'LES-086'] },
  { id: 'path-distributed-multiregion', title: 'Multi-Region Architecture', lessonIds: ['LES-104', 'LES-089'] },
  { id: 'path-distributed-advanced', title: 'Advanced Distributed Systems', lessonIds: ['LES-091', 'LES-094'] },
  { id: 'path-distributed-interview', title: 'Distributed Systems Interview Preparation', lessonIds: ['LES-089', 'LES-092', 'LES-093'] },
] as const;

export const DISTRIBUTED_INTERVIEW_PROMPTS = [
  'Why does a timeout mean unknown rather than failed?',
  'Compare Lamport clocks and vector clocks.',
  'Explain CAP without saying pick two.',
  'Trace a Raft election after a leader crash.',
  'Why do fencing tokens matter after a lock lease expires?',
  'When is a saga safer than two-phase commit?',
] as const;

export const DISTRIBUTED_REFERENCES = [
  'Published lessons LES-087 through LES-095 remain the canonical distributed-systems reading.',
  'Lamport 1978 is the public paper for logical clocks and happens-before.',
  'The Raft paper describes terms, elections, and log matching. The laboratory is a bounded teaching model of those messages.',
  'CAP and PACELC are taught as partition behavior and healthy-state trade-offs, not as a two-of-three widget.',
  'Named systems are discussed only from public architecture information. Private internals are not invented.',
] as const;
