# 19. Database Content Validation Report

- **`npm run validate:lessons`:** **22 shards, 92 / 160 published lessons (`68` `not_started`), 92 code examples (88 runtime-verified verbatim), 101 diagrams, 92 exercises, 186 quiz items, 0 errors**.
- **Real schema defect caught & fixed:** Vitest strict `LessonV2Schema` caught `commonMistakes.length === 1` (minimum 2) on `LES-091`, `LES-093`, and `LES-095`; resolved immediately before final verification.
- **SQL runtime checks:** All `CRS-13`, `CRS-14` (`LES-059`, `LES-060`, `LES-062`), `CRS-22` (`LES-094`), and `examples/db-projects/*.sql` executed verbatim on `sqlite3 3.54.0`.
- **Em/en dash lint:** `0` em/en dashes across all Step 07 shards and reports.
