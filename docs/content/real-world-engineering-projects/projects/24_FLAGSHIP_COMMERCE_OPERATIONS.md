# RWE-24: Integrated Enterprise Commerce & Operations Platform

- **Classification:** working_reference_module (`examples/capstone-starter/commerce-core.mjs`)
- **Canonical Data Entry:** `src/data/real-world-projects/` (`rwe-24`)
- **Implementation Levels:**
  1. **Level 1 (Beginner MVP):** Local-first single-DB core flow with validation, unit tests, and README.
  2. **Level 2 (Intermediate):** AuthN/AuthZ RBAC, migrations, cursor paging, Docker Compose, CI, structured logs.
  3. **Level 3 (Advanced):** Caching, async workers, RED/USE observability, SLOs, backup/restore, load tests.
  4. **Level 4 (Expert):** High-scale partitioning, multi-region residency trade-offs, FinOps model, threat model.
- **Safety:** Zero real payment processing, zero unconsented external messaging, local-first free defaults.
- **Mapped Interview Prep:** 4 project-specific questions in `src/data/real-world-projects/questions.ts`.
