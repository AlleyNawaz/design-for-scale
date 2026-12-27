import type { QBankQuestion } from '@/domain/qbank-schema';
import { TESTING_DS_QUESTIONS } from '../testing-engineering-items.ts';
import { BACKEND_DS_QUESTIONS } from '../backend-engineering-items.ts';
import { EMB_DS_QUESTIONS } from '../embedded-engineering-items.ts';
import { GAME_DS_QUESTIONS } from '../game-engineering-items.ts';
import { ROBOTICS_DS_QUESTIONS } from '../robotics-engineering-items.ts';

function dsQuestion(input: {
  id: string;
  slug: string;
  title: string;
  prompt: string;
  difficulty: QBankQuestion['difficulty'];
  questionType: QBankQuestion['questionType'];
  topic: string;
  subtopic: string;
  lessons: string[];
  direct: string;
  simple: string;
  technical: string;
  example: string;
  interview: string;
}): QBankQuestion {
  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    prompt: input.prompt,
    subject: 'distributed-systems',
    topic: input.topic,
    subtopic: input.subtopic,
    difficulty: input.difficulty,
    questionType: input.questionType,
    requiredKnowledge: ['Distributed systems vocabulary', 'Partial failure'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: input.direct,
      simpleExplanation: input.simple,
      technicalExplanation: input.technical,
      realWorldExample: input.example,
      commonMistakes: [
        'Treating a timeout as proof that a remote write failed.',
        'Using a teaching simulator result as a production measurement.',
      ],
      edgeCases: [
        'A retry, partition, or node restart can change the safe client action even when the happy path looked correct.',
      ],
      interviewReadyAnswer: `${input.direct} ${input.interview}`,
      followUps: [
        {
          question: input.interview,
          answer: input.direct,
        },
        {
          question: 'What should stay out of the answer?',
          answer: 'Do not invent private system internals, claim a browser cluster is a real multi-node deployment, or treat a timeout as a definite failure.',
        },
      ],
      relatedLessonIds: input.lessons,
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  };
}

