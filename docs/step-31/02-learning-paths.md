# 02 Learning Paths

- Date: 2026-12-26
- Source: `src/domain/learning/catalog.ts`
- Rule: paths use published courses only. Lessons are reused, not copied.

## Path catalog

| Path ID | Title | Courses |
| --- | --- | --- |
| path-foundations | System design foundations | CRS-01, CRS-03, CRS-02, CRS-16 |
| path-software-eng | Software engineering fundamentals | CRS-03, CRS-10, CRS-11, CRS-12 |
| path-backend | Backend engineering | CRS-18, CRS-19, CRS-20, CRS-29 |
| path-database | Database engineering | CRS-13, CRS-14, CRS-15 |
| path-distributed | Distributed systems | CRS-21, CRS-22, CRS-31 |
| path-system-design | System design | CRS-23, CRS-24, CRS-21 |
| path-cloud | Cloud and infrastructure | CRS-25, CRS-26, CRS-27 |
| path-reliability | Reliability engineering | CRS-28, CRS-25, CRS-26 |
| path-performance | Performance engineering | CRS-02, CRS-05, CRS-23, CRS-28 |
| path-security | Security engineering | CRS-18, CRS-29, CRS-30 |
| path-architecture | Software architecture | CRS-10, CRS-11, CRS-24, CRS-36 |
| path-leadership | Architecture and technical leadership | CRS-36, CRS-28, CRS-39 |
| path-advanced-design | Advanced system design | CRS-23, CRS-21, CRS-22, CRS-35 |

Existing path IDs were preserved so stored `activeStructuredPathId` values keep working. Six paths were added. Every path now carries purpose, required knowledge, learning objectives, checkpoints, expected skills, and completion criteria.

## Shared rules

- `pathLessonIds` skips unpublished lessons.
- `CRS-37` and `CRS-38` are not offered.
- A course may appear in more than one path. The lesson record stays canonical.
- Checkpoints are published lesson IDs only.
- Dashboard path cards show required knowledge and completion criteria when present.

## Completion criteria

A path is complete when every published lesson in its course list is complete. Progress still uses published lessons only. Updating lesson text does not mark previous learner history complete.

## Not included

- Unpublished case-study lessons
- Fake links to deep guides presented as canonical lessons
- Duplicate copies of the same lesson under a new ID
