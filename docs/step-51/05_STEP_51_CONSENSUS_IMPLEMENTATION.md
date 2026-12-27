# Step 51 Consensus Implementation

## Scope

Two educational consensus models were implemented:

- A message-driven Raft teaching cluster in `src/domain/distributed-engineering/raft.ts`
- Single-decree Basic Paxos in `src/domain/distributed-engineering/paxos.ts`

Neither model is a production consensus library. Both run in one process.

## Raft teaching model

The Raft model uses these messages:

- RequestVote
- RequestVoteReply
- AppendEntries
- AppendEntriesReply

Node roles are follower, candidate, and leader. Each node stores current term, votedFor, log, and commit index.

### Election

A candidate increments its term, votes for itself, and sends RequestVote with last log index and last log term. A voter grants the vote only when the term is current, the voter has not voted for another candidate, and the candidate log is at least as up to date. A candidate becomes leader after a majority of the configured cluster size.

### Replication and commit

A client write appends to the leader log and sends AppendEntries. A follower rejects a request whose previous log index and term do not match. On rejection, the leader lowers nextIndex and retries. An entry commits after a majority stores it, and only if the entry is from the leader current term.

### Failure and partition

A crashed node stops sending and receiving. A recovered node returns as a follower and still needs AppendEntries to catch up. A partition assigns nodes to a minority group or the main group. A minority leader cannot commit a new write.

### Safety checks

`teachRaftSafety` fails if two live leaders share a term, if a committed index is missing, or if committed logs disagree at the same index.

### Documented omissions

The Raft laboratory omits:

- Disk persistence
- Snapshots
- Joint consensus membership changes
- Pre-vote
- Automatic election timeouts in the current view
- Randomized timeout races as a learner control

The existing `ds-raft-election` lab remains the shorter Step 10 laboratory. It still uses immediate majority election and copied logs.

## Basic Paxos teaching model

The Paxos laboratory is single-decree Basic Paxos. One value is chosen.

- Acceptors store promised proposal number, accepted proposal number, and accepted value.
- Prepare succeeds when a majority promises a higher proposal number and reports any already accepted value.
- Accept succeeds when a majority records the proposal.
- A later proposer must adopt the highest accepted value it observed.
- A crashed acceptor is skipped.

The view exposes prepare n=1, accept pay-10, a competing propose of pay-20, and a crash of acceptor a3. Learners are implicit: a majority accept chooses the value.

### Documented omissions

This is not Multi-Paxos, not a replicated log, and not Byzantine Paxos. Viewstamped Replication, Zab, PBFT, Proof of Work, and Proof of Stake are taught in the consensus module and are not separate simulators.

## Threat model

Database consensus in this course assumes crash faults inside a trusted cluster. Blockchain consensus is taught as a different problem with open membership and adversarial participants. The two are not interchangeable.
