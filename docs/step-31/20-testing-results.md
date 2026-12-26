# 20 Testing Results

- Date: 2026-12-26
- Environment: Vitest + jsdom. No live browser binary.

## Commands

| Command | Result |
| --- | --- |
| `npm run validate:lessons` | 135 published, 129 verified code examples, 0 errors, 48 warnings |
| `npm run validate:qbank` | 231 questions, 0 errors, 0 warnings |
| `npm run validate:assessment` | 135 lessons, 272 quizzes, 12 applied, 0 errors |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run test:examples` | 118 passed, 0 failed |
| `npm test` | 53 files, 238 tests passed in 18.39 s |
| `npm run build` | Passed in 4.43 s. `index` 531.78 kB, gzip 160.88 kB |
| `npm run smoke:dist` | 0 errors, 4 required files, 108 assets |

## Curriculum tests added or updated

- Published relationships stay inside the published catalog.
- Unpublished IDs `LES-133` and `LES-157` are not treated as published lessons.
- Learning paths use published canonical lessons only.
- Glossary terms link to published lessons.
- Search finds the caching lesson title, the idempotency glossary term, and does not return `LES-133`.
- Structured reader shows the unpublished placeholder for `LES-133`.
- Structured reader shows related lesson `LES-098` on `LES-080`.
- Verified code count asserted at 129.

## Manual inspection

Sampled lessons included caching, replication, CAP, indexing, isolation, idempotency, TCP, UDP, auth, cryptography, consensus, clocks, load balancing, and SLOs. This is not a claim that every published lesson was read end to end.

## Not run

Live browser end-to-end tests, screen-reader tests, Docker or Kubernetes example execution, and live DNS or curl timing were not run.
