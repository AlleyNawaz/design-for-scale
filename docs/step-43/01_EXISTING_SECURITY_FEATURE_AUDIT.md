# 01 Existing Security Feature Audit

Date: 2026-12-27
Method: inspect the live repository. Prior reports were used only as a map.

## Existing capabilities

| Area | Live status | Evidence |
| --- | --- | --- |
| Step 14 courses | Present | `CYB-01` to `CYB-20` in `src/data/cybersecurity/` |
| Canonical security lessons | Present | `LES-114` to `LES-118`, plus auth, API, and infra lessons |
| Cyber labs | Present | 30 labs in `src/data/cybersecurity/labs.ts` and `CyberLabsSuite` |
| Security engines | Present | `src/domain/security-sim-engines.ts` |
| Security example projects | Present | `examples/security-projects/` |
| Cyber case studies | Present | 20 studies, including documented incidents and labeled simulations |
| Learning path | Present | `path-security` uses `CRS-18`, `CRS-29`, `CRS-30` |
| Question Bank | Present | `sec-0001` to `sec-0024` |
| Workbench security findings | Present | `src/domain/workbench/security.ts` |
| Cloud security labs | Present, Step 42 | Cloud-native security review |
| AI safety labs | Present, Step 41 | Prompt, tool, and RAG controls |
| SRE telemetry | Present, Step 39 | Synthetic metrics, logs, and incidents |
| Knowledge Workspace | Present | Notes, bookmarks, collections, revision cards |
| Project Studio | Present | 45 published projects, including `stu-auth-service` |
| Hosted auth or admin CMS | Absent | Static SPA. Learner progress is browser localStorage |
| Account login | Absent | Public learning stays available |

## Missing or incomplete

- No dedicated security engineering route that connects labs, workbench review, cases, Studio, SRE, cloud, and AI
- Step 14 still describes OWASP LLM Top 10:2025 as current. The 2026 list is current as of 2026-12-27
- Workbench findings exist, but there is no explainable security review report with assets, boundaries, mitigations, and remaining risk
- No local security lab progress key
- Studio has no dedicated Step 43 security project set
- Question Bank lacks several requested interview scenarios
- No admin content workflow exists because the SPA has no administrator authorization
- Live browser QA is unavailable in this environment unless a browser tool is present

## Reuse decisions

- Do not duplicate `CYB-01` to `CYB-20`
- Do not duplicate `path-security`
- Do not create a second notes system
- Do not create a second architecture editor
- Do not add offensive tooling

## Risks

- Presenting educational labs as a live SOC, scanner, or audit
- Publishing outdated LLM Top 10 numbering as current
- Inventing incident details
- Inflating Studio or Question Bank counts with incomplete records

## Later correction during Step 43

Live Step 14 courses, glossary, labs, diagrams, projects, and Question Bank item `sec-0016` now cite OWASP Top 10 for LLM Applications 2026 as current. The 2025 list is previous. Verification date: 2026-12-27. The audit rows above describe the repository at inspection time.
