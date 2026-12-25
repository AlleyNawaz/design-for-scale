# 08. Content Production Workflow

Project: Design for Scale
Phase: Step 04

Follow this repeatable 18-step cycle for every lesson batch (4 to 8 lessons per commit):

1. Select approved lesson IDs (`LES-xxx`) from `docs/curriculum/14_COMPLETE_LESSON_INVENTORY.md`.
2. Read the exact Step 03 blueprint (`concepts`, `objectives`, `prereqs`, `code`, `diagram`, `lab`, `check`, `interview`, `glossary`).
3. Verify prerequisite lessons exist or are recapped honestly inside `prerequisiteReview`.
4. Confirm authoritative references (RFCs, official docs, textbooks, standards).
5. Write original plain-English explanation following the matching specialized template (`03_SPECIALIZED_LESSON_TEMPLATES.md`).
6. Develop realistic worked examples with intermediate steps.
7. Author structured visual diagrams with captions and textual explanations.
8. Author valid, clean code examples with line-by-line explanations and expected output.
9. Execute runnable JS/Python snippets locally using `node` / `python3` and verify output matches exactly before setting `executionVerified: true`.
10. Design meaningful hands-on exercises with hints, criteria, and worked solutions.
11. Write knowledge-check questions testing reasoning with explanations for wrong options.
12. Add supplementary authoritative references.
13. Review technical accuracy (complexity, edge cases, protocol/hardware precision).
14. Review clarity, zero filler, zero repeated explanations, and zero em/en dashes.
15. Check internal cross-links (`prereqs`, `relatedLessonIds`, `prevLessonId`, `nextLessonId`).
16. Run `npm run validate:lessons`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
17. Mark status `published` only after passing all checks; review rendered UI behavior (desktop & mobile).
18. Update `docs/content/content-inventory.json`, `docs/content/09_CONTENT_COVERAGE_REPORT.md`, `docs/PROJECT_STATUS.md`, and create a clear Conventional Commit.
