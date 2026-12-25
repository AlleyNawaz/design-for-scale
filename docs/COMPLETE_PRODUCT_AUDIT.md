# Complete Product Audit: Design for Scale

Audit date: 2026-12-25
Baseline commit: `0a6741d`
Repository: `AlleyNawaz/design-for-scale`

This audit inspects every route, page, data module, and learning workflow inside **Design for Scale**. It evaluates the application strictly against the requirement that educational content must live inside the platform itself, not as topic titles, short blurbs, or external links.

---

## 1. Executive Summary

The technical shell, design system, topology workbench, 12 interactive labs, 8 deep case studies, and 13 authored lessons are functional, tested, and clean. However, compared with a complete university-grade curriculum and a 10,000-question answer-complete interview bank, major content gaps remain:

1. **Roadmap topic pages are mostly empty syllabus entries.** Out of over 1,500 indexed topic strings across 27 sections, only 13 topics link to a full authored lesson. Opening any other topic shows a syllabus status notice, a note box, and sibling links rather than a real lesson.
2. **Interview question bank is far below target.** There are 12 detailed mock scenarios (`src/data/curriculum/interviews.ts`), 65 short lesson interview prompts (`guidance` text only, 1 to 2 sentences each), 78 roadmap section question strings with **no answers**, 15 behavioral question strings with **no answers**, and 9 senior question strings with **no answers**. There is no scalable, searchable, paginated 10,000-question knowledge base yet.
3. **No company-specific interview preparation module.** Companies such as Google, Microsoft, Amazon, Meta, Apple, Netflix, NVIDIA, Uber, Stripe, Cloudflare, and Yahoo have no dedicated prep tracks, provenance labels, or curated question sets.
4. **Curriculum coverage is concentrated in 13 lessons.** Domains such as OOP, Design Patterns, Software Engineering, Data Engineering, Search Systems, DevOps, Cloud Computing, Platform Engineering, SRE, and Cybersecurity exist in the syllabus but do not yet contain complete authored courses and lessons inside the platform.
5. **Some existing copy uses em dashes and en dashes.** All newly authored content must use plain punctuation (commas, full stops, colons, parentheses) and simple, natural English.

---

## 2. Route-by-Route Audit