const DISTRIBUTED_SYSTEMS_STEP51_QUESTIONS: QBankQuestion[] = [
  dsQuestion({"id":"ds-0017","slug":"partial-failure-is-not-a-local-crash","title":"Partial Failure Is Not a Local Crash","prompt":"Why can one service fail while the rest of a distributed application keeps running?","difficulty":"beginner","questionType":"conceptual","topic":"Fundamentals","subtopic":"Partial failure","lessons":["LES-087"],"direct":"A distributed system has independent failure domains. One process, disk, or link can fail while other nodes continue. A local crash usually stops the whole program. A remote failure leaves the caller running and unsure what the remote node did.","simple":"Think of two shops sharing a phone line. One shop can close while the other still sells. The caller does not see the closed shop unless a message fails or times out.","technical":"Partial failure means the observer cannot distinguish a crashed node, a slow node, a lost request, and a lost reply from a timeout alone. Designs therefore use bounded timeouts, retries, and idempotent handlers. Independent failure domains also matter: two replicas in one rack can fail together. LES-087 already names this uncertainty. The engineering response is to treat remote outcomes as unknown until a durable record or a later read confirms them.","example":"A checkout service times out while calling payments. The charge may have succeeded. The safe next step is to query by request id, not to charge again blindly.","interview":"What should a caller do after a payment timeout?"}),
  dsQuestion({"id":"ds-0018","slug":"timeout-means-unknown-outcome","title":"A Timeout Means the Outcome Is Unknown","prompt":"Why is a network timeout not proof that a remote write failed?","difficulty":"beginner","questionType":"scenario_based","topic":"Fundamentals","subtopic":"Timeouts","lessons":["LES-087"],"direct":"The request may have been lost, the remote node may still be working, or the reply may have been lost after the write committed. The caller saw only silence. Silence does not identify which history happened.","simple":"If a letter never comes back, you do not know whether the office received it. Sending a second letter can create a second action.","technical":"Timeouts bound waiting. They do not reveal remote state. Crash-stop, crash-recovery, omission, and delay can all produce the same local observation. A correct client stores a request id, retries with backoff, and asks the service to return the stored result for that id. Blind retry without idempotency creates duplicate orders, charges, or emails.","example":"An order API times out after 2 seconds. The database later shows the order. The client must reuse the same idempotency key.","interview":"Which three histories can produce the same timeout?"}),
  dsQuestion({"id":"ds-0019","slug":"client-server-versus-peer","title":"Client-Server Versus Peer-to-Peer Designs","prompt":"When is client-server a better fit than peer-to-peer for an application service?","difficulty":"beginner","questionType":"comparison","topic":"Fundamentals","subtopic":"Architecture models","lessons":["LES-087"],"direct":"Client-server fits when one service should own the data and the rules. Peer-to-peer fits when nodes both request and serve, and no single owner is required. Most business applications start with client-server because authority, auditing, and recovery are clearer.","simple":"A library desk is client-server: one desk owns the catalog. A study group sharing notes is closer to peer-to-peer.","technical":"Client-server concentrates coordination and creates a dependency on the server, which is then replicated or failed over. Peer-to-peer spreads load and complicates consistency, membership, and trust. Geographic distribution and horizontal scaling can be added to either model. The choice follows the ownership and failure model, not a fashion.","example":"A payment ledger uses client-server because one authority must accept or reject a charge. A local file-sharing tool may use peers.","interview":"What extra failure appears when every peer can write?"}),
  dsQuestion({"id":"ds-0020","slug":"crash-stop-versus-crash-recovery","title":"Crash-Stop Versus Crash-Recovery Nodes","prompt":"What is the practical difference between crash-stop and crash-recovery failure models?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Failure models","subtopic":"Crash models","lessons":["LES-087"],"direct":"Crash-stop assumes a failed node stays down and keeps no useful later role. Crash-recovery assumes the node can restart and reload durable state. Recovery is harder because the node must not forget committed work or repeat a side effect.","simple":"A stopped process that never returns is simpler to reason about. A restarted payment worker must remember which charges it already applied.","technical":"Algorithms that assume crash-stop can be unsafe on recovering nodes if they reuse old identities or ignore persisted votes and logs. Durable term, vote, and log state are part of crash-recovery consensus. Idempotency records also belong on durable storage. The failure model must be stated before the algorithm is chosen. A recovering node must not vote twice in one term after a restart, and it must not apply a payment twice because the first attempt already committed. Crash-stop proofs do not cover that second life.","example":"A Raft follower restarts. It must reload its term and log before it votes again.","interview":"Why can a restarted node create a duplicate side effect?"}),
  dsQuestion({"id":"ds-0021","slug":"byzantine-versus-crash-faults","title":"Byzantine Faults Versus Crash Faults","prompt":"How does a Byzantine fault differ from a crash fault in a distributed system?","difficulty":"advanced","questionType":"comparison","topic":"Failure models","subtopic":"Byzantine failure","lessons":["LES-092"],"direct":"A crash fault stops or pauses a node. A Byzantine fault lets a node send arbitrary, conflicting, or malicious messages. Crash-tolerant consensus uses majority quorums. Byzantine-tolerant consensus needs a larger quorum and stronger identity checks.","simple":"A crashed clerk stops answering. A Byzantine clerk can tell two customers two different balances.","technical":"PBFT and related protocols assume a bounded number of faulty nodes and authenticated messages. Ordinary database Raft assumes crash faults inside a trusted cluster. Blockchain consensus addresses open membership and adversarial participants, which is a different threat model. Do not treat Proof of Work as a replacement for Raft in a private metadata store. Crash-fault protocols can treat silence as a missing vote. A Byzantine node can vote for two values, rewrite a log entry, or send one history to one peer and another history to a second peer. That is why PBFT needs more than a simple majority and authenticated messages. A trusted database cluster can stay on crash-fault Raft. An open membership network cannot. Mixing those threat models produces either an unsafe shortcut or an unnecessarily expensive protocol.","example":"A private etcd-style cluster usually plans for crashes and partitions. A public ledger plans for dishonest participants.","interview":"When is crash-fault consensus the wrong model?"}),
  dsQuestion({"id":"ds-0022","slug":"message-loss-duplication-reorder","title":"Loss, Duplication, and Reordering","prompt":"Why must an application protocol tolerate lost, duplicated, and reordered messages?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Failure models","subtopic":"Message faults","lessons":["LES-087","LES-070"],"direct":"Networks and retries create all three faults. A lost message looks like a timeout. A retry or a broker redelivery creates a duplicate. Concurrent paths can deliver a later update before an earlier one. The application must detect or tolerate each case.","simple":"A chat message can arrive twice after reconnect, or a delete can arrive before the create.","technical":"At-least-once delivery plus idempotency handles loss and duplication. Ordering needs a sequence, a partition key, or a causal check. Exactly-once delivery is not provided by an unreliable network alone. LES-120 covers broker guarantees. The application still owns the business effect. A correct handler therefore needs three separate tools: a retry rule for loss, a request id or sequence for duplicates, and an ordering rule for reordering. One tool does not cover the other faults. If the application ignores any of the three, a reconnect or a slow network can corrupt chat order, inventory, or a payment ledger.","example":"A consumer sees event 12 before event 11. It buffers or rejects until the missing sequence arrives.","interview":"Why does a retry increase the chance of duplicates?"}),
  dsQuestion({"id":"ds-0023","slug":"lamport-clock-rules","title":"Lamport Clock Update Rules","prompt":"How do Lamport clocks update on a local event and on message receive?","difficulty":"beginner","questionType":"definition","topic":"Clocks","subtopic":"Lamport clocks","lessons":["LES-091"],"direct":"On a local event, a node increments its Lamport clock by one. On receive, it sets the clock to one more than the maximum of its current clock and the timestamp carried by the message. If event A happens before event B, then L(A) is less than L(B). The reverse is not guaranteed.","simple":"Each node keeps a counter. A received message can jump the counter forward so later events stay after the sender.","technical":"Lamport clocks give a partial causal order a total numeric order, but two concurrent events can still receive ordered numbers. They do not detect concurrency. Use them when a compact causal timestamp is enough and conflict detection is handled elsewhere. LES-091 is the canonical reading.","example":"Node A starts at 0, does a local event, and sends 1. Node B starts at 0 and receives the message, so B becomes 2.","interview":"What can Lamport clocks not detect?"}),
  dsQuestion({"id":"ds-0024","slug":"vector-clocks-detect-concurrency","title":"Vector Clocks Detect Concurrent Events","prompt":"How does a vector clock show that two events are concurrent?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Clocks","subtopic":"Vector clocks","lessons":["LES-091"],"direct":"Each node keeps a counter per known node. An event happens before another when every component is less than or equal and at least one is smaller. If neither vector dominates the other, the events are concurrent and may conflict.","simple":"If A only knows its own edits and B only knows its own edits, neither vector is ahead. The edits happened independently.","technical":"Vector receive merges by component-wise maximum and then increments the local counter. Vector size grows with writer count, so systems prune or use version vectors carefully. Concurrent cart edits need a merge, not a silent last-write-wins by wall clock. The comparison is component-wise. If every counter in A is less than or equal to the matching counter in B, and at least one is smaller, then A happened before B. If A is ahead in one slot and B is ahead in another slot, neither event knew about the other. That is the signal to merge concurrent cart or document edits instead of discarding one of them.","example":"A=[1,0] and B=[0,1] are concurrent. After B receives A, B becomes [1,2], which is after A.","interview":"Why can wall-clock last-write-wins drop a concurrent edit?"}),
  dsQuestion({"id":"ds-0025","slug":"clock-skew-and-ntp-limits","title":"Clock Skew and NTP Limits","prompt":"Why can NTP-synchronized clocks still disagree about event order?","difficulty":"intermediate","questionType":"scenario_based","topic":"Clocks","subtopic":"Physical clocks","lessons":["LES-091"],"direct":"NTP reduces skew. It does not give every machine the same instant, and it can step time. Drift continues between syncs. A fast clock can assign a later timestamp to an earlier event. Ordering by raw wall time can drop a newer write.","simple":"Two laptops both say 12:00. One is actually 40 milliseconds ahead. A later edit on the slow laptop can look older.","technical":"Use monotonic clocks for elapsed timers. Use logical clocks, hybrid logical clocks, or a leader sequence for causal order. Physical time remains useful for human display and for expiry when the design states a skew bound. NTP usually bounds skew, but the bound is not zero and a correction can jump the clock forward or backward. A timeout should use a monotonic clock that does not jump. A causal write order should use a logical clock, a hybrid logical clock, or a leader sequence. Wall time remains useful for people and for expiry only when the design states the skew it can tolerate.","example":"A lease based only on unsynchronized wall clocks can expire on one node while another still believes it is valid.","interview":"Which clock should a timeout use?"}),
  dsQuestion({"id":"ds-0026","slug":"happens-before-not-wall-time","title":"Happens-Before Is Not Wall Time","prompt":"What does the happens-before relation mean, and why do timestamps alone not prove causality?","difficulty":"advanced","questionType":"technical_explanation","topic":"Clocks","subtopic":"Causality","lessons":["LES-091"],"direct":"Happens-before links events on one node in order and links a send to its receive. If neither event happens before the other, they are concurrent. A larger wall timestamp does not prove causality because clocks can be skewed.","simple":"A reply happens after the message it answers. Two independent likes on different phones are concurrent even if one phone clock is ahead.","technical":"Lamport clocks preserve happens-before in one direction only. Vector clocks can report concurrency. Hybrid logical clocks keep a physical component close to wall time while preserving the logical order. Engineers should name which clock the design trusts. Happens-before is a partial order. Events on one process are ordered by program order. A send happens before the matching receive. Transitivity then links a chain of messages. Two events are concurrent when neither path exists. A wall timestamp can reverse that relation when one clock is fast. Lamport clocks give every event a number, but a smaller number does not prove causality. Vector clocks keep enough history to say concurrent when neither vector dominates.","example":"A social reply must not appear before the post. A like count can merge later.","interview":"Give one pair of concurrent events from a two-node trace."}),
  dsQuestion({"id":"ds-0027","slug":"exactly-once-delivery-myth","title":"Why Exactly-Once Delivery Is Difficult","prompt":"Why do engineers say exactly-once delivery is difficult on an unreliable network?","difficulty":"intermediate","questionType":"conceptual","topic":"Messaging","subtopic":"Delivery guarantees","lessons":["LES-120"],"direct":"A sender cannot know whether a lost acknowledgement means the work failed or the reply failed. Retrying can duplicate. Not retrying can lose work. The practical goal is effectively-once processing: at-least-once delivery plus an idempotent handler.","simple":"The post can lose the receipt. Sending the form again is safe only if the office recognizes the same form id.","technical":"Brokers can offer stronger guarantees inside their own log and consumer protocol. An external payment API still needs an idempotency key. Acknowledge only after the business effect and the dedupe record are durable. The uncertainty sits between the side effect and the acknowledgement. If the handler charges a card and then crashes before the ack, the broker will redeliver. If the client retries after a timeout, the service may see the same request again. Exactly-once delivery would require the network, the broker, and every external system to agree that a message arrived once. That guarantee is not available across an arbitrary payment API. Effectively-once processing stores the request id with the result and returns that result on every later copy.","example":"A webhook is delivered twice. The ledger stores the event id and ignores the second copy.","interview":"What must be durable before a consumer acknowledges?"}),
  dsQuestion({"id":"ds-0028","slug":"idempotent-payment-handler","title":"Idempotent Payment Handlers","prompt":"How does an idempotency key make a payment retry safe?","difficulty":"intermediate","questionType":"scenario_based","topic":"Messaging","subtopic":"Idempotency","lessons":["LES-086"],"direct":"The client sends the same key on every retry. The server stores the key with the result. A duplicate request returns the stored result and does not charge again. A different body with the same key is rejected.","simple":"The key is a receipt number. The cashier can show the same receipt twice without taking the money twice.","technical":"The key store must be durable and checked before the side effect. Timeouts require the client to retry with the same key. LES-086 covers API idempotency. Financial workflows also need reconciliation for unknown outcomes. The server must check the key before the charge, then store the key, the request body hash, and the result in durable storage. A retry with the same key and the same body returns the stored capture. A retry with the same key and a different amount is a client bug and must be rejected. The key also needs an expiry or retention rule so the store does not grow forever. Reconciliation still covers the window where the client timed out and has not yet retried.","example":"A mobile app retries capture with key pay-184. The second call returns the first capture id.","interview":"What should happen if the same key arrives with a different amount?"}),
  dsQuestion({"id":"ds-0029","slug":"sync-versus-async-replication","title":"Synchronous Versus Asynchronous Replication","prompt":"What does a client gain and lose with synchronous replication compared with asynchronous replication?","difficulty":"intermediate","questionType":"comparison","topic":"Replication","subtopic":"Replication modes","lessons":["LES-088"],"direct":"Synchronous replication waits for replicas before acknowledging, which reduces data loss after a leader crash and adds latency. Asynchronous replication acknowledges earlier and can lose unreplicated writes if the leader dies before copy.","simple":"Waiting for a second clerk to copy the ledger slows the customer and protects the record. Answering immediately is faster and can lose the last page.","technical":"Semi-synchronous designs wait for at least one replica and still have edge cases. Read replicas can serve stale data under either mode if the read does not wait for catch-up. Replication is not a backup. The failure case is the important comparison. After a synchronous quorum write, a leader crash should not lose an acknowledged value if a majority still holds it. After an asynchronous write, the leader may have acknowledged a value that no surviving replica received. Failover can then drop that write. Synchronous mode also fails or waits when too few replicas are reachable. Asynchronous mode stays available and accepts a stale-read window until followers catch up.","example":"A profile update can use async replicas. A ledger commit often waits for a durable quorum.","interview":"Why can a failover after async replication drop an acknowledged write?"}),
  dsQuestion({"id":"ds-0030","slug":"quorum-overlap-math","title":"Quorum Overlap on a Fixed Replica Set","prompt":"For N=5, W=3, and R=3, why can a read see a successful write if no replica is lost?","difficulty":"intermediate","questionType":"mathematical","topic":"Replication","subtopic":"Quorums","lessons":["LES-088"],"direct":"R + W = 6, which is greater than N = 5. Any read set of 3 and write set of 3 share at least one replica. That overlapping replica can return the latest successful write, assuming a fixed replica set and a version rule that prefers the newer value.","simple":"If three lockers must hold a copy of a key, and a reader checks three lockers, at least one checked locker was in the write set.","technical":"This overlap argument is an educational reading of strict quorums. Sloppy quorums can acknowledge writes on substitute nodes, so overlap is weaker during failure. W less than or equal to N/2 also risks two disjoint write quorums. The overlap proof assumes a fixed set of five replicas and a version rule that returns the newest value seen in the read quorum. If a write uses W=2, two writes can succeed on disjoint pairs and a later read can miss one of them. Sloppy quorums can also place a write on substitute nodes outside the home replica set, so R+W>N no longer proves a strict overlap.","example":"A five-replica store with W=3 and R=3 tolerates two replica failures for both reads and writes.","interview":"What changes if W=2 on five replicas?"}),
  dsQuestion({"id":"ds-0031","slug":"replication-lag-read-your-writes","title":"Replication Lag and Read-Your-Writes","prompt":"How can a user fail to see their own profile update after a successful write?","difficulty":"beginner","questionType":"scenario_based","topic":"Replication","subtopic":"Replication lag","lessons":["LES-088"],"direct":"The write commits on the leader. The next read goes to a follower that has not applied the update yet. The user sees the old name. Read-your-writes requires a leader read, a caught-up replica, or a session token.","simple":"You hand a form to the main desk. The copy desk still has yesterday page. If you ask the copy desk immediately, you see the old form.","technical":"Asynchronous lag is normal. The product must decide whether a stale read is acceptable. Session guarantees are weaker than linearizability and often enough for profile pages.","example":"After saving a display name, the site reads from the primary for that user session.","interview":"Name one read that may safely use a lagging replica."}),
  dsQuestion({"id":"ds-0032","slug":"leaderless-conflict-repair","title":"Leaderless Conflicts and Repair","prompt":"How do leaderless replicas detect and repair conflicting writes?","difficulty":"advanced","questionType":"technical_explanation","topic":"Replication","subtopic":"Conflict repair","lessons":["LES-088"],"direct":"Clients write to several replicas. Concurrent writes can leave divergent values. Version vectors or causal metadata detect concurrency. Read repair returns the newest or merged value and writes it back. Anti-entropy compares replicas, often with Merkle trees, and copies missing updates.","simple":"Two cashiers accept different edits while the shops cannot talk. Later they compare notebooks and merge.","technical":"Last-write-wins by wall clock is simple and can drop a concurrent edit. Hinted handoff stores a write for a down replica. Convergence depends on the conflict rule and on repair completing after the partition heals. Detection comes first. A version vector or similar causal metadata shows whether one write descends from the other or whether the writes are concurrent. Repair comes second. Read repair fixes the replicas contacted by a read. Anti-entropy walks replica state in the background, often by comparing Merkle trees so only differing ranges are copied. Hinted handoff keeps a write for a replica that is temporarily down and delivers it later. Without an explicit conflict rule, convergence can still hide a lost update.","example":"A shopping cart merges two device edits instead of keeping only the later clock time.","interview":"Why is a sloppy quorum not the same as a strict quorum?"}),
  dsQuestion({"id":"ds-0033","slug":"linearizability-versus-eventual","title":"Linearizability Versus Eventual Consistency","prompt":"What client observation distinguishes linearizability from eventual consistency?","difficulty":"intermediate","questionType":"comparison","topic":"Consistency","subtopic":"Consistency models","lessons":["LES-089"],"direct":"Linearizability makes operations appear in one real-time order, so a completed write is visible to later reads. Eventual consistency allows stale reads and promises convergence only after updates stop and replicas repair.","simple":"A linearizable counter never goes backward after a confirmed increment. An eventual counter can briefly show an old value on another replica.","technical":"Sequential consistency keeps one order that need not match real time. Causal consistency keeps cause and effect. Session guarantees such as read-your-writes sit between these models. The models are not interchangeable. The useful test is client observation after a completed write. Under linearizability, any later read must return that write or a newer one, as if the operations happened in one real-time order. Under eventual consistency, a later read may still return an older value until replicas converge. Sequential consistency can keep one order that does not match real time. Causal consistency can hide unrelated concurrent writes while still requiring a reply to follow its post. These models answer different questions and must not be swapped by name.","example":"A bank balance read after a confirmed deposit should not show the old balance. A view count can converge later.","interview":"Why is eventual consistency dangerous for inventory?"}),
  dsQuestion({"id":"ds-0034","slug":"causal-consistency-social-feed","title":"Causal Consistency for Replies","prompt":"Why can a social feed use causal consistency instead of linearizability?","difficulty":"intermediate","questionType":"scenario_based","topic":"Consistency","subtopic":"Causal consistency","lessons":["LES-089"],"direct":"A reply must not appear before the post it answers. Concurrent posts by different authors can appear in either order. Causal consistency preserves happens-before without forcing one global real-time order for unrelated posts.","simple":"Readers should see the question before the answer. They do not need every unrelated post in one worldwide order.","technical":"Causal consistency needs dependency metadata. It is stronger than eventual consistency and usually cheaper than linearizability across regions. A feed that shows a reply alone is causally wrong even if it later converges. Causal consistency tracks dependencies, not a single global clock. If post P happens before reply R, every reader who sees R must also be able to see P. Two posts by different authors with no dependency may appear in either order. That is usually enough for a feed and cheaper than linearizability across regions. The implementation needs parent ids or causal metadata, and a client that waits or fetches a missing parent. Eventual consistency alone can show the reply first and only later fill in the post.","example":"A comment arrives before the parent post on a lagging replica. The client waits or fetches the parent first.","interview":"Give one feed observation that causal consistency still allows."}),
  dsQuestion({"id":"ds-0035","slug":"session-guarantees","title":"Session Guarantees Are Not Full Linearizability","prompt":"What do read-your-writes and monotonic reads promise to one client?","difficulty":"beginner","questionType":"definition","topic":"Consistency","subtopic":"Session guarantees","lessons":["LES-089"],"direct":"Read-your-writes means a client sees its own completed writes. Monotonic reads means a client does not see time go backward across its own reads. These are session promises. Other clients may still observe different orders.","simple":"After you rename a folder, you should not see the old name. A friend may still see the old name for a short time.","technical":"Session guarantees can be implemented with sticky leaders, version tokens, or client clocks. They do not by themselves give linearizability to every observer. Monotonic writes and consistent prefix complete the common session set.","example":"A user edits a bio and refreshes. The session token forces a read at least as new as the write.","interview":"Can another user still see a stale bio under read-your-writes?"}),
  dsQuestion({"id":"ds-0036","slug":"cap-is-not-pick-two","title":"CAP Is Not a Pick-Two Menu","prompt":"Why is the slogan pick any two of consistency, availability, and partition tolerance misleading?","difficulty":"intermediate","questionType":"conceptual","topic":"CAP","subtopic":"CAP theorem","lessons":["LES-089"],"direct":"A networked system cannot ignore partitions. During a partition, it cannot keep both linearizable consistency and full availability. When there is no partition, CAP does not force that choice. Healthy systems still trade latency against consistency.","simple":"If two offices lose the phone line, they must either stop changing the shared ledger or accept local changes that may conflict. When the line works, they choose how long to wait.","technical":"Consistency in CAP means linearizable or atomic behavior. Availability means every request to a live node gets a response. Partition tolerance is required once machines communicate over a network. PACELC names the healthy-state trade-off. The misleading slogan treats the three letters as an everyday product menu. Partition tolerance is not optional once the system uses a network that can drop or delay messages. During a partition, a design that insists on linearizable behavior must refuse or wait on at least one side, and a design that answers every live node may diverge. When the network is healthy, the same system can still be consistent and available. The remaining everyday choice is how long a read or write waits.","example":"A five-node store partitions into 3 and 2. The majority can continue linearizable writes. The minority must refuse.","interview":"What does CAP say when the network is healthy?"}),
  dsQuestion({"id":"ds-0037","slug":"pacelc-healthy-latency","title":"PACELC on a Healthy Cluster","prompt":"What trade-off does PACELC add for a cluster that is not partitioned?","difficulty":"advanced","questionType":"technical_explanation","topic":"CAP","subtopic":"PACELC","lessons":["LES-089"],"direct":"PACELC says that if there is a partition, trade availability against consistency, else trade latency against consistency. A healthy system can answer from a local replica quickly and risk staleness, or wait for a quorum or leader and return a fresher value.","simple":"Calling headquarters for every coffee purchase is consistent and slow. Answering from the local till is fast and can be stale.","technical":"PC/EC and PA/EL are common sketches, not product certifications. The useful habit is to state partition behavior and healthy latency behavior separately. Do not use CAP language for an ordinary slow quorum read. PACELC separates two questions that CAP leaves together. If a partition exists, the system trades availability against consistency. Else, on a healthy network, the system trades latency against consistency. A local replica read is fast and may be stale. A quorum or leader read waits and returns a fresher value. Labels such as PC/EC or PA/EL are sketches for that pair of choices. They are not certifications of a named product, and they do not replace a written statement of what a client may observe.","example":"A catalog read can use a nearby replica. A balance read may wait for the leader.","interview":"Give one healthy read that prefers latency and one that prefers consistency."}),
  dsQuestion({"id":"ds-0038","slug":"raft-election-majority","title":"Raft Elections Need a Majority","prompt":"Why must a Raft candidate receive votes from a majority before it becomes leader?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Consensus","subtopic":"Raft election","lessons":["LES-092"],"direct":"Any two majorities overlap in at least one node. That overlap prevents two leaders in the same term if each node votes once per term. A minority cannot elect a leader, so a partitioned old leader cannot commit new writes.","simple":"If three of five members must sign, two separate groups of three cannot exist. One signer would have to sign twice.","technical":"Voters also refuse a candidate whose log is behind. Randomized timeouts reduce split votes. Odd cluster sizes are preferred because four voters need three votes and tolerate the same one failure as three voters. A node grants at most one vote in a term, and it grants that vote only if the candidate log is at least as up to date as its own. Because any two majorities share a node, two candidates cannot both collect a majority in the same term. A five-node cluster needs three votes and can lose two nodes. A four-node cluster also needs three votes, so it tolerates the same one failure and is a weaker use of the extra machine. Split votes remain possible, which is why election timeouts are randomized.","example":"In a 5-node cluster split 2 and 3, only the side with 3 can elect a leader.","interview":"How many failures can a 5-node Raft cluster tolerate?"}),
  dsQuestion({"id":"ds-0039","slug":"raft-log-matching","title":"Raft Log Matching and Commit","prompt":"Why does a Raft follower reject an AppendEntries message with a mismatched previous log entry?","difficulty":"advanced","questionType":"technical_explanation","topic":"Consensus","subtopic":"Log matching","lessons":["LES-092"],"direct":"The previous index and term check keeps logs identical up to that point. If the check fails, the follower rejects. The leader decrements nextIndex and retries. A leader commits an entry only after a majority stores it, and only for entries from its current term.","simple":"A clerk refuses a new page if the previous page number does not match the notebook.","technical":"This rule repairs divergent uncommitted suffixes after a leadership change. Committed entries are not overwritten. The teaching simulator models these messages. A production system also persists the log and handles snapshots. Log matching is an inductive check. If the previous entry matches, the follower and leader agree on the prefix. The leader can then append the new suffix. If the previous entry is missing or has the wrong term, the follower rejects. The leader lowers nextIndex and retries until it finds the last matching point, then sends the missing entries. After a leadership change, uncommitted suffixes may disagree. Committed entries must not be overwritten. A new leader also refuses to commit an older-term entry merely because replicas stored it, which protects the commit rule after a crash.","example":"A new leader sends prevLogIndex 4 term 2. A follower whose index 4 has term 1 rejects and later receives the missing suffix.","interview":"Why can a leader not commit an entry from an older term by replica count alone?"}),
  dsQuestion({"id":"ds-0040","slug":"basic-paxos-prepare-accept","title":"Basic Paxos Prepare and Accept","prompt":"What do prepare and accept do in single-decree Basic Paxos?","difficulty":"advanced","questionType":"technical_explanation","topic":"Consensus","subtopic":"Paxos","lessons":["LES-092"],"direct":"Prepare asks acceptors to promise not to accept older proposal numbers and to report any value they already accepted. If a majority promises, the proposer must use the highest accepted value it learned, or its own value if none exists. Accept asks acceptors to record that proposal number and value. A majority of accepts chooses the value.","simple":"A later chair must respect a decision already written on a majority of ballots.","technical":"Proposers, acceptors, and learners are roles. Competing proposers can delay progress. Safety comes from proposal numbers and majority overlap. This is one value, not a full Multi-Paxos log. Database consensus and blockchain consensus solve different problems. Single-decree Basic Paxos chooses one value. Phase one is prepare and promise. An acceptor promises to ignore lower proposal numbers and returns the highest proposal it already accepted. If the proposer gathers a majority of promises, phase two is accept and accepted. The proposer must send the highest accepted value it learned. Only if no acceptor reported a value may it send its own. A majority of accepts chooses that value. Competing proposers can livelock unless one proposer is given priority. This laboratory is not Multi-Paxos and not Byzantine Paxos.","example":"Proposal 2 learns that proposal 1 already accepted pay-10, so proposal 2 must propose pay-10 again.","interview":"Why must a later proposer adopt an already accepted value?"}),
  dsQuestion({"id":"ds-0041","slug":"split-brain-and-fencing","title":"Split Brain Needs Fencing","prompt":"Why can two nodes both believe they are leader, and what stops the old leader from writing?","difficulty":"advanced","questionType":"scenario_based","topic":"Consensus","subtopic":"Split brain","lessons":["LES-092","LES-093"],"direct":"A pause or partition can leave an old leader running after a new leader is elected. Majority commit stops the old leader from committing new consensus writes. Storage or clients must also reject the old leader with a term or fencing token, because the old process may still send writes.","simple":"An old manager keeps signing forms after a new manager is elected. The archive must refuse the old signature.","technical":"Quorum overlap elects at most one leader per term under the vote rules. Fencing protects external resources that are not part of the consensus log. A timeout alone does not prove the old leader is dead. Split brain is a belief problem plus a write problem. After a pause or partition, the old leader may still think it owns the term while a majority has elected a new leader. Consensus commit rules stop the old leader from committing a new log entry, because it cannot reach a majority. External storage is a separate resource. The old process can still send a write unless the store checks a term, epoch, or fencing token and rejects the stale owner. A missed heartbeat is not proof that the old leader has stopped.","example":"After failover, the database rejects writes whose term is lower than the current leader term.","interview":"What resource still needs a fencing check after election?"}),
  dsQuestion({"id":"ds-0042","slug":"timeout-is-not-crash-proof","title":"A Timeout Does Not Prove a Crash","prompt":"Why can a failure detector be wrong when a heartbeat is missed?","difficulty":"intermediate","questionType":"conceptual","topic":"Coordination","subtopic":"Failure detection","lessons":["LES-093"],"direct":"The remote node may be slow, paused, or partitioned, or the heartbeat may be delayed. The detector only suspects failure. Acting as if the node is dead can create two owners. Leases, quorums, and fencing reduce the harm of a wrong suspicion.","simple":"A colleague who does not answer the phone may be in a meeting, not gone.","technical":"Aggressive timeouts fail over quickly and increase false alarms. Conservative timeouts reduce false alarms and delay recovery. Suspicion-based detectors mark a node suspect before declaring it dead. Gossip spreads that suspicion. Failure detection is a suspicion, not a proof. The heartbeat may be late, the node may be paused in garbage collection, or a partition may hide a healthy peer. If the cluster immediately assigns the same job to a second worker, two owners can run. A safer sequence is suspect, wait for a lease to expire, issue a new lease, and fence the old token at the resource. Short timeouts recover faster and raise false alarms. Longer timeouts reduce false alarms and delay recovery. Gossip can spread suspicion, but it still does not prove death.","example":"A worker misses three heartbeats during a long garbage collection. A second worker must not take its job without a new lease and token.","interview":"What should happen after a suspicion, before ownership moves?"}),
  dsQuestion({"id":"ds-0043","slug":"fencing-token-storage-check","title":"Storage Must Check Fencing Tokens","prompt":"How does a fencing token stop a stale lock holder from writing?","difficulty":"intermediate","questionType":"scenario_based","topic":"Coordination","subtopic":"Fencing tokens","lessons":["LES-093"],"direct":"Each lock grant returns a higher token. The holder includes the token on every write. Storage remembers the highest token it has accepted and rejects a lower token. A paused holder that wakes after expiry cannot overwrite the new holder.","simple":"The new key is numbered 8. The archive refuses key 7 even if the old clerk still has it.","technical":"A TTL lock without a storage check is unsafe for correctness. Efficiency locks, such as skipping duplicate work, can be weaker. A unique constraint can replace a lock entirely. LES-093 is the canonical reading. The fencing check belongs at the resource, not only at the lock service. The lock service can grant token 2 after token 1 expires, but the paused holder of token 1 can still send a write. Storage remembers the highest token it has accepted and rejects a lower token. If the write path skips that check, expiry alone does not protect a bank transfer or a file overwrite. A unique constraint or a conditional write can replace the lock when the resource can enforce the invariant itself.","example":"Client A token 1 pauses. Client B receives token 2 and writes. Client A later writes with token 1 and is rejected.","interview":"Where must the fencing check run?"}),
  dsQuestion({"id":"ds-0044","slug":"gossip-membership","title":"Gossip Spreads Membership Gradually","prompt":"What does a gossip protocol give a cluster, and what does it not guarantee immediately?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Coordination","subtopic":"Gossip","lessons":["LES-093"],"direct":"Gossip lets nodes exchange membership and state with a few peers. Information spreads over several rounds without one coordinator. It is eventually consistent. A node may briefly disagree about who is alive.","simple":"Each person tells two others. The news spreads, but not everyone hears it in the same second.","technical":"Gossip is useful for membership and failure suspicion at large scale. It is a poor fit for a single linearizable lock. Anti-entropy and versioning help replicas converge. Membership changes still need a safety rule before a node is treated as gone. Gossip trades immediacy for scale. Each node periodically shares membership with a few peers, and the news spreads over several rounds. That is enough for a large cluster to learn about joins, leaves, and suspicions without one coordinator. It is not enough for a linearizable lock, because two nodes can briefly disagree about who owns a resource. A correctness decision still needs a quorum, a lease, or a fencing token after membership appears stable. Versioning and anti-entropy help gossiped state converge after the disagreement.","example":"A new cache node joins. Gossip spreads its address. Clients may briefly miss the new node.","interview":"Why is gossip not enough for a correctness lock?"}),
  dsQuestion({"id":"ds-0045","slug":"consistent-hashing-rebalance","title":"Consistent Hashing Reduces Key Movement","prompt":"Why does consistent hashing move fewer keys than modulo hashing when a node is added?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Partitioning","subtopic":"Consistent hashing","lessons":["LES-090"],"direct":"Modulo hashing uses hash(key) mod N. Changing N changes most assignments. Consistent hashing places nodes and keys on a ring. A key belongs to the next node. Adding a node moves only the keys in that node range.","simple":"If lockers are numbered around a circle, a new locker takes only the keys between its neighbors. Renumbering every locker by a new count moves almost everything.","technical":"Virtual nodes place one physical node at several ring points and improve balance. Hot keys can still overload one owner. LES-090 is the canonical reading. The teaching ring uses a stable hash and labeled educational placement. The ring rule is local. A key walks clockwise to the next node or virtual node. When a new node joins, only the keys in the ranges that now end at that node change owner. Nodes that are not neighbors of the new node keep their keys. Modulo hashing recomputes hash modulo the new node count, so most keys move. Virtual nodes give one machine several ring positions, which reduces the chance that one machine owns a huge arc. A hot key can still overload its owner even when the ring is balanced.","example":"Adding a fourth cache node remaps about one quarter of keys on a balanced ring, not almost all keys.","interview":"What do virtual nodes improve?"}),
  dsQuestion({"id":"ds-0046","slug":"hot-partition-keys","title":"Hot Partitions From Skewed Keys","prompt":"How can a well-hashed cluster still have one overloaded partition?","difficulty":"intermediate","questionType":"scenario_based","topic":"Partitioning","subtopic":"Hot partitions","lessons":["LES-090"],"direct":"A celebrity key, a monotonic timestamp key, or a tenant with huge traffic can concentrate load on one owner. Hashing spreads distinct keys. It does not split one hot key. The design needs salting, caching, or a dedicated isolation path.","simple":"One famous product page can receive most clicks even if product ids are hashed evenly.","technical":"Range partitions can also create a hot newest range. Cross-partition queries add tail latency. Rebalancing moves data and does not by itself fix a single hot key. Hashing balances distinct keys. It does not split one key. A viral post id, a single tenant, or a timestamp used as a shard key can send most writes to one partition. Adding machines does not help that one key until the design salts the key, caches the hot read, or isolates the key on a dedicated path. Range partitions have a related failure: new monotonic ids all land on the newest range. Rebalancing repairs uneven ownership after membership changes. It does not cure a single overloaded key.","example":"A counter for one viral post saturates one shard. The team caches the count and isolates that key.","interview":"Why does adding nodes not always fix a hot key?"}),
  dsQuestion({"id":"ds-0047","slug":"twopc-blocking","title":"Two-Phase Commit Can Block","prompt":"Why can participants block after they vote yes in two-phase commit?","difficulty":"advanced","questionType":"technical_explanation","topic":"Transactions","subtopic":"Two-phase commit","lessons":["LES-094"],"direct":"After a yes vote, a participant has prepared and holds locks. If the coordinator crashes before commit or abort, the participant does not know the decision. It stays in doubt until the coordinator recovers or a recovery protocol decides. Rollback is not automatic.","simple":"A clerk who has already reserved the item cannot sell it to someone else, and cannot release it, until the manager returns.","technical":"Prepare and commit are separate durable steps. Three-phase commit tries to reduce blocking and needs stronger timing assumptions. Long business workflows often use sagas instead of holding locks across services. The blocking window starts when a participant votes yes. It writes a prepared record, holds locks, and waits for the coordinator decision. If the coordinator crashes, the participant cannot safely commit, because another participant may have voted no. It cannot safely abort, because the coordinator may already have decided commit and told someone else. The participant stays in doubt until recovery learns the decision. Three-phase commit tries to shrink that window and needs stronger timing assumptions. A long order workflow often prefers a saga so locks are not held across services.","example":"Payment and inventory both vote yes. The coordinator dies. Both stay prepared.","interview":"What state is a prepared participant in after coordinator loss?"}),
  dsQuestion({"id":"ds-0048","slug":"saga-compensation","title":"Sagas Compensate Partial Success","prompt":"How does a saga handle a payment success followed by an inventory failure?","difficulty":"intermediate","questionType":"scenario_based","topic":"Transactions","subtopic":"Sagas","lessons":["LES-094"],"direct":"The saga records that payment committed. It then runs a compensating refund or release rather than pretending the payment never happened. Compensations must be idempotent because they can be retried. Orchestration uses one coordinator. Choreography uses events.","simple":"If the ticket is paid and the seat is gone, the shop refunds. It does not claim the charge never occurred.","technical":"Sagas trade atomic isolation for availability and shorter locks. Readers may see intermediate states. An outbox publishes the next event with the local commit. Partial success is a normal outcome. A saga records local commits and then compensates in reverse when a later step fails. If payment succeeded and inventory failed, the compensation refunds or voids the payment and marks the order failed. The compensation must be idempotent, because a timeout can cause the refund to run twice. Orchestration keeps the step list in one coordinator. Choreography lets each service react to events. Readers can observe intermediate states, so the product must say whether a reserved seat or a pending charge is visible. Partial success is expected, not an impossible branch.","example":"Order created, stock reserved, payment fails. The saga releases stock and marks the order failed.","interview":"Why must a compensation be safe to retry?"}),
  dsQuestion({"id":"ds-0049","slug":"transactional-outbox","title":"Transactional Outbox Avoids Dual Writes","prompt":"Why is writing a database row and then publishing an event unsafe?","difficulty":"intermediate","questionType":"technical_explanation","topic":"Transactions","subtopic":"Outbox","lessons":["LES-094"],"direct":"The process can crash after the database commit and before the publish. The row exists and consumers never hear about it. An outbox writes the event in the same local transaction as the row. A publisher later sends unpublished outbox rows. Consumers dedupe with an inbox.","simple":"Write the letter and the mailing log in one notebook entry. A courier can retry the letter from the log.","technical":"The outbox gives at-least-once publish. Idempotent consumers make the business effect once. Change data capture can read the outbox or the table log. Dual write without an outbox loses or duplicates events. The dual-write bug is a crash between two independent commits. The database row can exist while the broker never received the event, or the event can be published and the database commit can fail. An outbox writes the business row and the event row in one local transaction. A publisher reads unpublished outbox rows and retries until the broker acknowledges. That publish is at least once. The consumer inbox stores processed event ids and skips a duplicate. Change data capture can ship the outbox without a second application write.","example":"An order commit inserts an outbox row. The publisher retries until the broker acks.","interview":"What does the consumer inbox store?"}),
  dsQuestion({"id":"ds-0050","slug":"retry-storm-and-jitter","title":"Jitter Stops Aligned Retries","prompt":"Why do immediate retries from many clients create a retry storm?","difficulty":"beginner","questionType":"scenario_based","topic":"Fault tolerance","subtopic":"Retries","lessons":["LES-087","LES-095"],"direct":"When a dependency slows, every client times out together and retries together. The retry wave adds load to an already slow service. Exponential backoff helps. Full jitter spreads the retries so they do not align.","simple":"If everyone redials at the same second, the switchboard fails again.","technical":"Bound the retry count, set a timeout, and use jitter. A circuit breaker stops calls when failures continue. Idempotency remains required because retries still duplicate requests. Aligned retries create a second spike after the first timeout. Full jitter picks a random delay inside the backoff window so clients do not wake together. The retry count must stay bounded, and each attempt still needs the same idempotency key. A circuit breaker then stops the calls when failures continue, so the slow dependency can recover.","example":"Twenty clients retry a payment API at once. With jitter, the retries spread across the backoff window.","interview":"What does a circuit breaker add after retries fail?"}),
  dsQuestion({"id":"ds-0051","slug":"circuit-breaker-and-bulkhead","title":"Circuit Breakers and Bulkheads","prompt":"How do a circuit breaker and a bulkhead limit cascading failure?","difficulty":"intermediate","questionType":"comparison","topic":"Fault tolerance","subtopic":"Isolation","lessons":["LES-095"],"direct":"A circuit breaker stops calling a failing dependency after a failure threshold, then probes later. A bulkhead isolates resource pools so one dependency cannot consume every thread or connection. Together they keep one slow service from exhausting the caller.","simple":"A breaker is a closed door after repeated failures. A bulkhead is a separate waiting room for each dependency.","technical":"Breakers need sensible thresholds and timeouts. Bulkheads need capacity planning. Load shedding rejects excess work. Step 39 covers incident response. These controls are the distributed mechanism. The two controls fail in different ways, so both are useful. A breaker that never opens keeps sending work to a dead dependency. A breaker with a tiny threshold opens on ordinary noise. A bulkhead with no capacity plan can still starve a critical call if the reserved pool is too small. Load shedding rejects excess work before queues grow without bound. These mechanisms contain a cascade. They do not replace incident response, and they do not make a non-idempotent retry safe.","example":"Checkout keeps a small pool for recommendations. When recommendations stall, checkout still has threads for payment.","interview":"What happens if every dependency shares one thread pool?"}),
  dsQuestion({"id":"ds-0052","slug":"mtls-and-replay","title":"Mutual TLS Does Not Stop Replay Alone","prompt":"Why must an internal payment call check a request id even when mutual TLS is enabled?","difficulty":"advanced","questionType":"scenario_based","topic":"Security","subtopic":"Replay protection","lessons":["LES-086"],"direct":"Mutual TLS authenticates the caller and protects the channel. A captured valid request can still be sent again if the receiver does not remember it. Replay protection stores a nonce or idempotency key and returns the first result.","simple":"A sealed envelope proves who sent it. A photocopy of a valid transfer form can still be submitted twice.","technical":"Authorization is a separate check. Service discovery must not point callers at a fake node. Secrets and certificates need rotation. Simulators in this course do not scan networks. Mutual TLS proves which service opened the connection and protects the bytes in transit. It does not prove that this exact request has never been accepted before. An attacker or a broken retry can replay a captured valid transfer. The receiver must store a request id or nonce and return the first result on a repeat. Authorization is still required, because an authenticated caller may lack permission for that account. Service discovery must also authenticate membership, or a client can be pointed at a fake node. Certificates and secrets need rotation. Encryption alone does not make a payment idempotent.","example":"A transfer with id tr-9 succeeds. A replay of tr-9 returns the original result and does not move money again.","interview":"What does mTLS prove that a request id does not?"}),
  dsQuestion({"id":"ds-0053","slug":"fanout-tail-latency","title":"Fan-Out Raises Tail Latency","prompt":"Why does a page that waits for four downstream calls inherit a high tail latency?","difficulty":"intermediate","questionType":"performance_optimization","topic":"Performance","subtopic":"Fan-out","lessons":["LES-096"],"direct":"The page finishes only when the slowest required call finishes. Each extra call adds another chance to hit a slow replica, a queue, or a timeout. Success probability also falls if every call must succeed.","simple":"A group leaves only when the slowest person arrives. Adding people makes a late arrival more likely.","technical":"Measure percentiles, not only averages. Reduce required fan-out, cache, or degrade a noncritical branch. Quorum reads wait for the slowest replica in the quorum. Laboratory numbers in this course are educational assumptions. Fan-out changes both latency and reliability. If a page waits for four required calls, the page latency follows the slowest of those calls, not the average. Each extra call also adds another chance to hit a timeout or a failed replica. If each call succeeds independently with probability p, the chance that all n calls succeed is about p to the power n. Quorum reads have the same shape: the client waits for the slowest replica in the quorum. The numbers in the laboratory are educational assumptions, not measured production latency.","example":"Catalog, price, inventory, and recommendations are all required. Recommendations take 48 ms while the others take about 12 ms. The page waits about 48 ms plus its own work.","interview":"Why is average latency a weak user budget?"}),
  dsQuestion({"id":"ds-0054","slug":"multiregion-rpo","title":"Asynchronous Regions Create an RPO","prompt":"Why can asynchronous multi-region replication lose recent writes after a region fails?","difficulty":"advanced","questionType":"scenario_based","topic":"Multi-region","subtopic":"RPO","lessons":["LES-104"],"direct":"The primary region acknowledges a write before the other region applies it. If the primary region disappears, unreplicated writes are gone. That loss window is the recovery point objective. Synchronous cross-region commit reduces loss and adds latency.","simple":"The second office copies the ledger every few seconds. A fire can destroy the last uncopied pages.","technical":"Active-passive failover also has a recovery time objective. Active-active regions need conflict rules. Provider features differ. A teaching design must not invent a product guarantee. The RPO is the unreplicated window. Region A can acknowledge an order and still lose it if A disappears before B applies the copy. Failover then starts from the last write B received. The RTO is how long that failover takes. Synchronous cross-region commit shrinks the RPO and adds the round-trip delay to every write. Active-active regions can accept writes in both places and then need a conflict rule for the same key. Data sovereignty may forbid copying some records at all. A teaching design must separate this theory from a named provider feature.","example":"Orders written in region A are copied asynchronously to region B. Failover to B can miss the last orders.","interview":"What does synchronous cross-region commit cost?"}),
  dsQuestion({"id":"ds-0055","slug":"crdt-merge-properties","title":"CRDT Merge Must Converge","prompt":"Which merge properties let a CRDT converge after delayed synchronization?","difficulty":"advanced","questionType":"technical_explanation","topic":"Advanced","subtopic":"CRDTs","lessons":["LES-094"],"direct":"Merge must be commutative, associative, and idempotent. Order of merge, grouping of merge, and repeated merge of the same state must not change the result. A G-Counter keeps a count per replica and merges by maximum. An OR-Set keeps unique add tags so a concurrent add can survive a remove.","simple":"Two notebooks can be combined in either order and still show the same merged totals.","technical":"CRDTs fit mergeable collaborative state. They do not enforce every invariant, such as a hard inventory cap, without extra coordination. A single owner is often simpler. Convergence depends on the merge law. Commutative merge means A merged with B equals B merged with A. Associative merge means grouping does not matter. Idempotent merge means merging the same state twice does not change the result. A G-Counter stores one count per replica and merges by taking the maximum in each slot, then sums the slots. A PN-Counter keeps separate increment and decrement counters. An OR-Set stores unique add tags, so a concurrent add survives a remove that only observed the older tags. These laws do not enforce a hard inventory cap. A bank transfer still needs an owner or a transaction.","example":"Replica A increments twice. Replica B increments once. Merge yields 3 regardless of order.","interview":"When is a CRDT the wrong tool for a bank transfer?"}),
  dsQuestion({"id":"ds-0056","slug":"state-machine-replication","title":"State Machine Replication Uses One Log Order","prompt":"How does state machine replication keep replicas in the same state?","difficulty":"expert","questionType":"technical_explanation","topic":"Advanced","subtopic":"State machines","lessons":["LES-092"],"direct":"Each replica applies the same deterministic commands in the same committed order. Consensus or a leader log provides that order. If every replica starts from the same state and applies the same commands, they reach the same state. Nondeterministic handlers break that promise.","simple":"If every clerk follows the same numbered instructions in the same order, the notebooks match.","technical":"The log may be compacted with snapshots. Clients still need idempotency because a timeout can hide a committed command. Consensus-backed services use this pattern for metadata. It is heavier than a cache and appropriate when replicas must not diverge. State machine replication needs four conditions. The starting state is the same. The committed log order is the same. Each command is deterministic, so the same input produces the same next state. Replicas apply commands in log order and do not skip a committed index. If a handler reads a local clock or a random value, replicas can diverge even with the same log. Snapshots compact the log, but a recovering replica must install a snapshot and then apply later entries. Clients still retry with an idempotency key, because a timeout can hide a command that already committed. This pattern fits authoritative metadata. It is heavier than a cache or a CRDT counter.","example":"A metadata store commits set x=1 at index 8. Every replica applies that command before later commands.","interview":"What client behavior is still required after a timeout?"}),
];

