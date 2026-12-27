# Step 51 Interview Question Bank

The existing Question Bank remains the interview system. The Distributed route lists interview prompts, five design challenges, and opens Interviews. It does not create a second assessment engine.

## Live counts

- Question Bank total: 441
- `distributed-systems`: 56
- New items: `ds-0017` through `ds-0056`, 40 questions
- New difficulty mix: 7 beginner, 21 intermediate, 11 advanced, 1 expert
- Whole-bank difficulty: 79 beginner, 197 intermediate, 118 advanced, 47 expert
- Distributed shard difficulty: 9 beginner, 27 intermediate, 16 advanced, 4 expert
- `validate:qbank`: 441 items, 0 errors, 0 warnings
- `qbank.test.ts`: schema, word minima, code, style, and duplicate gates passed
- Step 51 items meet the word minima. The earlier padding sentence is gone.

Word minima remain beginner 90, intermediate 120, advanced 150, and expert 180 across the direct, simple, and technical explanations.

## Why 300 new questions were not added

The Step 51 brief asked for at least 300 new questions only if the content model and quality controls support that count. The live quality gates reject shallow answers, filler, dash style, and near-duplicate titles and prompts. Previous professional steps added a smaller unique set for the same reason. Forty unique distributed questions were added.

Count inflation by template was not used.

## New questions

| ID | Difficulty | Title |
| --- | --- | --- |
| `ds-0017` | beginner | Partial Failure Is Not a Local Crash |
| `ds-0018` | beginner | A Timeout Means the Outcome Is Unknown |
| `ds-0019` | beginner | Client-Server Versus Peer-to-Peer Designs |
| `ds-0020` | intermediate | Crash-Stop Versus Crash-Recovery Nodes |
| `ds-0021` | advanced | Byzantine Faults Versus Crash Faults |
| `ds-0022` | intermediate | Loss, Duplication, and Reordering |
| `ds-0023` | beginner | Lamport Clock Update Rules |
| `ds-0024` | intermediate | Vector Clocks Detect Concurrent Events |
| `ds-0025` | intermediate | Clock Skew and NTP Limits |
| `ds-0026` | advanced | Happens-Before Is Not Wall Time |
| `ds-0027` | intermediate | Why Exactly-Once Delivery Is Difficult |
| `ds-0028` | intermediate | Idempotent Payment Handlers |
| `ds-0029` | intermediate | Synchronous Versus Asynchronous Replication |
| `ds-0030` | intermediate | Quorum Overlap on a Fixed Replica Set |
| `ds-0031` | beginner | Replication Lag and Read-Your-Writes |
| `ds-0032` | advanced | Leaderless Conflicts and Repair |
| `ds-0033` | intermediate | Linearizability Versus Eventual Consistency |
| `ds-0034` | intermediate | Causal Consistency for Replies |
| `ds-0035` | beginner | Session Guarantees Are Not Full Linearizability |
| `ds-0036` | intermediate | CAP Is Not a Pick-Two Menu |
| `ds-0037` | advanced | PACELC on a Healthy Cluster |
| `ds-0038` | intermediate | Raft Elections Need a Majority |
| `ds-0039` | advanced | Raft Log Matching and Commit |
| `ds-0040` | advanced | Basic Paxos Prepare and Accept |
| `ds-0041` | advanced | Split Brain Needs Fencing |
| `ds-0042` | intermediate | A Timeout Does Not Prove a Crash |
| `ds-0043` | intermediate | Storage Must Check Fencing Tokens |
| `ds-0044` | intermediate | Gossip Spreads Membership Gradually |
| `ds-0045` | intermediate | Consistent Hashing Reduces Key Movement |
| `ds-0046` | intermediate | Hot Partitions From Skewed Keys |
| `ds-0047` | advanced | Two-Phase Commit Can Block |
| `ds-0048` | intermediate | Sagas Compensate Partial Success |
| `ds-0049` | intermediate | Transactional Outbox Avoids Dual Writes |
| `ds-0050` | beginner | Jitter Stops Aligned Retries |
| `ds-0051` | intermediate | Circuit Breakers and Bulkheads |
| `ds-0052` | advanced | Mutual TLS Does Not Stop Replay Alone |
| `ds-0053` | intermediate | Fan-Out Raises Tail Latency |
| `ds-0054` | advanced | Asynchronous Regions Create an RPO |
| `ds-0055` | advanced | CRDT Merge Must Converge |
| `ds-0056` | expert | State Machine Replication Uses One Log Order |

Each new item includes a direct answer, simple explanation, technical explanation, practical example, common mistakes, trade-off notes, and follow-up questions. Related lessons are published lesson ids.
