# 16 Learner Experience Integration

- Date: 2026-12-26
- Constraint: preserve progress, quizzes, assessment history, and anonymous access

## Connections now in place

- Lessons still end with a knowledge check, exercise, and Practice next actions.
- Lesson quizzes remain the published lesson quiz set. Practice still loads those published quizzes.
- Learning paths use canonical published lesson IDs from existing courses.
- Search can open published structured lessons by title.
- Curriculum glossary terms open published lessons.
- Related lessons now appear in the structured reader.
- Unpublished `LES-133` through `LES-157` show the unpublished placeholder and stay out of progress denominators.

## Progress preservation

Lesson IDs were not renamed. Updating lesson text does not mark previous work complete. Assessment history was not reset. Anonymous local storage in `dfs-learning-v2` was not migrated or cleared.

## Remaining integration gaps

- Only 12 published lessons declare a `labId`.
- Domain glossary search can still open legacy lesson slugs.
- Dashboard path cards show the first required-knowledge line and completion criteria. They do not yet render the full objective list.
- Learning-path checkpoints are metadata. Path completion still means finishing every published lesson in the path courses.
