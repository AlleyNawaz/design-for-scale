# 07 STRUCTURED LEARNING PATHS

- **Date:** 2026-12-26
- **Code:** `src/domain/learning/catalog.ts`, `src/domain/learning/paths.ts`

## Paths grounded in published courses

| Path ID | Courses |
| --- | --- |
| `path-foundations` | CRS-01, CRS-03, CRS-02, CRS-16 |
| `path-backend` | CRS-18, CRS-19, CRS-20, CRS-29 |
| `path-distributed` | CRS-21, CRS-22, CRS-31 |
| `path-database` | CRS-13, CRS-14, CRS-15 |
| `path-architecture` | CRS-10, CRS-11, CRS-24, CRS-36 |
| `path-reliability` | CRS-28, CRS-25, CRS-26 |
| `path-advanced-design` | CRS-23, CRS-21, CRS-22, CRS-35 |

`CRS-37` and `CRS-38` are unpublished and are not offered as paths.

## Prerequisites

Course prerequisites are copied from `docs/curriculum/curriculum-data.json`. `detectPrerequisiteCycle()` returned no cycle in tests. Lesson prerequisites come from published lesson metadata after titles load.

Paths do not require every earlier lesson in the whole curriculum. Only listed course prerequisites and lesson prerequisites are used.

## Capabilities

Learners can select a path, see objective and published lesson counts, resume the next incomplete path lesson, and see unmet prerequisite course IDs.

Legacy `LEARNING_PATHS` remain in the store for older deep-lesson flows. The Step 29 dashboard uses structured paths.
