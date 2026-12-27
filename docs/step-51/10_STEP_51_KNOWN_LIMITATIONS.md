# Step 51 Known Limitations

## Curriculum

- The sixteen modules are Distributed route lessons. They are not new LessonV2 records.
- Published lessons remain 135 of 160. CRS-37 and CRS-38 stay unpublished.
- Module text teaches the mechanism and is still shorter than a full textbook chapter.
- Lesson validation still warns that LES-090, LES-093, and LES-095 have fewer than three mechanics paragraphs.

## Simulators

- Laboratories are bounded teaching models in one browser process.
- The Raft laboratory is educational Raft. It omits disk persistence, snapshots, membership changes, and pre-vote.
- The current Raft view starts elections from a button. Stored election timeouts are not a live randomized timer.
- The Paxos laboratory is single-decree Basic Paxos. It is not Multi-Paxos and not Byzantine Paxos.
- Learners in Paxos are implicit. A majority accept chooses the value.
- The CAP view toggles a subset of the engine inputs: 3 or 5 nodes, reachable 2 or 3, and quorums 2 or 3.
- Replication UI shows async and sync writes, disconnect, catch-up, and highest-version conflict resolution. It does not expose Merkle anti-entropy or hinted handoff controls.
- The performance laboratory records one fixed educational fan-out calculation. Those milliseconds are assumptions.
- Failure reactions are explanatory tables plus delivery notes. They are not a live packet trace.
- There is no dedicated multi-region simulator tab. Multi-region behavior is taught in the lesson, cases, and Studio demonstration.
- Security is taught in the lesson and linked to the existing security route. There is no live mTLS laboratory.
- Chandy-Lamport snapshots, PBFT, Zab, and Viewstamped Replication are lesson text, not separate steppers.

## Content counts

- Forty new Question Bank items were added. Three hundred new items were not added, because that count would have required filler or near-duplicates under the live quality gates.
- Studio briefs share one distributed template.
- All eighteen distributed cases are hypothetical.

## Platform

- Distributed progress stays in `dfs-distributed-engineering-v1` and is not account-synced.
- Mobile navigation still has seven slots. Distributed is reached through Learn, search, Curriculum, or desktop navigation.
- Live browser QA was not run.
- The work is local and was not pushed or deployed.
- The production build still warns that some chunks exceed 500 kB.

## Out of scope by design

- A real multi-node deployment
- Network scanning or uncontrolled traffic
- Host execution of learner cluster code
- Invented production measurements
- A second notes, assessment, dashboard, or architecture-editor system
- Step 52