| Route | Component | Present and Working | Missing, Superficial, or Weak | Data & Feature Needs for Finished Experience |
| --- | --- | --- | --- | --- |
| `home` | `HomeView`, `HeroRequestMap` | Clickable request-lifecycle map, domain links, lab links, case links, footer nav. No fake stats or fake testimonials. | Still reads somewhat like an overview landing page rather than opening straight into rich learning content. | Keep compact, link directly to Interview Bank, Company Prep, Deep Lessons, and Labs. |
| `dashboard` | `DashboardView` | Strictly local progress, active path ring, daily goal ring, weak lessons from quiz scores under 80%, live `ContentAuditReport` counts. | Does not display Question Bank mastery by subject, difficulty, company, or revision queue. | Add real Question Bank stats (attempted, mastered, wrong, bookmarked, due for revision) once persisted. |
| `curriculum` | `CurriculumView` | 10 domains, 7 learning paths, 27-section roadmap tree, 47-item Master Progress Tracker. | Over 1,500 roadmap titles without full internal lessons. No dedicated course/module view for all 27 mandatory subject areas. | Expand authored lessons across all 27 mandatory domains; keep unauthored entries transparently marked. |
| `topic` | `TopicDetailView` | Status toggle (`not_started` / `in_progress` / `completed`), bookmark, difficult flag, personal note, links to paired lesson if present. | **Critical gap:** Unpaired topics show no actual teaching text, no explanation, no example, no code, no diagram. | Mark clearly as incomplete syllabus entry until authored; link directly to matching Question Bank topics and authored lessons as they are built. |
| `lesson` | `LessonReader` | 13-part layout with inline SVG diagram, worked example, code + `expectedOutput`, misconceptions, common mistakes, solvable exercise, 5 quiz items, 5 short interview prompts, notes, bookmarks. | Only 13 lessons exist. Lesson interview prompts only have short 1-sentence guidance instead of full multi-section answers. | Scale authored lesson library across all 27 domains and link lessons directly to full Question Bank entries. |
| `labs` | `LabsView` (12 labs) | Working client-side simulations: CPU/Two's Complement, OS Scheduling & Deadlock, Hash Table & Binary Search, CIDR & TCP, Request Lifecycle/TLS, Load Balancing, Rate Limiter & Circuit Breaker, Caching, B-Tree/ACID, Consistent Hashing, Quorum/CAP, Message Queue. | Not decorative, all 12 compute real outputs. However, labs lack saved challenge scores and multi-step guided lab worksheets for deeper domains (Kubernetes, SQL execution plans, Raft election). | Add guided scenarios and SQL/Kubernetes/Raft labs over subsequent milestones. |
| `playground` | `PlaygroundView`, `TopologyView`, `CapacityView`, `TradeoffsView`, `SpecView`, `CaseStudyCatalog`, `CaseStudyReader` | Drag/connect topology canvas, capacity math, Recharts plots, ADR matrix, Markdown/JSON export, 4-mode Break It failure injectors with Restore, 8 deep case studies with worked math/APIs/schemas, 40-item catalog. | 32 out of 40 catalog titles have no deep engineering guide yet. Only 5 have interactive canvas presets. | Continue authoring remaining 32 deep guides and preset topologies. |
| `interviews` | `InterviewsView` | 12 mock scenarios with Study, Practice, Mock, Timed (10/20/35/45m), and Revision modes, 0 to 10 self-assessment rubric, 78 bare roadmap questions, 15 bare behavioral questions, 9 bare senior questions, 8-step framework. | **Critical gap:** Only 12 scenarios have real structured guidance. The 102 roadmap/behavioral/senior strings have **no answers at all**. No scalable Question Browser, no pagination/chunking, no Company Prep, no provenance tracking, no duplicate checker. | Rebuild into full Question Bank Platform: lazy-loaded JSON/TS shards, multi-facet filtering (subject, topic, difficulty, company, type, language, provenance, status), rich 15-section answer reader, Company Prep hub, Study/Practice/Mock/Revision modes, persisted attempt history. |
| `notes` | `NotesView` | Search, filter, edit, delete lesson and topic notes, bookmarks, difficult items. | Does not yet list bookmarked Question Bank entries or personal question attempt notes. | Connect Question Bank bookmarks and revision notes. |
| `resources` | `ResourcesView` | 15 primary references plus 13 Part-24 resources tagged Official vs Third-party, save toggle. | Supplementary only, which is appropriate. Should never substitute for internal lessons or answers. | Keep clearly labeled as supplementary reading. |
| Search (`Ctrl+K`) | `GlobalSearchPalette` | Zero-animation `cmdk` launcher searching lessons, topics, labs, deep case studies, 12 interviews, resources with typo tolerance. | Does not search the scalable Question Bank shards or Company Prep collections. | Index Question Bank metadata manifest cleanly so search stays fast even at 10,000 items. |
| Tutor Drawer | `StudyAssistantDrawer` | Offline curriculum-grounded Q&A across 5 modes. | Only indexes the 13 lessons and roadmap metadata, not full Question Bank entries. | Honestly offline; extend citations to Question Bank once authored. |

---

## 3. Exact Baseline Content Counts (Verified Before Rebuild)

| Asset | Baseline Count | Status |
| --- | --- | --- |
| Authored 13-part lessons | 13 | Complete (diagram, worked example, exercise, 5 quiz, 5 short prompts) |
| Roadmap sections | 27 | Titles/syllabus preserved |
| Roadmap topic strings | 1,500+ raw items | Mostly syllabus titles without authored lessons |
| Detailed mock interview scenarios | 12 | Complete structured mock cards |
| Bare unanswered interview strings | 102 (78 section + 15 behavioral + 9 senior) | **Incomplete (no answers)** |
| Full answer-complete Question Bank items (15-section schema) | **0** | Not started |
| Company-specific prep tracks | **0** | Not started |
| Interactive engineering labs | 12 | Functional |
| Deep case study guides | 8 / 40 | 32 remaining |
| Automated Question Bank validator / duplicate checker | **0** | Not started |

---

## 4. Architectural Changes Needed

1. **Scalable Sharded Question Bank (`src/data/qbank/`):** Store questions in per-subject shards (and a lightweight summary manifest for instant browsing/filtering without loading every full answer body at once). Paginate the Question Browser (25 items per page).
2. **Strict Schema & Validation Pipeline (`src/domain/qbank-schema.ts` + `scripts/validate-qbank.mjs`):** Enforce unique IDs, valid subjects, difficulties, types, provenance labels, required answer sections, code validation, near-duplicate detection via normalized token Jaccard similarity, and a style lint flagging em dashes, en dashes, and banned AI filler phrases.
3. **Persistent Production Ledger (`docs/CONTENT_PRODUCTION_LEDGER.md`):** Record exact counts per status (`draft`, `generated`, `validated`, `needs_revision`, `approved`, `published`) and per subject across sessions. Never combine totals or pretend unauthored questions are complete.
4. **Company Preparation Module (`src/data/qbank/companies.ts` + UI tab):** Cover all 27 named technology companies honestly with publicly reported interview focus areas, links into matching Question Bank items, and explicit provenance labels distinguishing publicly documented/commonly reported topics from original practice questions.
