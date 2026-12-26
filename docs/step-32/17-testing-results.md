# 17 Testing Results

- Date: 2026-12-26
- Environment: local Node, Vitest, and jsdom
- Browser binary: none available
- Final command log: full local quality chain after the source corrections and the playground progress-count fix

## Commands

| Command | Result |
| --- | --- |
| `npm run validate:cases` | Passed. 1 file, 5 tests. Case study validation passed. |
| `npm run validate:lessons` | 135 published, 129 verified code examples, 0 errors, 48 warnings |
| `npm run validate:qbank` | 231 questions, 0 errors, 0 warnings |
| `npm run validate:assessment` | 135 lessons, 272 quizzes, 12 applied, 0 errors |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run test:examples` | 118 passed, 0 failed |
| `npm test` | 55 files, 250 tests passed in 22.27 s |
| `npm run build` | Passed in 4.30 s. `index` 688.59 kB, gzip 205.18 kB |
| `npm run smoke:dist` | 0 errors, 4 required files, 111 assets |

## Case tests

`src/domain/__tests__/engineering-cases.test.ts`:

- metadata, sources, lesson links, and publication rules validate
- unpublished draft stays out of the public library and search
- filters by domain, organization, path, and reading time
- platform search finds the GitLab engineering case and hides the draft
- hypothetical titles and documented sources are present
- related lessons are published structured lessons

`src/domain/__tests__/engineering-case-journeys.test.tsx`:

- Journey A: open the library, find GitLab, read architecture, see the diagram, open `LES-063`, return to the case
- Journey B: open the URL shortener challenge, submit a decision, see the reference discussion
- Journey C: open the Cloudflare incident and see trigger, contributing factors, detection, recovery, and prevention
- Journey D: anonymous learner opens a published case and sees Submit decision, with no sign-in wall
- Journey E: narrow-layout library filters, reader heading, diagram title, and challenge submit
- unpublished reader shows Case study unavailable
- empty filters show No cases match these filters

## What these tests do not prove

- Live browser rendering
- Real mobile devices
- Screen readers
- URL availability after 2026-12-26
- That every older satellite case card is accurate

## Existing functionality

The full Vitest suite passed, including earlier lesson, assessment, and platform integration tests. Publication remains 135 of 160.
