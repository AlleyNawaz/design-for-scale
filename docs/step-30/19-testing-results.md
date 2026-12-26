# 19 Testing Results

- **Date:** 2026-12-26
- **Environment:** Vitest + jsdom. No live browser binary.

## Commands

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed, 0 warnings |
| `npm run validate:lessons` | 135 published, 272 quizzes, 0 errors |
| `npm run validate:qbank` | 231 questions, 0 errors, 0 warnings |
| `npm run validate:assessment` | 135 lessons, 272 quizzes, 12 applied, 0 errors |
| `npm test` | 52 files, 231 tests passed in 23.58 s |
| `npm run test:examples` | 118 passed, 0 failed |
| `npm run build` | Passed in 6.68 s. `index` 468.47 kB, gzip 139.62 kB. `practice-view` 69.52 kB |
| `npm run smoke:dist` | 0 errors, 4 required files, 108 assets |

The Interviews Question Bank lookup now waits up to 5 seconds for `231 / 10,200`. An earlier full-suite run missed that text at the default 1000 ms timeout. The same test passed in isolation before the timeout change, and the later full suite passed.

## Assessment coverage

- Engine tests: evaluation, partial credit, unconfirmed ordering, partial matching, session restore of submitted attempts, adaptive reasons, difficulty progression, review buckets, analytics empty state, unanswered topic accuracy, coding honesty, design substance, validation.
- Journey A: lesson quiz, explanations, practice next.
- Journey B: incorrect answer, mistake review, correct retry, stored outcome.
- Journey C: coding trace, non-execution note, sample output match.
- Journey D: empty design rejected, written design shows rubric and reference.
- Journey E: adaptive reason from two stored misses.
- Journey F: anonymous Practice route, no sign-in wall.
- Journey G: navigator and submit controls present under a narrow media query.
- Caching lab: TTL expiration and reset.

## Not run

Live browser end-to-end tests, authenticated ownership tests, and server scoring tests were not run because those systems are not wired.
