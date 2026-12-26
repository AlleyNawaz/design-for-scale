# 13 Question Validation

- **Date:** 2026-12-26

## Commands

- `npm run validate:lessons` checks lesson quiz structure, answer indexes, explanation length of at least 40 characters, and a joke-distractor list.
- `npm run validate:qbank` checks Question Bank ids, publication status, explanations, difficulty, and lesson references.
- `npm run validate:assessment` checks published lesson quizzes, applied questions, design labs, and coding challenge evaluation modes. It also runs `validateAssessmentQuestions()` on the applied set.

CI runs `validate:assessment` after the existing validators.

## Checks

Applied and converted assessment questions are checked for duplicate ids, missing prompts, missing explanations, invalid difficulty, broken lesson references, invalid status, choice counts, invalid answer references, single-answer rules, weak joke distractors, ordering references, matching references, accepted short answers, numerical rules, and duplicate prompt text.

Invalid content fails the command. It is not skipped.

## Latest results

- `validate:lessons`: 135 published lessons, 272 quiz items, 0 errors
- `validate:qbank`: 231 questions, 0 errors, 0 warnings
- `validate:assessment`: 135 published lessons, 272 lesson quizzes, 12 applied questions, 0 errors

## Manual sample

Representative inspection covered foundations, security, AI production, SRE, distributed systems, database internals, OS, networking, leadership, Question Bank OOP links, coding traces, design labs, and the caching lab. The full question bank was not manually reviewed item by item.
