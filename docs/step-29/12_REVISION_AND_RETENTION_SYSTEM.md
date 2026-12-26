# 12 REVISION AND RETENTION SYSTEM

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/revision.ts`

## Queue sources

1. Weak quiz evidence
2. Completed lessons whose structured exercise is not marked done
3. Lessons completed 14 or more days ago

No spaced-repetition scheduler was added. The available data does not support a reliable forgetting-curve model.

## Actions

- Open the lesson
- Mark reviewed, which writes a local revision mark and a qualifying activity day
- View reviewed items after unreviewed ones

History of revision marks is stored in `revisionMarks`. The activity log records `topic_revised`.
