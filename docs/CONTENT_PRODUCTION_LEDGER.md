# Content Production Ledger: Design for Scale

Last updated: 2026-12-25
Minimum target: **10,000 unique, validated, approved, published technical interview questions with complete answers**
Current 19-subject allocation sum: **10,200**

This ledger is the single source of truth across sessions. Never combine Draft, Generated, Validated, and Published counts. Only `published` records that pass `scripts/validate-qbank.mjs` and `src/domain/__tests__/qbank.test.ts` count toward the target.

---

## 1. Global Counters (Verified)

| Status | Count | Notes |
| --- | ---: | --- |
| Minimum Target Published | 10,000 | Allocation matrix sums to 10,200 |
| Generated (Batch B-001) | 69 | Across all 19 subject shards |
| Validated (passed script + Vitest) | 69 | 0 schema errors, 0 dashes, 0 filler |
| Approved | 69 | Reviewed during Phase 4 benchmark |
| **Published (live in app)** | **69** | **Remaining to 10,000: 9,931** |
| Rejected / Needs Revision | 0 | 5 tight explanations enriched before publish |
| Duplicate Candidates Rejected | 0 | Pairwise Jaccard check clean (`> 0.78`) |
| Questions with Code Examples | 29 | TypeScript and SQL with expected output |
| Questions with Diagrams | 2 | Mermaid sequence diagrams |

### Difficulty Breakdown (Published)

| Difficulty | Target | Published | Remaining |
| --- | ---: | ---: | ---: |
| `beginner` | 2,500 | 20 | 2,480 |
| `intermediate` | 3,000 | 37 | 2,963 |
| `advanced` | 2,500 | 6 | 2,494 |
| `expert` | 2,000 | 6 | 1,994 |

---

## 2. Per-Subject Ledger

| Subject | Target | Published | Remaining | Last Batch |
| --- | ---: | ---: | ---: | --- |
| `cs-architecture` | 450 | 5 | 445 | B-001 |
| `operating-systems` | 650 | 6 | 644 | B-001 |
| `dsa` | 1,500 | 6 | 1,494 | B-001 |
| `programming-languages` | 500 | 3 | 497 | B-001 |
| `oop` | 350 | 3 | 347 | B-001 |
| `software-design-patterns` | 350 | 3 | 347 | B-001 |
| `dbms-sql` | 850 | 5 | 845 | B-001 |
| `computer-networking` | 650 | 4 | 646 | B-001 |
| `web-backend` | 700 | 3 | 697 | B-001 |
| `api-design` | 350 | 3 | 347 | B-001 |
| `distributed-systems` | 900 | 4 | 896 | B-001 |
| `high-level-design` | 800 | 3 | 797 | B-001 |
| `low-level-design` | 450 | 3 | 447 | B-001 |
| `cloud-devops` | 450 | 3 | 447 | B-001 |
| `security` | 350 | 3 | 347 | B-001 |
| `data-engineering` | 250 | 3 | 247 | B-001 |
| `ai-ml-systems` | 250 | 3 | 247 | B-001 |
| `sre` | 200 | 3 | 197 | B-001 |
| `behavioral-leadership` | 200 | 3 | 197 | B-001 |
| **Total** | **10,200** | **69** | **10,131** | **B-001** |

---

## 3. Batch Log

| Batch ID | Date | Scope | Generated | Validated | Rejected | Duplicates | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| B-000 | 2026-12-25 | Initialization | 0 | 0 | 0 | 0 | Schema, validator, and ledger initialized |
| B-001 | 2026-12-25 | Benchmark across all 19 subjects | 69 | 69 | 0 | 0 | 29 code examples, 2 Mermaid diagrams, 0 dashes, 0 filler |

---

## 4. Next Batch to Generate

**B-002 (Completing Phase 4 100-question benchmark):** Author **31 more advanced & expert questions** across `dsa`, `operating-systems`, `dbms-sql`, `distributed-systems`, `high-level-design`, `computer-networking`, `web-backend`, and `security` to bring the gold-standard benchmark set cleanly to **100 complete questions** balanced across all 4 difficulty tiers. Then proceed in 25 to 50 question batches toward 1,000 and 10,000.
