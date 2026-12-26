# 23 Validation and Testing

- Date: 2026-12-26
- Environment: local Node, Vitest, and jsdom
- Browser automation: not available. Journey checks used jsdom.

## Commands

| Command | Result |
| --- | --- |
| `npm run validate:practices` | Passed |
| `npm run validate:lessons` | 135 published, 137 exercises, 274 quiz items, 0 errors, 46 warnings |
| `npm run validate:studio` | Passed. 18 starter smoke tests. |
| `npm run validate:qbank` | 231 questions, 0 errors |
| `npm run validate:assessment` | 274 lesson quizzes, 0 errors |
| `npm run validate:cases` | Passed |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm test` | 59 files, 275 tests passed |
| `npm run test:examples` | 136 passed |
| `npm run build` | Passed. `index` 693.31 kB, gzip 206.41 kB. `practices-data` 61.02 kB. `practices-view` 20.86 kB |
| `npm run smoke:dist` | 0 errors, 4 required files, 118 assets |

`validate:lessons` was rerun after the Git pull wording correction and still passed with 0 errors.

## Journeys

- Journey A opened Dashboard paths, then Practices, completed a branching exercise, resolved a simulated conflict, and scored the Git assessment.
- Journey B inspected the review fixture, marked blocking defects, wrote a review comment, and compared with the rubric.
- Journey C opened API study links, reviewed the specification, and completed the API design sequence.
- Journey D completed the release exercise and the canary rollback model.
- Journey E opened a studio project, recorded workflow steps, and reviewed the quality checklist.

Studio smoke tests still print a SQLite CHECK failure during the expected illegal-status assertion. That test passes.
