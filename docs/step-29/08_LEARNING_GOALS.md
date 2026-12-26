# 08 LEARNING GOALS

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/goals.ts`, dashboard Paths and goals tab

## Goal types

- Complete a learning path
- Complete a number of published lessons
- Practice a published course
- Mark a number of exercises done
- Study on a number of qualifying days

## Integrity

`validateGoalDraft()` rejects empty titles, non-positive targets, invalid dates, target dates before start dates, unknown paths or courses, lesson targets above the published catalog, and duplicate active goals of the same type and target.

Progress is recalculated from current learning records. Expired goals are marked when `targetDate` is before today.

## UI

Learners can create, view, mark complete when progress reaches 100%, and remove a goal. Removed goals stay in storage with status `removed` and are hidden from the active list.
