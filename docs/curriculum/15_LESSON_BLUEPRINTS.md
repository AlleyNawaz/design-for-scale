# 15. Lesson Blueprints and Reusable Content Templates

Project: Design for Scale
Phase: Step 03 (Step 04 Content-Production Blueprint)

Every individual lesson in `docs/curriculum/curriculum-data.json` already specifies its exact ID, title, prerequisites, measurable objectives, concepts, practical relevance, code/demo, diagram, lab, check, interview mapping, and glossary terms.

When writing full Level 4 lessons in **Step 04**, authors must select the matching reusable template below so no lesson ships as a thin summary or external-links page.

---

## 1. Universal Lesson Pre-Flight Checklist

Before publishing any lesson from `14_COMPLETE_LESSON_INVENTORY.md`:
- State what the learner should already know (exact prereq lesson IDs) and what must **not** be assumed.
- Lead with the concrete real-world problem the concept solves.
- Write simple, direct English; define technical terms before reusing them.
- Use zero em dashes, zero en dashes, and zero generic filler openings.
- Ensure the lesson passes **100% completeness with external references hidden**.

## 2. Twelve Reusable Lesson-Type Outlines

### Template 1: Conceptual Lesson (`type: conceptual`)
1. Problem motivation & everyday analogy (without distorting technical truth)
2. Plain-English definition + key terms introduced
3. How it works internally (step-by-step mental model)
4. Visual diagram with caption & written component explanation
5. Worked concrete example with real numbers or state trace
6. Where it appears in real software systems
7. Common misconceptions (2+) and failure modes
8. Trade-offs & alternatives comparison table
9. Interactive check (MCQs + explain-in-your-own-words prompt)
10. Interview relevance + glossary terms + next lesson link

### Template 2: Programming Lesson (`type: programming`)
1. Problem statement & buggy naive attempt
2. Core concept & language-agnostic mental model
3. Runtime/memory trace diagram (stack/heap/scope/state)
4. Working code example (primary language + brief cross-language note where behavior differs)
5. Line-by-line explanation + expected stdout output
6. Edge cases & common bugs (nulls, overflow, mutation, concurrency)
7. Refactor exercise with progressive hints & worked solution
8. Unit assertions / debugging check
9. Interview pitfalls & follow-up variations

### Template 3: Algorithm Lesson (`type: algorithm`)
1. Real problem where naive brute force times out
2. Intuition & invariant before writing code
3. Step-by-step visual trace on a small non-trivial input
4. Clean runnable implementation with inline complexity comments
5. Expected output + edge cases (empty, 1 element, duplicates, skewed input)
6. Time & space complexity proof (best, average, amortized, worst)
7. Comparison table vs alternative structures/algorithms
8. Production systems using this structure/algorithm
9. Guided adaptation exercise + complexity check questions

### Template 4: Database Lesson (`type: database`)
1. Realistic schema & sample rows (tables, types, constraints)
2. Naive query/design & why it breaks at scale or under concurrency
3. Internal engine behavior (pages, B+Tree/LSM, buffer pool, MVCC, WAL)
4. Visual page/lock/timeline diagram
5. Working SQL queries + realistic `EXPLAIN ANALYZE` or interleaving trace
6. Write overhead, read latency, and storage trade-offs
7. Production failure mode (deadlock, write skew, bloat, hot shard)
8. Practical schema/index tuning exercise with worked solution
9. SQL/DBMS interview check

### Template 5: Operating Systems Lesson (`type: os`)
1. Symptom seen by app developers (high load, OOMKill, hang, EMFILE)
2. Kernel vs user-space boundary & exact mechanism
3. Timeline/state-transition diagram (scheduler, page table, FD chain, wait-for cycle)
4. Concrete CLI/strace/pseudocode demonstration with annotated output
5. Hardware interaction (CPU cache/TLB, interrupts, DMA, fsync)
6. Failure scenarios (race, deadlock, thrashing, starvation) & fixes
7. Browser lab tie-in or local diagnostic exercise
8. OS interview concepts & follow-ups

