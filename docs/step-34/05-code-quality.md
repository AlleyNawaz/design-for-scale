# 05 Code Quality

- Date: 2026-12-26

## Canonical lessons

Code quality stays on published lessons:

- `LES-045` encapsulation
- `LES-046` SOLID and dependency direction
- `LES-047` DRY, KISS, YAGNI, smells, and safe refactoring

Those lessons were not duplicated.

## Hub teaching

The `quality` briefing treats SOLID, DRY, KISS, and YAGNI as judgment tools. It covers naming, cohesion, coupling, validation, error handling, type safety, and readability. It warns that merging two similar date checks can create a false abstraction.

Exercise `prc-ex-quality-names` asks the learner to split mixed responsibilities, rename for intent, skip a speculative plugin architecture, and leave coincidental duplication separate.

Studio project `stu-legacy-api-refactor` is the longer maintainability exercise.
