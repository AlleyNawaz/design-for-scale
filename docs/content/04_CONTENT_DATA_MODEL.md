# 04. Content Data Model

Project: Design for Scale
Phase: Step 04 (Implementation: `src/domain/lesson-v2-schema.ts`, `src/data/lessons-v2/`)

---

## 1. Design Goals

- Match the existing React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 + Zod stack without adding a heavy CMS.
- Reference approved Step 03 curriculum IDs (`DOM-xx`, `CRS-xx`, `MOD-xx-yy`, `LES-xxx`).
- Keep content separated cleanly from React presentation components.
- Store lessons in lazy-loaded per-course shards so scaling to all 160 lessons never bloats initial app startup.

## 2. Entity & Lifecycle Model

Supported statuses (`LessonLifecycleStatus`):
- `draft`: authored locally, incomplete or unvalidated; hidden from production "Published" lists.
- `in_review`: passes automated schema/link checks; awaiting technical and clarity review.
- `approved`: passed review checks; ready for publication batch.
- `published`: visible to learners and counted in coverage reports.
- `needs_revision`: flagged due to factual error, ambiguity, or stale content.
- `archived`: superseded; retained so bookmarks never break.

## 3. Shard Organization (`src/data/lessons-v2/`)

```text
src/domain/lesson-v2-schema.ts       # Zod runtime & CLI validation schema
src/data/lessons-v2/
  index.ts                           # Metadata index + lazy shard loader
  shards/
    foundations.ts                   # CRS-01 + LES-007 (7 lessons)
    programming.ts                   # CRS-03 (6 lessons)
    cs-math.ts                       # CRS-04 (4 lessons)
    dsa-core.ts                      # CRS-06 (5 lessons)
    ...future courses in Step 04+
```

## 4. Key Schema Fields (`LessonV2`)

- **Identity & taxonomy:** `id` (`LES-xxx`), `domainId`, `courseId`, `moduleId`, `lessonType`, `difficulty`, `estimatedMinutes`, `contentVersion`, `status`, `lastReviewedAt`.
- **Prerequisites & navigation:** `prerequisites[]`, `relatedLessonIds[]`, `nextLessonId`, `prevLessonId`, `tags[]`, `legacyLessonId?`, `labId?`.
- **Teaching sections:** `title`, `summary`, `whyItMatters`, `learningObjectives[]`, `prerequisiteReview[]`, `coreExplanation`, `diagrams[]`, `workedExamples[]`, `codeExamples[]`, `practicalApplication`, `tradeoffs`, `commonMistakes[]`, `quiz[]`, `exercises[]`, `interviewConnection`, `furtherLearning`, `references[]`.
- **Code metadata:** `title`, `language`, `runtimeVersion`, `code`, `explanation[]`, `expectedOutput`, `dependencies`, `executionVerified`, `complexity?`, `commonWrongCode?`, `runCommand?`.
- **Diagram metadata:** `id`, `kind`, `title`, `caption`, `explanation`, structured `nodes`/`edges`/`rows`/`steps` (rendered safely in React with zero raw HTML injection).