### Template 6: Networking Lesson (`type: networking`)
1. Concrete request/packet scenario (client -> server)
2. Protocol layer placement & header fields that matter
3. Sequence ladder diagram showing exact messages & state changes
4. Annotated `dig` / `curl -w` / packet trace or math (CIDR/BDP)
5. Failure behavior (packet loss, timeout, MTU drop, stale DNS TTL, cert expiry)
6. Security & performance trade-offs (HTTP/2 vs HTTP/3, TLS overhead)
7. Troubleshooting decision tree & practical exercise
8. Networking interview checks

### Template 7: Distributed Systems Lesson (`type: distributed`)
1. Exact assumption that worked on 1 machine and breaks across a network
2. Failure model (packet drop, GC pause, clock skew, asymmetric partition)
3. Node-interaction timeline diagram (normal case + failure case)
4. Step-by-step protocol invariants & quorum/safety reasoning
5. Compact pseudocode highlighting critical atomic/ordering checks
6. Explicit trade-off matrix (consistency vs latency vs availability vs cost)
7. Real systems implementing this pattern (and caveats)
8. Fault-scenario exercise ("what happens if Node B crashes right here?")
9. Distributed-systems interview probes

### Template 8: System Design Lesson (`type: system-design`)
1. Ambiguous prompt -> clarified functional & measurable NFRs
2. Step-by-step back-of-the-envelope capacity math (QPS, storage, RAM, egress)
3. Minimal baseline design first (when single node suffices)
4. Scaling evolution diagram highlighting read path & write path
5. API contracts & core storage schema
6. Bottlenecks, SPOFs, failure recovery, security, observability & cost levers
7. Alternative approaches rejected & why
8. Workbench/fault-injection exercise + rubric check

### Template 9: Architecture Lesson (`type: architecture`)
1. Organizational & technical problem driving the decision
2. Boundary/responsibility diagram (context, adapters, deployment zones)
3. Structural rules & invariants (what depends on what)
4. Concrete before/after code or YAML/policy comparison
5. When to use this style vs when it causes accidental complexity
6. Migration path (Strangler Fig, expand-and-contract, rollback safety)
7. ADR exercise forcing learner to record rejected options & risks

### Template 10: Practical Lab Lesson (`type: lab`)
1. Clear learning objective & honest environment label (`browser-simulation` vs `external-lab` vs `code-exercise`)
2. Baseline setup / initial scenario state
3. Guided experiment 1 (expected observation + why)
4. Guided experiment 2 (break it / fault injection + metric shift)
5. Guided experiment 3 (fix / tune parameters + verify improvement)
6. Reflection questions tying simulation back to real production limits
7. Completion check & save trigger

### Template 11: Case Study Lesson (`type: case-study`)
Follows the 13-part Design for Scale standard (see `src/data/case-studies-deep.ts`):
1. Problem statement & scope boundaries
2. Functional requirements
3. Non-functional requirements (measurable SLOs)
4. Capacity estimation (step-by-step math)
5. API design (endpoints, payloads, idempotency)
6. Database schema & storage selection rationale
7. High-level architecture diagram + read/write path walkthrough
8. Component-by-component deep dive
9. Scaling strategy (hot keys, sharding, caching, CDN)
10. Reliability & failure handling (SPOFs, retries, DR)
11. Security & privacy controls
12. Cost drivers, observability & explicit trade-offs
13. Follow-up interview questions + self-assessment rubric

### Template 12: Interview Preparation Lesson (`type: interview`)
1. What the interviewer actually evaluates (signals vs red flags)
2. Direct, structured response framework
3. Strong answer walkthrough vs weak/generic answer critique
4. Authentic practice prompts (no fabricated company stories)
5. Realistic follow-up pushback questions
6. Timed self-practice exercise + rubric checklist
7. Linked QBank subject items for deeper drilling
