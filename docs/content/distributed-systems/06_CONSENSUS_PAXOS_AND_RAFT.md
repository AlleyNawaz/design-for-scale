# 06. Consensus, Paxos and Raft

Mapped canonical lesson: `CRS-22` / `LES-092`.
- Covers safety vs liveness, crash faults vs Byzantine faults, Paxos intuition, and step-by-step Raft (roles, terms, voting, log replication, commit index, leader crash, follower catch-up).
- Explicitly documents that ordinary Raft and Paxos assume crash faults only, NOT malicious Byzantine actors.
- Paired lab: `ds-raft-election` (simplified teaching model caveat displayed in UI).
- Verified project: `examples/ds-projects/02-simplified-raft-cluster.mjs` and QBank `ds-0008`.
