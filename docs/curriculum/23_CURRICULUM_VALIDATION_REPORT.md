# 23. Curriculum Validation Report

Project: Design for Scale
Phase: Step 03 (Automated Output from `node docs/curriculum/validate.mjs`)

## 1. Automated Structural Metrics

| Metric | Verified Value | Status |
| --- | ---: | --- |
| Domains | 24 | Pass (24 / 24 required) |
| Courses | 39 | Pass (0 orphan courses) |
| Modules | 59 | Pass (0 empty modules) |
| Lessons | 160 | Pass (specific titles + full blueprints) |
| Concepts / Subtopics | 752 | Pass |
| Unique Glossary Terms | 483 | Pass |
| Learning Paths | 11 | Pass (11 / 11 required, topological order) |
| Total Estimated Study Hours | 694h | Pass |
| Course Prerequisite Edges | 76 | Pass (acyclic DAG) |
| Lesson Prerequisite Edges | 238 | Pass (acyclic DAG) |
| Existing Level 4 Lessons Mapped | 13 / 13 | Pass |
| Existing Deep Case Studies Mapped | 8 / 8 | Pass |
| Validation Errors | 0 | Pass |
| Path Ordering Warnings | 0 | Pass |
| Em / En Dashes in JSON | 0 | Pass |

## 2. Difficulty Distribution (Lessons)

| Difficulty | Lesson Count | Share |
| --- | ---: | ---: |
| Beginner | 23 | 14.4% |
| Intermediate | 83 | 51.9% |
| Advanced | 39 | 24.4% |
| Expert | 15 | 9.4% |

## 3. Lesson Type Distribution

| Lesson Type | Count |
| --- | ---: |
| `algorithm` | 11 |
| `architecture` | 21 |
| `case-study` | 25 |
| `conceptual` | 25 |
| `database` | 14 |
| `distributed` | 12 |
| `interview` | 1 |
| `lab` | 4 |
| `networking` | 10 |
| `os` | 8 |
| `programming` | 20 |
| `system-design` | 9 |

## 4. Checks Executed by `docs/curriculum/validate.mjs`

- Unique IDs across domains, courses, modules, lessons, and learning paths.
- Valid domain <-> course membership and non-empty modules.
- Zero orphan courses (every course belongs to >= 1 learning path).
- Path-order check guaranteeing prerequisites appear earlier in every path.
- Mandatory metadata check on every lesson (title, objectives, concepts, relevance, check, interview, glossary).
- Kahn topological sort cycle detection on both Course DAG and Lesson DAG.
- Exact coverage check for all 13 existing Level 4 lessons and 8 deep case studies.
- Punctuation check blocking em dashes and en dashes in canonical JSON.
