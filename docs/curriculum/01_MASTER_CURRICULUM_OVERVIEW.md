# 01. Master Curriculum Overview

Project: Design for Scale
Phase: Step 03 (Complete University-Level Curriculum Architecture)
Canonical Source: `docs/curriculum/curriculum-data.json`
Baseline Commit: `b861d1f` (Step 02 Architecture complete)

---

## 1. Academic Objective

Design for Scale trains learners from zero prior computer science background to experienced software engineers capable of building, operating, debugging, and architecting large-scale production systems.

Rather than handing out disconnected topic titles or external link collections, every concept connects theory, internal mechanics, runnable examples, failure analysis, practical labs, assessments, and interview reasoning directly inside the platform.

## 2. Canonical Program Size (Verified by `docs/curriculum/validate.mjs`)

| Metric | Count | Notes |
| --- | ---: | --- |
| Academic Domains | 24 | `DOM-01` through `DOM-24` (all required domains preserved) |
| Structured Courses | 39 | `CRS-01` through `CRS-39` (0 orphan courses) |
| Course Modules | 59 | 0 empty modules |
| Specific Lessons | 160 | `LES-001` through `LES-160` (every lesson has measurable objectives and blueprint metadata) |
| Concepts & Subtopics | 752 | Distinct concepts linked across the 160 lessons |
| Unique Glossary Terms | 483 | Full index extracted in `22_CURRICULUM_GLOSSARY_MAPPING.md` |
| Learning Paths | 11 | `PATH-01` through `PATH-11` (all topologically ordered with 0 warnings) |
| Total Study Volume | 694 hours | Honest sum across all 39 courses |
| Course DAG Edges | 76 | Verified acyclic (Kahn topological sort) |
| Lesson DAG Edges | 238 | Verified acyclic (Kahn topological sort) |

## 3. Honest Current Implementation vs Step 04 Production Target

This phase designs the **complete syllabus, dependency graph, and lesson blueprints**. It does **not** pretend all 160 lessons are already written:

- **Already authored Level 4 lessons in `src/data/curriculum/`:** `13` (covering 20 paired syllabus entries in `14_COMPLETE_LESSON_INVENTORY.md`)
- **Already authored deep case studies in `src/data/case-studies-deep.ts`:** `8` (covering 8 core cases in `DOM-23` plus 1 overlap in `DOM-21`)
- **Already shipped browser simulation labs in `src/components/labs/`:** `12`
- **Already published 15-section QBank answers:** `69` (separate pool; target minimum `10,000`)
- **Blueprint-only lessons remaining to write in Step 04:** `131` (out of `160` total syllabus slots; `29` slots already map onto existing Level 4 lessons or deep case guides)

## 4. Academic Hierarchy

```text
Learning Programme (Design for Scale)
  -> Domain (DOM-01..DOM-24)
       -> Course (CRS-01..CRS-39)
            -> Module (MOD-xx-yy)
                 -> Lesson (LES-001..LES-160)
                      -> Concepts / Subtopics (752)
```

Every layer uses permanent stable IDs so future Step 04 lesson writing, Step 05 QBank scaling, and Phase B PostgreSQL migrations map cleanly without restructuring.

## 5. Multi-Language Teaching Policy

Core programming, algorithms, and design patterns are taught conceptually once instead of duplicating five nearly identical courses for C, C++, Java, Python, and JavaScript. Concrete language differences appear precisely where runtime behavior diverges (for example, C pointers and compilation, Python/JS dynamic typing and closures, Java/TS interfaces and concurrency, SQL declarative querying).

## 6. Document Index (`docs/curriculum/`)

- **Foundation & Structure:** `01` Overview, `02` Domain Catalog, `03` Course Catalog, `04` Beginner-to-Expert Progression
- **Domain Syllabi:** `05` CS Foundations, `06` Programming/OS/SE, `07` Databases/Networking/Web, `08` Backend/Distributed/Messaging, `09` System Design/Architecture/Cases, `10` Cloud/DevOps/SRE, `11` Security/Data/Search, `12` AI/ML Infrastructure, `13` Engineering Leadership
- **Inventories & Blueprints:** `14` Lesson Inventory, `15` Lesson Blueprints (12 reusable templates), `16` Prerequisite Graph, `17` 11 Learning Paths
- **Mappings & QA:** `18` Labs Mapping, `19` Assessments & Capstones, `20` Interview Mapping, `21` Original 27-Section Roadmap Coverage, `22` Glossary Mapping, `23` Validation Report, `24` Independent Review Report
- **Machine-Readable Source:** `curriculum-data.json` + `validate.mjs`
