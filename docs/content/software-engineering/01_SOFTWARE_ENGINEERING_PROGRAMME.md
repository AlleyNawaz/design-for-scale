# 01. Professional Software Engineering Programme Overview

Project: Design for Scale
Phase: Step 06 (Professional Software Engineering, Programming Paradigms, Design Patterns and Clean Architecture)

## Programme Scope & Canonical Step 03 Alignment
Per `ADR-016` (extending `ADR-015`), Step 06 uses canonical Step 03 course IDs without creating duplicate courses. It adds **5 newly completed courses (15 new 16-section lessons)** on top of the **already-completed Step 05 courses** that teach runtime execution, programming basics, SDLC, Git, testing, and CI/CD:

| Course | Domain | Lessons Published | Step 06 Role |
| --- | --- | ---: | --- |
| `CRS-10` Paradigms, OOP, SOLID & Clean Code | `DOM-07` | **4 / 4** (`LES-044..047`) | New in Step 06 |
| `CRS-11` Design Patterns & Anti-Patterns | `DOM-07` | **3 / 3** (`LES-048..050`) | New in Step 06 |
| `CRS-24` Low-Level Object & Component Design | `DOM-14` | **3 / 3** (`LES-099..101`) | New in Step 06 |
| `CRS-36` Architectural Styles, DDD & Migration | `DOM-22` | **2 / 2** (`LES-131..132`) | New in Step 06 |
| `CRS-39` Technical Docs & Engineering Leadership | `DOM-24` | **3 / 3** (`LES-158..160`) | New in Step 06 |
| `CRS-01` (`LES-004`), `CRS-03` (`LES-013..018`) | `DOM-01/03` | Complete (Step 05) | PL compilation, runtime, stack/heap/GC, debugging |
| `CRS-12` (`LES-051..054`) | `DOM-08` | Complete (Step 05) | SDLC, Agile/Scrum/Kanban, Git, testing, CI/CD |

## Verified Step 06 Additions
- **New structured v2 lessons:** **15** (`60 -> 75 / 160` published; **85** honestly `not_started`).
- **Completed approved courses:** **18 / 39**.
- **Runtime-verified code examples:** **15 / 15** new Step 06 examples verified verbatim in Node.js 26 (`71 / 75` overall).
- **Runnable tested reference projects:** **6** under `examples/se-projects/` (`node --test`: **6 / 6** passing).
- **Interactive SE browser labs:** **2** new labs (`solid-patterns`, `git-refactoring`), bringing `LAB_CATALOG` from **12 -> 14**.
