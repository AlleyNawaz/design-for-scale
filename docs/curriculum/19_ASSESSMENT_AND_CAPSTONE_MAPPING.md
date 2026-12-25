# 19. Assessment and Capstone Mapping

Project: Design for Scale
Phase: Step 03 (Outcome-Aligned Assessment Model)

Design for Scale avoids reducing every lesson to trivial multiple-choice trivia. Assessments match the real engineering capability described by each course's measurable learning outcomes.

---

## 1. Eleven Assessment Formats Used Across the Curriculum

| Format | Where Used | Primary Skill Evaluated | Grading / Feedback Mechanism |
| --- | --- | --- | --- |
| Short knowledge checks | Every lesson (`LES-001`..`LES-160`) | Quick recall and catching misconceptions immediately | Automated check with explanation for every wrong option |
| Multiple-choice questions (MCQs) | Conceptual, CS, DB, Networking, OS | Distinguishing crisp technical guarantees & invariants | Automated score + rationale |
| Explain-in-your-own-words | All conceptual/distributed/leadership lessons | Detecting shallow memorization vs real understanding | Key-point self-check rubric |
| Code exercises | `CRS-03`, `CRS-06`, `CRS-07`, `CRS-10`, `CRS-11`, `CRS-24` | Clean state modeling, recursion, complexity, patterns | Unit assertions + worked solution |
| Debugging exercises | `CRS-01`, `CRS-03`, `CRS-08`, `CRS-09`, `CRS-18`, `CRS-29` | Reading stack traces, races, CORS, SQLi, encoding bugs | Root-cause checklist + patched diff |
| SQL exercises | `CRS-13`, `CRS-14`, `CRS-32` | Joins, NULL logic, window functions, composite indexes, `EXPLAIN` | Expected row set + query-plan rubric |
| Architecture exercises | `CRS-19`, `CRS-20`, `CRS-23`, `CRS-25`, `CRS-35`, `CRS-36` | API contracts, VPC isolation, RAG ACLs, ADR trade-offs | Structured review rubric |
| Design reviews | `CRS-12`, `CRS-22`, `CRS-30`, `CRS-39` | Spotting SPOFs, dual-writes, over-engineering, CVEs | Defect-finding checklist |
| Practical labs | 12 existing + 6 planned (`18_LABS_AND_PRACTICAL_MAPPING.md`) | Parameter intuition, fault injection, state traces | Saved lab completion + reflection prompt |
| Case-study assignments | `CRS-37`, `CRS-38` (25 core systems) | End-to-end 13-part HLD specs & timed defense | 0 to 10 Mock Studio rubric |
| Capstone projects | All 39 courses + 11 learning paths | Integrating multiple modules into one coherent artifact | Self-rubric checklist + portfolio artifact |

## 2. Outcome-to-Assessment Alignment Rules

1. **Remember / Explain outcomes** -> MCQ + explain-in-your-own-words prompt.
2. **Implement / Refactor outcomes** -> Code/SQL exercise + unit test assertions.
3. **Debug / Diagnose outcomes** -> Seeded defect, `vmstat`/`EXPLAIN`/`trace` snapshot, or fault-injection lab.
4. **Design / Evaluate / Defend outcomes** -> Written RFC, ADR, threat model, or 13-part HLD case study scored against an explicit rubric (no fake AI grading claims).

## 3. Learning Path Capstone Summary (11 Paths)

| Path | Capstone Deliverable | Minimum Passing Bar |
| --- | --- | --- |
| `PATH-01` | Source -> Process -> SQL -> Socket end-to-end trace | Accurate register/memory/page/packet flow across all 4 layers |
| `PATH-02` | Multi-tenant task platform spec (auth, DB, API, tests, container) | Working schema, OWASP checklist, test matrix, multi-stage Dockerfile |
| `PATH-03` | Idempotent payments + notification backend architecture | Atomic idempotency, Redis stampede guard, outbox + Kafka DLQ |
| `PATH-04` | High-write DB tuning + shard key + OLAP lakehouse spec | Valid `EXPLAIN` fix, MVCC write-skew prevention, justified shard key |
| `PATH-05` | Replicated KV store + split-brain + payment ledger specs | Verified quorum overlap, fencing token safety, Raft trace |
| `PATH-06` | 6 timed 45-minute mock designs (`CRS-23/24/37/38`) | Completed 0 to 10 rubric reflections across 6 distinct domains |
| `PATH-07` | Zero-downtime canary K8s + Terraform + supply-chain spec | Remote state lock, non-root image, expand-contract DB plan |
| `PATH-08` | SLO policy + OpenTelemetry plan + GameDay + Postmortem | Accurate composite availability math + blameless guardrails |
| `PATH-09` | Multi-tenant RAG + streaming LLM serving spec | Correct VRAM math, hybrid RRF, ACL pre-filter, prompt-injection bounds |
| `PATH-10` | Multi-team RFC + 3 ADRs + authentic STAR story outlines | Non-goals, rejected options, migration safety, measurable impacts |
| `PATH-11` | Multi-year platform evolution strategy | Connects Conway boundaries, FinOps, DR, security, and technical governance |

## 4. Honesty in Self-Assessment

Until an optional server-side code sandbox or human peer review system is added (Phase B), open-ended architecture specs, RFCs, and timed mock defenses use transparent **self-assessment rubrics** showing concrete pass criteria and model tradeoffs. Design for Scale never pretends a rule-based checklist is an expert human interviewer or live compiler.