export const DISTRIBUTED_SYSTEMS_QUESTIONS: QBankQuestion[] = [
  {
    id: 'ds-0001',
    slug: 'cap-theorem-and-pacelc-reality',
    title: 'CAP Theorem and PACELC in Real Systems',
    prompt: 'Explain the CAP theorem accurately, why "pick any 2 of 3" is misleading, and what PACELC adds.',
    subject: 'distributed-systems',
    topic: 'Quorums and CAP',
    subtopic: 'CAP and PACELC',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    requiredKnowledge: ['Replication', 'Network partitions'],
    companies: ['google', 'amazon', 'meta', 'netflix', 'uber', 'databricks'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'In any real distributed system, network partitions (P) will eventually happen. Therefore CAP is not a permanent "pick 2 of 3" menu; it says *when* a partition occurs, you must choose between Consistency (CP, reject/wait rather than return stale data) and Availability (AP, keep answering even if nodes disagree). PACELC adds that *else* (when healthy with no partition), systems still trade Latency (L) against Consistency (C).',
      simpleExplanation: 'Suppose two bank branches lose their phone line between each other. A customer asks to withdraw money at Branch A. Branch A must choose: refuse the withdrawal until the phone line returns so accounts always match (CP), or hand out cash anyway and reconcile later hoping there is no overdraft (AP). Even when the phone works, calling the other branch before answering makes the line slower (PACELC).',
      technicalExplanation: 'Here Consistency specifically means linearizability (every read sees the most recent completed write as if one single copy existed), and Availability means every non-failing node answers every request without indefinitely blocking. Systems like etcd, ZooKeeper, and Spanner favor CP during partitions because split-brain metadata or duplicate financial writes corrupt invariants. Shopping carts, DNS, and some Dynamo-style caches favor AP and reconcile conflicts afterward via vector clocks, last-write-wins, or CRDTs.',
      realWorldExample: 'Multi-region payments keep primary ledgers CP (never accepting conflicting writes during an inter-region cut), while user preference flags and product recommendations stay AP so browsing continues cleanly.',
      comparison: {
        labelA: 'CP (Consistency on Partition)',
        labelB: 'AP (Availability on Partition)',
        rows: [
          { dimension: 'During partition', optionA: 'Minority side rejects writes', optionB: 'Both sides keep serving' },
          { dimension: 'Data staleness risk', optionA: 'None (linearizable)', optionB: 'Temporary divergence possible' },
          { dimension: 'Typical systems', optionA: 'etcd, ZooKeeper, Spanner', optionB: 'Cassandra (low quorum), DNS' },
        ],
      },
      commonMistakes: [
        'Describing a system as "CA" across a network (claiming you can opt out of partitions forever).',
        'Confusing CAP linearizability with ACID consistency constraints.',
      ],
      edgeCases: [
        'Individual operations inside the *same* database can be tuned differently: Cassandra lets you run strong quorum reads (`LOCAL_QUORUM`) on orders and fast `ONE` reads on analytics counters.',
      ],
      interviewReadyAnswer: 'Network partitions are unavoidable, so CAP means choosing between Consistency (rejecting requests to avoid stale/conflicting data) and Availability (serving requests despite possible staleness) *during* a partition. PACELC adds that even with no partition, you still trade Latency against synchronous Consistency.',
      followUps: [
        {
          question: 'How does PACELC classify DynamoDB vs Google Spanner?',
          answer: 'Default DynamoDB eventual reads lean PA/EL (available under partition, low latency normally). Google Spanner is PC/EC (consistent under partition, pays TrueTime commit latency normally to stay consistent).',
        },
        {
          question: 'What happens to a minority Raft partition during a network split?',
          answer: 'Because it lacks a majority of nodes, it cannot elect a leader or commit new writes (choosing Consistency over Availability) and rejects client writes cleanly until healed.',
        },
      ],
      relatedLessonIds: ['replication-quorums-cap'],
      relatedQuestionIds: ['ds-0002', 'ds-0003'],
      references: [],
    },
  },
  {
    id: 'ds-0002',
    slug: 'consistent-hashing-and-virtual-nodes',
    title: 'Consistent Hashing Ring and Virtual Nodes',
    prompt: 'Why does naive `hash(key) % N` cause massive cache misses when adding or removing a server, and how does consistent hashing with virtual nodes fix it?',
    subject: 'distributed-systems',
    topic: 'Consistent Hashing',
    subtopic: 'Virtual Nodes',
    difficulty: 'intermediate',
    questionType: 'algorithm',
    language: 'typescript',
    requiredKnowledge: ['Hashing', 'Distributed caches'],
    companies: ['amazon', 'google', 'uber', 'cloudflare', 'datadog', 'netflix'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'With `hash(key) % N`, changing N from 3 to 4 changes the modulo result for roughly 75 percent of all keys, wiping out caches at once. Consistent hashing maps both servers and keys onto a circular hash ring so adding or removing a node moves only about `K/N` keys. Virtual nodes place many ring positions per physical server to keep load balanced evenly.',
      simpleExplanation: 'Imagine seating guests around a round table and giving each host responsibility for the slice right behind them. If one host leaves, only that host slice moves to the next neighbor; everyone else keeps sitting right where they are.',
      technicalExplanation: 'Both servers and keys hash onto `[0, 2^32 - 1]`. Each key routes clockwise to the next server point found via binary search in O(log(nodes * vnodes)). Placing only one point per server creates uneven random gaps where one server can end up owning 3x more traffic than another. Assigning 50 to 200 virtual nodes per physical machine smooths variance sharply and lets larger machines hold proportionally more vnodes.',
      realWorldExample: 'Amazon Dynamo, Apache Cassandra, Discord, and Envoy ring-hash balancers use consistent hashing rings so scaling clusters up or losing a node disturbs only a tiny fraction of cached or sharded keys.',
      codeExample: {
        language: 'typescript',
        title: 'Minimal hash-ring lookup using binary search',
        code: `function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

class HashRing {
  private points: Array<{ pos: number; node: string }> = [];

  addNode(node: string, vnodes = 50): void {
    for (let i = 0; i < vnodes; i++) {
      this.points.push({ pos: hash32(node + '#' + i), node });
    }
    this.points.sort((a, b) => a.pos - b.pos);
  }

  getNode(key: string): string {
    const h = hash32(key);
    let lo = 0;
    let hi = this.points.length - 1;
    let idx = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (this.points[mid].pos >= h) {
        idx = mid;
        hi = mid - 1;
      } else {
        lo = mid + 1;
      }
    }
    return this.points[idx].node;
  }
}

const ring = new HashRing();
ring.addNode('cache-a');
ring.addNode('cache-b');
ring.addNode('cache-c');
console.log(ring.getNode('user:100'), ring.getNode('user:200'));`,
        expectedOutput: 'Returns deterministic shard assignment (e.g., cache-b cache-a) in O(log vnodes).',
        explanation: 'Binary search finds the first ring point clockwise from `hash(key)`, wrapping to index 0 when `h` exceeds the highest point.',
        complexity: 'Lookup: O(log(N * vnodes)). Add/remove node: O(vnodes * log(N * vnodes)).',
        edgeCases: ['Consistent hashing spreads keys evenly, NOT hot-key traffic. A single viral celebrity key still hits one shard unless replicated locally.'],
      },
      commonMistakes: [
        'Using only 1 point per server, leading to wildly skewed 3x load imbalances.',
        'Claiming consistent hashing fixes a single viral hot key (it only balances key counts across shards).',
      ],
      edgeCases: [
        'Heterogeneous fleets assign more virtual nodes to 64 GB cache servers than 16 GB servers so load stays proportional to capacity.',
      ],
      interviewReadyAnswer: 'Naive modulo remaps almost every key whenever cluster size changes. Consistent hashing places servers and keys on a hash ring so only about `K/N` keys move on resize. Adding 50 to 200 virtual nodes per server removes skewed hotspots and supports weighted hardware sizes.',
      followUps: [
        {
          question: 'How do you handle a single viral key hitting 50 percent of requests on one consistent-hash shard?',
          answer: 'Add a short-TTL in-process L1 cache on API pods, serve via Edge CDN, or fan the hot key out across multiple synthetic keys (`key#0..N`) read randomly.',
        },
        {
          question: 'What is Rendezvous (Highest Random Weight) hashing?',
          answer: 'For each node, compute `hash(key, node)` and pick the node with the highest score. It achieves minimal remapping like consistent hashing without maintaining a sorted virtual-node ring, ideal when N is small (dozens of nodes).',
        },
      ],
      relatedLessonIds: ['load-balancing-scaling'],
      relatedQuestionIds: ['wb-0002'],
      references: [],
    },
  },
  {
    id: 'ds-0003',
    slug: 'distributed-lock-fencing-tokens',
    title: 'Distributed Locks, GC Pauses, and Fencing Tokens',
    prompt: 'How can a TTL-based distributed lock still allow two workers to corrupt the same record at once, and how do fencing tokens eliminate the bug?',
    subject: 'distributed-systems',
    topic: 'Raft and Paxos',
    subtopic: 'Fencing Tokens',
    difficulty: 'advanced',
    questionType: 'troubleshooting',
    requiredKnowledge: ['Distributed locks', 'GC pauses', 'Clock skew'],
    companies: ['google', 'amazon', 'stripe', 'databricks', 'snowflake'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 98,
    diagramMermaid: `sequenceDiagram
  participant W1 as Worker 1 (GC Stall)
  participant L as Lock Service (Raft)
  participant W2 as Worker 2
  participant DB as Storage (last_token=0)
  W1->>L: Acquire lock -> token 12 (TTL 10s)
  Note over W1: Pauses 15s (GC / network delay)
  Note over L: Lease 12 expires
  W2->>L: Acquire lock -> token 13
  W2->>DB: Write balance=$500 (token 13)
  DB-->>W2: OK (last_token=13)
  W1->>DB: Stale write balance=$300 (token 12)
  DB-->>W1: REJECTED (12 < 13)`,
    diagramCaption: 'Storage rejects the delayed write from Worker 1 because token 12 is smaller than committed token 13.',
    answer: {
      directAnswer: 'Even with a valid lock TTL, a worker can freeze mid-request (GC pause, kernel stall, or network delay) until its lock expires. A second worker then acquires the lock and starts writing. When the first worker wakes up, it writes blindly and corrupts data. Monotonically increasing fencing tokens validated atomically by the storage layer stop stale writes.',
      simpleExplanation: 'Imagine a parking pass that expires after 10 minutes. Driver A enters the lot, gets stuck in a long elevator, and the gate hands out pass #13 to Driver B after time runs out. When Driver A walks up later trying to open the vault with old pass #12, the vault door checks its screen ("highest pass seen is #13") and locks out old pass #12.',
      technicalExplanation: 'Distributed lock services backed by Raft or Paxos (etcd leases, ZooKeeper sequential znodes) return a strictly increasing integer token every time a lock is granted. Clients pass that token with every write. Storage executes `UPDATE ... SET value = $v, last_token = $t WHERE id = $id AND last_token < $t` (or rejects `< last_token`). Because the check happens atomically at the authoritative storage engine, delayed network packets or paused processes cannot violate mutual exclusion regardless of wall-clock drift.',
      realWorldExample: 'Cluster primary-election controllers, payment settlement workers, and distributed cron runners combine etcd/ZooKeeper leases with storage-checked fencing tokens (or database version columns) to prevent split-brain double writes.',
      commonMistakes: [
        'Assuming increasing lock TTL from 10 seconds to 60 seconds guarantees safety (stalls and partitions can still exceed 60 seconds).',
        'Checking the lock token inside application code before sending the write rather than atomically inside storage.',
      ],
      edgeCases: [
        'If the target system cannot check fencing tokens (for instance, calling an external email API), pair workers with idempotent downstream keys and reconcile state.',
      ],
      interviewReadyAnswer: 'A worker holding a TTL lock can pause past expiry while a second worker gets the lock, causing concurrent writes when the first resumes. To make safety guaranteed instead of timing-dependent, the lock service issues monotonically increasing fencing tokens and the storage engine atomically rejects any write carrying a token lower than the highest seen.',
      followUps: [
        {
          question: 'Why does NTP clock synchronization not solve distributed lock expiry safely?',
          answer: 'NTP adjusts clocks lazily with drift bounds of milliseconds to seconds and can even jump backward. Distributed safety protocols rely on logical monotonic counters (terms/tokens), never wall-clock timestamps.',
        },
        {
          question: 'What is the practical difference between an efficiency lock and a correctness lock?',
          answer: 'An efficiency lock just avoids duplicate harmless work (like running a cache warmer twice); a fast Redis TTL lock is fine there. A correctness lock protects money or durable data and requires storage-enforced fencing or ACID transactions.',
        },
      ],
      relatedLessonIds: ['consensus-raft-split-brain'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0004',
    slug: 'transactional-outbox-dual-write-problem',
    title: 'Solving Dual Writes with the Transactional Outbox Pattern',
    prompt: 'Why is updating PostgreSQL and publishing a Kafka event directly inside the same API handler unsafe, and how does the Transactional Outbox pattern fix it?',
    subject: 'distributed-systems',
    topic: 'Distributed Transactions',
    subtopic: 'Outbox Pattern',
    difficulty: 'expert',
    questionType: 'architecture',
    requiredKnowledge: ['ACID transactions', 'Message queues', 'At-least-once delivery'],
    companies: ['stripe', 'uber', 'amazon', 'paypal', 'airbnb', 'linkedin'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 98,
    answer: {
      directAnswer: 'Writing to a database and a message broker are two separate network calls that cannot share one atomic commit (the dual-write problem). If one succeeds and the other fails or crashes, state silently diverges. The Transactional Outbox pattern writes the domain row *and* an `outbox_events` row inside one local SQL transaction, then a separate relay publishes those rows to Kafka reliably.',
      simpleExplanation: 'Instead of updating your order ledger AND mailing a postcard at the same time (risking one happening without the other), drop the postcard right inside the same sealed folder as the ledger update. Later, a reliable mail clerk picks up every postcard from the folder and drops it in the mailbox until confirmed.',
      technicalExplanation: 'If you write Postgres then Kafka, a crash or broker timeout after `COMMIT` drops the event permanently (orders never ship). Reversing the order (Kafka then Postgres) emits phantom events when the DB rolls back. With Outbox, one ACID transaction guarantees both the order and the event exist together. A relay (either a polling worker using `SELECT ... FOR UPDATE SKIP LOCKED` or Debezium CDC tailing the Postgres WAL) publishes events with at-least-once guarantees, marking them published afterward. Downstream consumers must stay idempotent using event IDs because crashes between publish and mark-sent can emit duplicates.',
      realWorldExample: 'Checkout commits `orders` + `outbox_events(type="order.created")` atomically. Fulfillment, email, and analytics consumers process the Kafka event idempotently without losing paid orders during brief Kafka outages.',
      codeExample: {
        language: 'sql',
        title: 'Atomic order + outbox insert and safe worker claim',
        code: `BEGIN;
INSERT INTO orders (id, user_id, total_cents)
VALUES ('ord_99', 42, 4900);

INSERT INTO outbox_events (id, topic, payload_json, published_at)
VALUES ('evt_501', 'orders', '{"orderId":"ord_99","totalCents":4900}', NULL);
COMMIT;

-- Separate relay worker polls safely across replicas:
SELECT id, topic, payload_json
FROM outbox_events
WHERE published_at IS NULL
ORDER BY id
LIMIT 50
FOR UPDATE SKIP LOCKED;`,
        expectedOutput: 'Both rows commit together atomically; multiple relay pods claim disjoint batches with zero duplicate locks.',
        explanation: '`FOR UPDATE SKIP LOCKED` lets several relay workers drain unpublished events concurrently without blocking each other.',
        complexity: 'One extra indexed row write inside the existing DB transaction.',
        edgeCases: ['Schedule periodic cleanup/partitioning of old published rows so the outbox table does not bloat indefinitely.'],
      },
      commonMistakes: [
        'Forgetting to make downstream Kafka consumers idempotent (Outbox provides at-least-once delivery, NOT magic exactly-once across networks).',
        'Polling the outbox table without a partial index `WHERE published_at IS NULL`, causing slow full scans as history grows.',
      ],
      edgeCases: [
        'For strict per-order event ordering, ensure the relay publishes events grouped by aggregate ID (`order_id`) to the same Kafka partition key and never runs out-of-order parallel retries for the same aggregate.',
      ],
      interviewReadyAnswer: 'Directly writing to Postgres and Kafka creates a dual-write bug where crashes leave one updated without the other. Transactional Outbox inserts both the domain record and an event row in one ACID database transaction. A polling worker or CDC tool (Debezium) then publishes to Kafka with at-least-once delivery, paired with idempotent consumers.',
      followUps: [
        {
          question: 'Compare polling the outbox table vs Debezium Change Data Capture (CDC).',
          answer: 'Polling is simple to build and run with zero extra infrastructure (great up to thousands of events/sec). Debezium reads the Postgres WAL directly for lower latency and lower polling load, at the cost of operating Kafka Connect.',
        },
        {
          question: 'Why does the industry prefer Outbox + Saga over Two-Phase Commit (2PC) across microservices?',
          answer: '2PC holds distributed locks synchronously across services and blocks indefinitely if the coordinator crashes mid-protocol. Outbox keeps local DB commits fast and isolates broker outages cleanly.',
        },
      ],
      relatedLessonIds: ['acid-mvcc-isolation'],
      relatedQuestionIds: ['api-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0005',
    slug: 'partial-failures-and-ambiguous-timeouts',
    title: 'Partial Failures and Ambiguous Timeouts',
    prompt: 'Why is a timeout in a distributed system fundamentally different from a local function error?',
    subject: 'distributed-systems',
    topic: 'Distributed Foundations',
    subtopic: 'Partial Failures',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['HTTP requests', 'Networks'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'When a local function throws an exception, you know immediately whether it ran. When a remote call times out over a network, the outcome is ambiguous: the request might have dropped on the way in, failed mid-execution, or succeeded completely while only the reply vanished.',
      simpleExplanation: 'It is like mailing a check and hearing nothing back for a week. You do not know whether the mail truck lost the check or the bank cashed it and lost your receipt.',
      technicalExplanation: 'Single-machine programs fail cleanly together. Distributed systems experience partial failures where some links or processes fail while others keep working. Because packets traverse queues, routers, and switches with unbounded delays, a client timeout only proves it stopped waiting. Blindly retrying a non-idempotent charge or create operation can execute the same side effect twice. Safe callers pair bounded timeouts with idempotency keys and status reconciliation.',
      realWorldExample: 'A checkout client sends `POST /charge` and hits a 5-second timeout while the payment processor actually charged the card and sent the HTTP 200 back over a dropped link. Retrying with the same idempotency key returns the stored receipt instead of double-charging.',
      commonMistakes: [
        'Assuming a timeout guarantees the remote server never received or processed the request.',
        'Retrying mutating POST endpoints automatically without an idempotency key.',
      ],
      edgeCases: [
        'Even GET requests can become expensive under unbounded timeouts and stacked retry loops.',
      ],
      interviewReadyAnswer: 'A network timeout means the client gave up waiting, NOT that the remote operation failed. The server may have already committed the change and lost the reply. Always treat timeouts as unknown outcomes and pair retries with idempotency keys.',
      followUps: [
        {
          question: 'How should a client recover safely after an ambiguous payment timeout?',
          answer: 'Retry using the exact same idempotency key so the server replays the recorded result, or query the payment status endpoint before issuing a fresh request.',
        },
        {
          question: 'What is a gray failure?',
          answer: 'A partial degradation where a node still passes basic health checks yet drops packets, stalls disk I/O, or serves severely slow responses to callers.',
        },
      ],
      relatedLessonIds: ['LES-087'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0006',
    slug: 'lamport-timestamps-vs-vector-clocks',
    title: 'Lamport Timestamps vs Vector Clocks',
    prompt: 'Why cannot Lamport timestamps detect concurrent events, and how do Vector Clocks solve that limitation?',
    subject: 'distributed-systems',
    topic: 'Time and Ordering',
    subtopic: 'Logical Clocks',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['Message passing', 'Causal ordering'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Lamport timestamps give every event a single integer counter where causal order implies `L(a) < L(b)`, NOT the reverse. Two independent events can have different Lamport numbers while being concurrent. Vector Clocks store one counter per node, letting you test whether A happened before B, B before A, or whether both happened concurrently.',
      simpleExplanation: 'Lamport clocks act like one shared ticket roll that gives everyone a rising number, even if two people never spoke. Vector clocks act like a checklist tracking how many updates you have actually heard from each person in the group.',
      technicalExplanation: 'With Lamport clocks, a node increments its scalar on local events and sets `local = max(local, incoming) + 1` on receive. That yields a partial order only in one direction: `a -> b => L(a) < L(b)`. Vector clocks maintain a map `V[node]`. Event A strictly precedes B iff every entry in `V(A)` is less than or equal to `V(B)` and at least one is strictly smaller. If neither vector dominates, the events are concurrent and represent a genuine conflict needing resolution.',
      realWorldExample: 'Shopping cart replicas and collaborative document stores use vector clocks or version vectors to detect when two offline edits diverged concurrently instead of silently overwriting one edit.',
      comparison: {
        labelA: 'Lamport Clock',
        labelB: 'Vector Clock',
        rows: [
          { dimension: 'Metadata size', optionA: 'O(1) single integer', optionB: 'O(N) counters (one per node)' },
          { dimension: 'Detects causality', optionA: 'Only one-way (a->b => L(a)<L(b))', optionB: 'Exact bidirectional (a->b <=> V(a)<V(b))' },
          { dimension: 'Detects concurrency', optionA: 'No', optionB: 'Yes' },
        ],
      },
      commonMistakes: [
        'Claiming `L(a) < L(b)` proves event `a` caused event `b`.',
        'Forgetting that vector clocks grow linearly with the number of active writer IDs if left unpruned.',
      ],
      edgeCases: [
        'Databases like CockroachDB use Hybrid Logical Clocks (HLC) to bound metadata to O(1) while preserving causal happened-before tracking.',
      ],
      interviewReadyAnswer: 'Lamport clocks use a single integer and cannot distinguish causal order from concurrency in reverse. Vector clocks keep one counter per node so you can detect concurrent writes precisely, trading O(N) metadata size for exact conflict detection.',
      followUps: [
        {
          question: 'Why not just compare server wall-clock UTC timestamps instead?',
          answer: 'NTP-synced physical clocks suffer skew and drift and can jump backward, causing causally later writes to receive smaller timestamps.',
        },
        {
          question: 'What happens after a vector clock flags two edits as concurrent?',
          answer: 'The system still needs a merge policy: application merge (union of cart items), CRDT rules, user prompt, or Last-Write-Wins if data loss is tolerable.',
        },
      ],
      relatedLessonIds: ['LES-091'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0007',
    slug: 'quorum-intersection-and-sloppy-quorums',
    title: 'Quorum Intersection Math and Failure Limits',
    prompt: 'Given N=5 replicas, explain why W=3, R=3 guarantees overlap while W=2, R=2 does not, and what happens if 3 nodes fail.',
    subject: 'distributed-systems',
    topic: 'Replication and Quorums',
    subtopic: 'Quorum Math',
    difficulty: 'intermediate',
    questionType: 'mathematical',
    requiredKnowledge: ['Replication', 'Majority math'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'By the pigeonhole principle, any write quorum W and read quorum R overlap in at least one node when `R + W > N`. For N=5, `W=3, R=3` gives `3 + 3 = 6 > 5`, guaranteeing overlap. `W=2, R=2` gives `4 <= 5`, allowing reads to hit completely stale replicas. If 3 nodes fail, only 2 remain, so `W=3` and `R=3` both block cleanly.',
      simpleExplanation: 'If you have 5 notebooks and always write updates in 3 of them, checking any 3 notebooks must include at least 1 updated copy. Checking only 2 could miss all 3 updated ones.',
      technicalExplanation: 'Strict quorum intersection ensures every read set intersects the latest write set. It also prevents concurrent conflicting writes when `W > N/2` (no two disjoint write quorums exist). However, majority quorum does NOT stay available under arbitrary failures: losing `>= ceil(N/2)` nodes blocks progress until enough replicas recover. Sloppy quorums with hinted handoff keep accepting writes on temporary stand-ins at the cost of breaking strict intersection until repair completes.',
      realWorldExample: 'Multi-AZ Raft clusters commonly deploy 3 nodes (tolerates 1 failure) or 5 nodes (tolerates 2 failures). Deploying 4 nodes gives majority 3, which still tolerates only 1 failure while paying for an extra machine.',
      commonMistakes: [
        'Assuming `R + W > N` automatically guarantees linearizability without version checks or read repair.',
        'Claiming 4-node clusters tolerate more failures than 3-node clusters (both tolerate 1 failure).',
      ],
      edgeCases: [
        'Read-heavy tuning (`N=5, W=5, R=1`) makes reads fast and resilient to 4 crashes, while any single dead node blocks all writes.',
      ],
      interviewReadyAnswer: '`R + W > N` ensures read and write quorums overlap on at least one node. For N=5, W=3/R=3 tolerates 2 node failures and overlaps cleanly; losing 3 nodes blocks both reads and writes to prevent stale or split-brain state.',
      followUps: [
        {
          question: 'Why does Raft avoid even cluster sizes like 4?',
          answer: 'With N=4, majority is 3 (1 failure tolerated), identical to N=3, yet you pay extra replication overhead and increase split-vote probability.',
        },
        {
          question: 'How does read repair complement quorum reads?',
          answer: 'When a read quorum discovers one replica holds an older version than the winning replica, it writes the newer version back to the lagging replica.',
        },
      ],
      relatedLessonIds: ['LES-088'],
      relatedQuestionIds: ['ds-0001'],
      references: [],
    },
  },
  {
    id: 'ds-0008',
    slug: 'raft-safety-vs-byzantine-faults',
    title: 'Raft Safety Guarantees and Crash vs Byzantine Faults',
    prompt: 'What safety property does Raft preserve during a network partition, and why does standard Raft not tolerate Byzantine faults?',
    subject: 'distributed-systems',
    topic: 'Consensus Algorithms',
    subtopic: 'Raft Safety',
    difficulty: 'advanced',
    questionType: 'conceptual',
    requiredKnowledge: ['Leader election', 'Quorums'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Raft guarantees at most one leader can be elected in any given term, and committed log entries are never overwritten or lost (Election Safety and Log Matching). Standard Raft assumes crash-stop or crash-recovery faults only; a malicious or Byzantine node that lies, forges votes, or sends conflicting logs to peers breaks those assumptions.',
      simpleExplanation: 'Raft works like a trusted committee where members might lose their phone signal or fall asleep, yet nobody intentionally cheats or prints two different ballots.',
      technicalExplanation: 'Each Raft node votes for at most one candidate per term and requires a candidate log to be at least as up-to-date as its own. Because any two majorities overlap in at least one node, two candidates cannot win the same term. Only entries replicated to a majority in the leader current term are committed. Byzantine fault tolerance (like PBFT) adds cryptographic signatures and larger quorums (`3f + 1` nodes to tolerate `f` malicious nodes instead of `2f + 1` for crash faults).',
      realWorldExample: 'Data-center coordination services like etcd (Kubernetes) and CockroachDB use Raft internally because cluster nodes sit inside one trusted administrative domain.',
      commonMistakes: [
        'Claiming Raft or Paxos protects against hacked or actively lying nodes.',
        'Confusing passive primary-backup replication with consensus.',
      ],
      edgeCases: [
        'Hardware bit flips corrupting memory or disk can mimic Byzantine behavior, which production Raft engines mitigate via CRC checksums.',
      ],
      interviewReadyAnswer: 'Raft enforces Election Safety (at most one leader per term) via majority overlap and durable single votes per term. Because it assumes nodes may crash or delay messages but never lie, tolerating malicious Byzantine nodes requires protocols like PBFT with `3f + 1` nodes and signatures.',
      followUps: [
        {
          question: 'How many nodes are needed to tolerate 2 crash faults vs 2 Byzantine faults?',
          answer: 'Crash faults require `2f + 1 = 5` nodes. Byzantine faults require `3f + 1 = 7` nodes.',
        },
        {
          question: 'What is the difference between safety and liveness?',
          answer: 'Safety says nothing bad ever happens (no two conflicting leaders in one term). Liveness says something good eventually happens (a leader gets elected once partitions heal).',
        },
      ],
      relatedLessonIds: ['LES-092'],
      relatedQuestionIds: ['ds-0003'],
      references: [],
    },
  },
  {
    id: 'ds-0009',
    slug: 'two-phase-commit-blocking-vs-saga',
    title: 'Two-Phase Commit Blocking vs Saga Compensations',
    prompt: 'Why can Two-Phase Commit (2PC) block indefinitely, and what trade-off does choosing a Saga pattern introduce instead?',
    subject: 'distributed-systems',
    topic: 'Distributed Transactions',
    subtopic: '2PC vs Saga',
    difficulty: 'advanced',
    questionType: 'comparison',
    requiredKnowledge: ['ACID transactions', 'Microservices'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'In 2PC, if all participants vote YES during PREPARE and the coordinator crashes before broadcasting COMMIT or ABORT, participants stay stuck IN_DOUBT holding database locks indefinitely. Sagas avoid holding cross-service locks by running independent local transactions with reverse compensating steps, trading atomic isolation for availability and eventual workflow consistency.',
      simpleExplanation: '2PC is like holding five restaurant guests frozen at the table waiting for the host to approve splitting the check. If the host faints, nobody can leave. A Saga books each item separately and cancels earlier bookings if a later step sells out.',
      technicalExplanation: 'During PREPARE, each 2PC participant writes locks and promises it can commit. Once it votes YES, it cannot unilaterally abort without risking inconsistency if another peer already committed. Thus coordinator downtime freezes locks across services. Sagas emit commands/events step by step (choreography or orchestration). Failure at step 3 triggers idempotent compensating actions for steps 2 and 1. Intermediate states (like temporarily reserved inventory) are visible to other users until completion or rollback.',
      realWorldExample: 'E-commerce checkout reserves SKU stock, charges the payment provider, and books a courier via an orchestrated Saga because external PSPs and shipping APIs cannot participate in database 2PC locks.',
      comparison: {
        labelA: 'Two-Phase Commit (2PC)',
        labelB: 'Saga Pattern',
        rows: [
          { dimension: 'Cross-service locks', optionA: 'Held during PREPARE until final decision', optionB: 'None (local commits only)' },
          { dimension: 'Isolation', optionA: 'Strong atomic commit', optionB: 'Eventual; intermediate states visible' },
          { dimension: 'Failure mode', optionA: 'Blocks on coordinator crash', optionB: 'Needs idempotent compensations' },
        ],
      },
      commonMistakes: [
        'Assuming Sagas magically provide full ACID isolation across microservices.',
        'Forgetting to make compensating actions (like refunds) idempotent and retryable.',
      ],
      edgeCases: [
        'External side effects like sending a confirmation email cannot be undone cleanly, so place non-reversible steps after critical checks (pivot transactions).',
      ],
      interviewReadyAnswer: '2PC blocks participants in an IN_DOUBT state holding locks whenever the coordinator crashes after PREPARE. Sagas remove global locks by chaining local commits with compensating actions, accepting visible intermediate states and requiring idempotent retries.',
      followUps: [
        {
          question: 'What is a pivot transaction in a Saga?',
          answer: 'The point of no return (e.g., charging a card or booking a ticket) where steps before it are compensatable and steps after it must retry forward until success.',
        },
        {
          question: 'Why combine Sagas with the Transactional Outbox pattern?',
          answer: 'So updating the Saga state row and publishing the next step event commit atomically in one local database transaction with no lost messages.',
        },
      ],
      relatedLessonIds: ['LES-094'],
      relatedQuestionIds: ['ds-0004'],
      references: [],
    },
  },
  {
    id: 'ds-0010',
    slug: 'retry-storms-backoff-and-jitter',
    title: 'Preventing Retry Storms with Backoff and Jitter',
    prompt: 'How can client retries turn a brief 2-second blip into a prolonged outage, and how do exponential backoff, jitter, and retry budgets prevent it?',
    subject: 'distributed-systems',
    topic: 'Fault Tolerance',
    subtopic: 'Retry Amplification',
    difficulty: 'intermediate',
    questionType: 'troubleshooting',
    requiredKnowledge: ['Timeouts', 'Rate limiting'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'When every failing client immediately retries, traffic spikes multiply across layers (3 layers each doing 3 retries generates `4 * 4 * 4 = 64` downstream calls for 1 user click). Capping retries, backing off exponentially, adding random full jitter, and enforcing retry budgets stop synchronized waves from crushing a recovering dependency.',
      simpleExplanation: 'If a busy restaurant temporarily closes its phone line and 50 callers all press redial at the exact same second, the line crashes again every time it tries to reopen.',
      technicalExplanation: 'Retrying only helps transient partial failures when downstream has spare headroom. Unjittered exponential backoff (`1s, 2s, 4s`) still synchronizes waves of clients that failed together. Full jitter picks `random(0, min(cap, base * 2^attempt))`, flattening peak concurrency across time. Pair this with retrying primarily at one edge layer (avoiding nested loops) plus a server-side retry budget (e.g., allow retries <= 10% of active normal traffic) and circuit breakers.',
      realWorldExample: 'Large microservice meshes disable automatic SDK retries inside inner hops and reserve jittered retry budgets for the caller-facing edge gateway.',
      commonMistakes: [
        'Using exponential backoff without jitter, creating recurring synchronized traffic spikes.',
        'Retrying permanent HTTP 4xx errors (400, 401, 403, 404) that will fail identically every time.',
      ],
      edgeCases: [
        'Never retry endlessly; respect overall caller deadline headers so abandoned user requests stop wasting CPU.',
      ],
      interviewReadyAnswer: 'Stacked unjittered retries multiply load exponentially against an overloaded service. Prevent retry storms by retrying at a single layer, capping attempts, adding exponential backoff with full jitter, skipping permanent 4xx errors, and enforcing a global retry budget.',
      followUps: [
        {
          question: 'When should a circuit breaker open instead of retrying?',
          answer: 'When downstream error rates or timeouts breach a threshold over a rolling window, failing fast lets the struggling dependency drain and recover.',
        },
        {
          question: 'What is a deadline propagation header?',
          answer: 'Passing the remaining time budget (e.g., gRPC deadline) down every hop so inner services skip work the caller has already abandoned.',
        },
      ],
      relatedLessonIds: ['LES-087'],
      relatedQuestionIds: ['ds-0005'],
      references: [],
    },
  },
  {
    id: 'ds-0011',
    slug: 'at-most-once-at-least-once-effectively-once',
    title: 'Message Delivery Semantics vs Business Execution',
    prompt: 'Explain the difference between at-most-once, at-least-once, and effectively-once processing in distributed systems.',
    subject: 'distributed-systems',
    topic: 'Messaging and Reliability',
    subtopic: 'Delivery Semantics',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['Message queues', 'Idempotency'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'At-most-once sends without retrying (zero duplicates, possible message loss). At-least-once retries until acknowledged (zero silent loss, possible duplicates). Effectively-once (often loosely called "exactly-once") combines at-least-once delivery with durable consumer deduplication so each business action executes once.',
      simpleExplanation: 'At-most-once mails one letter with no tracking. At-least-once resends if no receipt arrives, so the neighbor might get two copies. Effectively-once adds a unique invoice number so they throw the duplicate copy away.',
      technicalExplanation: 'Because ACKs can drop after a consumer already committed work, a pure network layer cannot guarantee both zero loss and zero duplicates across arbitrary external systems. Reliable backends therefore choose at-least-once delivery paired with a unique event/idempotency key checked inside the same database transaction as the state update (`INSERT INTO processed_events ... ON CONFLICT DO NOTHING`).',
      realWorldExample: 'Billing and analytics pipelines accept duplicate queue deliveries cleanly by deduplicating on `event_id` in PostgreSQL before incrementing customer balances.',
      commonMistakes: [
        'Trusting a broker checkbox labeled "exactly-once" to protect external HTTP API calls automatically.',
        'Committing the queue ACK before writing the database change (converts at-least-once into at-most-once).',
      ],
      edgeCases: [
        'If dedupe records expire too quickly (e.g., 5 minutes), a delayed DLQ replay next week can re-execute an old action.',
      ],
      interviewReadyAnswer: 'Networks cannot give free universal exactly-once delivery. Production systems combine at-least-once retries (no silent loss) with durable idempotency keys checked atomically at the consumer (no duplicate business effects) to achieve effectively-once semantics.',
      followUps: [
        {
          question: 'Where is at-most-once actually appropriate?',
          answer: 'High-volume ephemeral telemetry, live typing indicators, or rough FPS metrics where losing an occasional packet is cheaper than retrying.',
        },
        {
          question: 'What is a dead-letter queue (DLQ)?',
          answer: 'A quarantine queue holding poison messages that failed repeatedly so they stop blocking healthy events while engineers inspect and replay them.',
        },
      ],
      relatedLessonIds: ['LES-087'],
      relatedQuestionIds: ['ds-0004'],
      references: [],
    },
  },
  {
    id: 'ds-0012',
    slug: 'deterministic-simulation-and-jepsen-testing',
    title: 'Deterministic Simulation and Jepsen-Style Testing',
    prompt: 'Why do ordinary unit tests miss distributed systems bugs, and how do deterministic simulation and property-based checks catch them?',
    subject: 'distributed-systems',
    topic: 'Testing and Debugging',
    subtopic: 'Deterministic Simulation',
    difficulty: 'expert',
    questionType: 'architecture',
    requiredKnowledge: ['Fault injection', 'Invariants'],
    companies: [],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Distributed bugs arise from rare interleavings of partitions, packet drops, reordering, crashes, and clock skew that never fire on localhost. Deterministic simulation replaces real sockets, clocks, and randomness with a seeded single-process scheduler so any failure trace replays identically, while Jepsen-style history checkers verify global invariants like linearizability.',
      simpleExplanation: 'Instead of running a race once and hoping to catch a freak accident on camera, deterministic simulation lets you replay thousands of randomized storms from a single seed number and inspect the exact frame where two leaders clashed.',
      technicalExplanation: 'Testing "did the API return HTTP 200?" cannot catch silent split-brain, stale quorum reads, or lost acknowledged commits. Property-based distributed testing runs concurrent client reads and writes while injecting network partitions, packet drops, duplicated frames, reordered RPCs, process crashes, and clock skew, recording every invocation and return timestamp into an append-only history log. Automated checkers then assert global safety invariants across the entire history: no lost acknowledged write, monotonic fencing tokens enforced at storage, Election Safety (at most one leader per term), log prefix matching, and linearizability (or weaker declared consistency such as serializability or causal consistency). Deterministic simulation replaces real sockets, disk I/O, timers, and entropy with a seeded single-process discrete-event scheduler. Every failure interleaving is driven by a single 64-bit seed, turning intermittent production Heisenbugs into fast, repeatable regression tests that run thousands of simulated cluster hours inside continuous integration. Combined with model checking (such as TLA+) for small state spaces and controlled staging fault drills with instant abort switches, teams catch subtle protocol flaws before shipping to real users.',
      realWorldExample: 'Consensus databases and storage engines rely heavily on deterministic simulation harnesses to compress years of simulated cluster failures into seconds inside CI.',
      commonMistakes: [
        'Injecting uncontrolled random faults without logging the seed or schedule needed to reproduce failures.',
        'Running chaos fault injection directly against production before verifying basic timeouts, backups, and abort switches.',
      ],
      edgeCases: [
        'Checking full general linearizability is NP-complete in the worst case, so practical checkers constrain test histories to small key counts or short concurrent segments.',
      ],
      interviewReadyAnswer: 'Ordinary unit tests miss rare failure interleavings. Combine seeded deterministic simulation (mocking network, clocks, and disk for repeatable replay) with invariant/property checkers (Jepsen-style history checks verifying no lost commits or duplicate leaders).',
      followUps: [
        {
          question: 'What invariants should you verify on a teaching Raft cluster test?',
          answer: 'At most one leader per term, log matching (same index+term implies identical prefix), and every committed entry survives subsequent leader elections.',
        },
        {
          question: 'How does isolated fault injection differ from reckless chaos testing?',
          answer: 'Controlled drills define a steady-state hypothesis, strict blast radius, reversible local/staging scope, and an instant abort switch.',
        },
      ],
      relatedLessonIds: ['LES-113'],
      relatedQuestionIds: ['ds-0008'],
      references: [],
    },
  },
  {
    id: 'ds-0013',
    slug: 'cqrs-event-sourcing-enterprise-tradeoffs',
    title: 'CQRS & Event Sourcing: When They Help and When They Hurt',
    prompt: 'Why should enterprises avoid defaulting to Event Sourcing everywhere, and how do you distinguish genuine CQRS + ES workloads from ordinary CRUD systems?',
    subject: 'distributed-systems',
    topic: 'Event-Driven Architecture',
    subtopic: 'CQRS and Event Sourcing',
    difficulty: 'advanced',
    questionType: 'conceptual',
    requiredKnowledge: ['Event logs', 'Projections', 'Eventual consistency'],
    companies: ['amazon', 'stripe', 'microsoft', 'linkedin'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Use CQRS alone whenever read and write shapes or scaling profiles diverge sharply, without forcing Event Sourcing underneath. Reserve full Event Sourcing strictly for domains where an immutable audit history, temporal "what did we know then?" queries, or replayable state transitions are core business requirements (such as financial ledgers, medical records, or regulated workflows). Applying Event Sourcing blindly to simple CRUD domains adds massive long-term cost around schema evolution, eventual consistency UX, projection rebuilds, and privacy deletion compliance.',
      simpleExplanation: 'A bank passbook records every deposit and withdrawal forever so you can verify exactly how the balance became $412. Your contact address book only needs your current phone number, overwriting old ones cleanly. Keeping permanent ledger journals for simple settings turns basic chores into expensive bookkeeping.',
      technicalExplanation: 'Event Sourcing stores state changes as append-only domain facts (`FundsDeposited`, `FeeAssessed`) rather than overwriting current rows in place. Current state is derived by folding events from offset zero (accelerated by periodic snapshots). This unlocks auditability, deterministic debugging, and multiple tailored read projections (CQRS). However, it introduces four heavy operational costs: (1) Event schema immutability requires explicit upcasters or versioned event formats for years of historical logs; (2) Async projections create eventual consistency requiring idempotent deduplication, read-your-writes handling, or optimistic UI feedback; (3) GDPR "right to be forgotten" demands crypto-shredding (encrypting PII per subject key and destroying the key) instead of plain `DELETE FROM`; and (4) Operational debugging becomes harder when an engineer cannot simply inspect one current table row. Meanwhile, plain CQRS over a conventional relational write table feeding denormalized search/cache read views delivers 80% of read-scaling value at a fraction of the operational risk.',
      realWorldExample: 'Financial double-entry ledger systems keep immutable append-only journals for exact auditability while sibling user-profile and feature-flag services stay simple transactional CRUD.',
      comparison: {
        labelA: 'Standard CRUD / CQRS',
        labelB: 'Full Event Sourcing',
        rows: [
          { dimension: 'Audit & time-travel', optionA: 'Requires separate audit table', optionB: 'Native append-only history' },
          { dimension: 'Schema evolution', optionA: 'Migrate current rows once', optionB: 'Permanent upcasters required' },
          { dimension: 'GDPR erasure', optionA: 'Direct row delete', optionB: 'Crypto-shredding design' },
        ],
      },
      commonMistakes: [
        'Applying Event Sourcing globally across every microservice in a greenfield platform.',
        'Mutating or deleting historical events in place to fix bugs instead of appending compensating events.',
      ],
      edgeCases: [
        'Long-lived Aggregates with millions of events require periodic snapshotting plus versioned rebuild tests so replay latency stays bounded.',
      ],
      interviewReadyAnswer: 'Separate CQRS from Event Sourcing: CQRS simply splits read/write models and works cleanly over standard databases. Adopt Event Sourcing only when immutable audit trails, temporal queries, or replayable workflows justify its heavy costs in upcasters, eventual consistency, debugging, and GDPR crypto-shredding.',
      followUps: [
        {
          question: 'How do you handle a bug that appended wrong derived data into a read projection?',
          answer: 'Deploy the fixed idempotent projector to a fresh versioned read table, replay the immutable event log from zero, verify totals, and swap the read alias atomically.',
        },
        {
          question: 'How does crypto-shredding satisfy privacy erasure on immutable logs?',
          answer: 'Encrypt each user PII fields with a dedicated per-subject key stored outside the event log; deleting that key permanently renders historical PII unreadable while preserving ledger integrity.',
        },
      ],
      relatedLessonIds: ['LES-109'],
      relatedQuestionIds: ['ds-0004', 'ds-0014'],
      references: [],
    },
  },
  {
    id: 'ds-0014',
    slug: 'data-mesh-vs-centralized-lakehouse-tradeoffs',
    title: 'Data Mesh vs Centralized Lakehouse: Organizational Trade-Offs',
    prompt: 'When does a Data Mesh genuinely solve enterprise data bottlenecks, and when does adopting it make things worse than a centralized lakehouse?',
    subject: 'distributed-systems',
    topic: 'Enterprise Data Architecture',
    subtopic: 'Data Mesh',
    difficulty: 'expert',
    questionType: 'conceptual',
    requiredKnowledge: ['Data ownership', 'Platform teams', 'Governance'],
    companies: ['snowflake', 'databricks', 'google', 'amazon'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'Data Mesh is a socio-technical operating model built around domain-oriented ownership, data as a product, self-serve data platform tooling, and federated computational governance. It helps large multi-domain enterprises where a single central data engineering team has become a severe backlog bottleneck disconnected from upstream domain semantics. For small or mid-sized organizations with strong centralized pipelines and modest team count, a centralized lakehouse managed by one cohesive data team is drastically simpler, cheaper, and faster to govern.',
      simpleExplanation: 'A neighborhood cafe works great with one shared kitchen. A global hotel chain serving 200 cuisines across dozens of properties cannot route every single recipe change through one head chef in headquarters; each regional kitchen owns its menu while sharing standardized food-safety rules and commercial stoves.',
      technicalExplanation: 'Most failed Data Mesh rollouts copy the org-chart decentralization ("every product team owns their own tables now") while skipping the two hardest technical pillars: (1) a mature Self-Serve Data Platform providing one-click ingestion, catalog registration, schema evolution checks, and observability so domain engineers do not build ad-hoc Spark/Airflow stacks from scratch; and (2) Federated Computational Governance automating PII tagging, freshness SLOs, access policies, and interoperability standards (such as open table formats like Iceberg or Delta Lake). Without those pillars, Data Mesh degenerates immediately into unmaintained data silos with inconsistent definitions (`revenue` computed four different ways) and broken cross-domain joins. Before reorganizing globally, evaluate concrete prerequisites: at least 5 to 10 distinct domain squads with recurring semantic bottlenecks, dedicated platform funding, executive buy-in for data-product SLOs, and willingness to treat analytical outputs as versioned public contracts rather than leftover operational exhaust.',
      realWorldExample: 'Illustrative insurance pilot: shifting just Claims and Underwriting onto owned versioned data products backed by automated schema/freshness SLAs reduced analytics backlog from 10 weeks to 4 days without prematurely splitting smaller reporting domains.',
      comparison: {
        labelA: 'Centralized Lakehouse',
        labelB: 'Federated Data Mesh',
        rows: [
          { dimension: 'Best fit', optionA: 'Small/mid orgs, cohesive schemas', optionB: 'Large multi-domain enterprises' },
          { dimension: 'Failure mode', optionA: 'Central team backlog & context loss', optionB: 'Fragmented silos & weak governance' },
          { dimension: 'Platform maturity needed', optionA: 'Low to moderate', optionB: 'High self-serve automation' },
        ],
      },
      commonMistakes: [
        'Decentralizing data ownership before building a usable self-serve platform and automated contract governance.',
        'Presenting Data Mesh as a pure technology product purchase instead of an organizational ownership shift.',
      ],
      edgeCases: [
        'Cross-domain regulatory reporting (consolidated finance/risk) still requires canonical standardized identifiers and federated conformance checks across owning domains.',
      ],
      interviewReadyAnswer: 'Data Mesh solves organizational scale bottlenecks via four pillars: domain ownership, data products, self-serve platform, and federated automated governance. Adopt it only when a large multi-domain enterprise outgrows central data engineering and commits to platform investment; otherwise a centralized lakehouse is faster, cheaper, and cleaner.',
      followUps: [
        {
          question: 'What belongs inside a Data Product contract?',
          answer: 'Versioned output schema, explicit semantic definitions, freshness/completeness SLOs, owning team contact, lineage metadata, and deprecation policy.',
        },
        {
          question: 'How do you migrate incrementally toward Data Mesh?',
          answer: 'Start with two high-pain pilot domains alongside the self-serve platform team instead of mandating an enterprise-wide reorg on day one.',
        },
      ],
      relatedLessonIds: ['LES-122', 'LES-123'],
      relatedQuestionIds: ['ds-0013'],
      references: [],
    },
  },
  {
    id: 'ds-0015',
    slug: 'composite-slo-math-serial-parallel-dependencies',
    title: 'Composite SLO Math Across Enterprise Service Graphs',
    prompt: 'If a checkout flow calls five independent services synchronously in series, each rated at 99.9% availability, what is the theoretical combined availability and how do you fix the bottleneck?',
    subject: 'distributed-systems',
    topic: 'Reliability Architecture',
    subtopic: 'Composite SLOs',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    requiredKnowledge: ['Availability math', 'Resilience patterns', 'Graceful degradation'],
    companies: ['google', 'amazon', 'stripe', 'netflix'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Assuming independent failures, five 99.9% services in series yield roughly `0.999^5 = 99.501%` combined availability, which allows nearly 3.6 hours of downtime per month instead of 43 minutes. You fix this by removing non-critical dependencies from the synchronous hot path, making optional features degrade gracefully with fallbacks, decoupling writes asynchronously with queues/outboxes, or adding redundant parallel failover where appropriate.',
      simpleExplanation: 'A chain of five paper bridges where walking across requires every single bridge to stay standing breaks far more often than any one bridge alone. If you make the snack stand optional and add a side detour, hikers still reach the destination even when one side booth closes.',
      technicalExplanation: 'Series dependency reliability multiplies (`A_total = prod(A_i)`), while independent parallel redundant paths multiply failure probabilities (`A_total = 1 - prod(1 - A_i)`). Two independent 99.9% payment gateways in active-active/failover raise theoretical availability toward `1 - 0.001^2 = 99.9999%` (before accounting for correlated shared bugs, DNS failures, or bad deploys). Real enterprise outages violate strict independence through shared cloud regions, shared identity providers, retry storms, and synchronized deployments. Therefore, treat the serial multiplication rule as an upper bound and aggressively prune critical-path depth: (1) Classify every call as hard-critical (payment capture) vs soft-optional (recommendations, loyalty points, analytics beacon); (2) Protect soft calls with short timeouts and cached/empty fallbacks; (3) Push emails, webhooks, and BI updates behind durable async queues; and (4) Cap synchronous fan-out depth via architectural fitness checks.',
      realWorldExample: 'E-commerce flash-sale architectures routinely strip personalized recommendations and live loyalty balance lookups from the checkout critical path using cached fallback values so checkout stays online during peripheral slowdowns.',
      commonMistakes: [
        'Assuming a top-level service can deliver 99.99% availability while calling three 99.9% hard dependencies synchronously.',
        'Forgetting correlated failure domains when claiming multi-9 availability from redundant services inside the exact same cloud zone.',
      ],
      edgeCases: [
        'Async queueing protects immediate request acceptance availability, though downstream SLA freshness still monitors queue lag and consumer drain time.',
      ],
      interviewReadyAnswer: 'Five independent 99.9% serial dependencies multiply down to ~99.5% availability (~3.6 hours/month downtime), and correlated faults make real numbers worse. Prune non-essential sync hops, add graceful fallbacks for optional calls, move side effects async behind durable queues, and reserve parallel redundancy for true hard dependencies.',
      followUps: [
        {
          question: 'How does retry logic distort composite availability under real load?',
          answer: 'Aggressive retries turn mild 1% brownouts into full cascading outages unless capped with tight retry budgets, exponential backoff, and jitter.',
        },
        {
          question: 'How do you enforce dependency depth across many teams?',
          answer: 'Use distributed tracing maps paired with CI architecture gates flagging new synchronous edges crossing Tier 0 critical flows.',
        },
      ],
      relatedLessonIds: ['LES-110'],
      relatedQuestionIds: ['hld-0008', 'ds-0016'],
      references: [],
    },
  },
  {
    id: 'ds-0016',
    slug: 'strangler-fig-shadow-traffic-legacy-migration',
    title: 'Zero-Downtime Legacy Modernization with Strangler Fig & Shadow Parity',
    prompt: 'How do you migrate a critical 15-year-old enterprise billing or order service to a modern stack without a risky big-bang rewrite or silent data corruption?',
    subject: 'distributed-systems',
    topic: 'Modernization',
    subtopic: 'Strangler Fig',
    difficulty: 'advanced',
    questionType: 'conceptual',
    requiredKnowledge: ['CDC', 'Shadow testing', 'Rollback safety'],
    companies: ['amazon', 'stripe', 'capitalone', 'shopify'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'Use the Strangler Fig pattern: place a thin routing facade in front of the legacy system, carve off one low-risk domain slice at a time (starting with read-only endpoints), synchronize data cleanly via CDC or anti-corruption layers, compare live mirrored responses via shadow parity diffs, and shift write traffic gradually by percentage or customer cohort only after sustained near-100% parity. Maintain a verified instant rollback switch at every stage and decommission legacy modules only after traffic reaches zero and retention obligations clear.',
      simpleExplanation: 'Instead of tearing down a busy highway bridge for two years while halting all cars, builders construct one fresh lane alongside it, test cars across the new deck carefully, shift traffic lane by lane, and dismantle the old concrete only after every driver is crossing smoothly.',
      technicalExplanation: 'Big-bang rewrites fail consistently because undocumented legacy edge cases accumulated over 15 years never appear inside modern specs, while freezing feature delivery erodes business value. Execute modernization in five safe phases: (1) Intercept all callers behind an API gateway or routing facade preserving existing contracts; (2) Sync legacy database records continuously into the new datastore using log-based CDC (such as Debezium) with deterministic reconciliation checksums; (3) Shadow-mirror live production read traffic to the new service asynchronously, discarding its user-facing output while logging normalized JSON diffs (ignoring expected noise like timestamps or request IDs); (4) Migrate low-risk slices progressively (1% internal staff -> 10% -> 50% -> 100%) using feature flags backed by automated rollback gates triggered on error spikes or parity drops; and (5) Migrate write ownership carefully via reverse sync or single-writer handoff per tenant cohort so split-brain dual writes never silently corrupt balances. Finally, delete dead legacy code and tables promptly once the grace period closes so maintenance cost actually drops.',
      realWorldExample: 'Illustrative banking ledger migration: routing read-only balance statements first surfaced rounding discrepancies on historic Leap Year interest records during shadow parity before a single customer payment write crossed over.',
      commonMistakes: [
        'Attempting unguarded application-level dual writes directly to both legacy and modern databases with no single source of truth.',
        'Declaring victory at 90% migration and leaving both legacy and new systems running permanently ("dual-system tax").',
      ],
      edgeCases: [
        'Non-idempotent write endpoints cannot simply be shadow-replayed into production side effects; sandbox downstream effects (emails, card charges) during shadow verification.',
      ],
      interviewReadyAnswer: 'Wrap the legacy service behind a facade, sync state via CDC with reconciliation checks, verify read correctness using asynchronous shadow diffs, and ramp cohorts progressively with automated rollback gates. Avoid unguarded dual writes, protect side effects during shadowing, and actually retire the legacy code afterward to capture the cost savings.',
      followUps: [
        {
          question: 'How do you choose the very first slice to strangle from a legacy monolith?',
          answer: 'Pick a high-value, low-coupling capability (often read-heavy lookups or edge-facing APIs) with clear business inputs and low write-corruption blast radius.',
        },
        {
          question: 'What prevents shadow traffic from accidentally double-charging customers?',
          answer: 'Run the shadow path in read-only or mocked-side-effect mode where outbound payment/email adapters record intent for comparison without executing real external mutations.',
        },
      ],
      relatedLessonIds: ['LES-109', 'LES-122'],
      relatedQuestionIds: ['ds-0015'],
      references: [],
    },
  },
  ...DISTRIBUTED_SYSTEMS_STEP51_QUESTIONS,
  ...TESTING_DS_QUESTIONS,
  ...BACKEND_DS_QUESTIONS,
  ...EMB_DS_QUESTIONS,
  ...GAME_DS_QUESTIONS,
  ...ROBOTICS_DS_QUESTIONS,
];
