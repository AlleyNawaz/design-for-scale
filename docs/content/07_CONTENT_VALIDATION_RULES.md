# 07. Content Validation Rules

Project: Design for Scale
Phase: Step 04 (Enforced by `scripts/validate-lessons.mjs`)

Automated validation checks run via `npm run validate:lessons` before every content commit:

| Rule ID | Check | Severity |
| --- | --- | --- |
| `LV-01` | Every lesson ID matches an approved ID in `docs/curriculum/curriculum-data.json` | Error |
| `LV-02` | Zero duplicate lesson IDs across all shards | Error |
| `LV-03` | `domainId`, `courseId`, and `moduleId` match the canonical Step 03 entry | Error |
| `LV-04` | Valid `difficulty` (`Beginner|Intermediate|Advanced|Expert`), `lessonType`, and `status` enums | Error |
| `LV-05` | Non-empty `title`, `summary`, `whyItMatters`, `coreExplanation`, `practicalApplication`, and `tradeoffs` | Error |
| `LV-06` | `learningObjectives` has >= 2 concrete entries and avoids vague openers ("understand the topic") | Error |
| `LV-07` | Every `prerequisites`, `relatedLessonIds`, `nextLessonId`, and `prevLessonId` points to an approved Step 03 ID | Error |
| `LV-08` | Every code block specifies `title`, `language`, `runtimeVersion`, `code`, `explanation` (>= 1 item), `expectedOutput`, `dependencies`, and boolean `executionVerified` | Error |
| `LV-09` | Every diagram specifies `id`, `kind`, `title`, `caption`, `explanation`, and non-empty structured payload (`steps`/`nodes`/`rows`) | Error |
| `LV-10` | Every lesson has >= 1 worked example with >= 2 steps and non-empty conclusion | Error |
| `LV-11` | Every lesson has >= 2 quiz questions with >= 3 options, valid `correctIndex`, and detailed `explanation` | Error |
| `LV-12` | Every lesson has >= 1 practical exercise with `prompt`, `requirements`, `hints`, `evaluationCriteria`, and `solution` | Error |
| `LV-13` | Every lesson has >= 2 authoritative external references (http/https) | Error |
| `LV-14` | Zero em dashes or en dashes in lesson prose | Error |
| `LV-15` | Outputs exact machine-readable `docs/content/content-inventory.json` tracking all 160 approved lessons honestly | Output |

Note: Word count alone is **never** used as the sole quality metric. Structural depth, real worked traces, executable outputs, and review accuracy govern acceptance.
