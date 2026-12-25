# 06. Content Review and Approval Process

Project: Design for Scale
Phase: Step 04

No lesson is marked `published` merely because a file was written or generated. Every lesson moves through explicit gates:

| Stage | Status | Required Exit Criteria | Responsible Check |
| --- | --- | --- | --- |
| 1. Draft | `draft` | Written from matching Step 03 blueprint (`LES-xxx`) using correct specialized template | Author |
| 2. Automated Gate | `in_review` | Passes `npm run validate:lessons` (0 schema/ID/link/dash/empty-section errors) | CLI validator |
| 3. Technical Accuracy | `in_review` | Definitions, formulas, complexities, code execution output, and failure cases verified | Engineering review + runtime execution |
| 4. Educational Clarity | `in_review` | Plain English, intuition first, zero unexplained jargon, worked trace makes sense, misconceptions real | Editorial review |
| 5. Approval | `approved` | All technical + clarity checks passed; zero duplicate phrasing | Maintainer sign-off |
| 6. Publication | `published` | Integrated into app shard, rendered cleanly, inventoried in `content-inventory.json`, committed | Build + test + Git |
| 7. Errata / Revision | `needs_revision` | Flagged for factual bug, broken code, or learner confusion | Fix -> repeat from Stage 2 |
| 8. Retirement | `archived` | Superseded by newer lesson ID; kept for bookmark continuity | Redirect note |

## Accuracy Rejection Triggers
- Incorrect Big O/space complexity or wrong edge-case output.
- Code snippet claimed `executionVerified: true` without matching real runtime output.
- Unexplained technical terms introduced before prerequisite or definition.
- Fabricated performance numbers, citations, or company interview claims.
- Vague objective such as "Understand hash tables."
