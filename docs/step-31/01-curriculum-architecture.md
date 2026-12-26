# 01 Curriculum Architecture

- Date: 2026-12-26
- Status: documented from the live published catalog

## Existing structure

Design for Scale already has a usable architecture. Step 31 kept it.

- 24 domains in `docs/curriculum/curriculum-data.json`
- 39 approved courses
- 37 published courses in `src/data/lessons-v2/index.ts`
- 135 published structured lessons
- 13 legacy deep lessons kept for older flows
- Unpublished case-study courses `CRS-37` and `CRS-38`

The published sequence moves from computing and programming, through computer science and software engineering, into databases, networking, backend, distributed systems, design, cloud, reliability, security, data, search, AI, architecture, and leadership.

## Category coverage

The existing course map already separates the major areas requested by this milestone:

| Area | Published courses |
| --- | --- |
| Fundamentals | CRS-01, CRS-02, CRS-03 |
| Core computer science | CRS-04, CRS-05, CRS-06, CRS-07, CRS-08, CRS-09 |
| Software engineering | CRS-10, CRS-11, CRS-12 |
| Networking | CRS-16, CRS-17, CRS-18 |
| Databases | CRS-13, CRS-14, CRS-15 |
| Operating systems | CRS-08, CRS-09 |
| Backend engineering | CRS-19, CRS-20 |
| Distributed systems | CRS-21, CRS-22, CRS-31 |
| System design | CRS-23, CRS-24 |
| Cloud infrastructure | CRS-25, CRS-26, CRS-27 |
| Reliability engineering | CRS-28 |
| Security | CRS-29, CRS-30 |
| Performance engineering | CRS-02, CRS-05, CRS-23, CRS-28 |
| Architecture | CRS-36 |
| Specializations | CRS-32, CRS-33, CRS-34, CRS-35, CRS-39 |

No forced re-bucketing was applied. The Step 03 course IDs remain canonical.

## Relationships a learner can follow

- Course order lives in `STRUCTURED_COURSES`.
- Course prerequisites live in `src/domain/learning/catalog.ts`.
- Lesson prerequisites, related lessons, previous, next, and further learning live on each lesson.
- Learning paths reuse canonical course IDs and published lesson IDs.

After Step 31, published lessons no longer point at unpublished `LES-133` through `LES-157`. Leadership now follows architecture (`LES-132` to `LES-158`) instead of the unpublished case-study sequence.

## What a learner should be able to see

- Where a topic belongs: course and domain IDs remain on every lesson.
- Why it matters: every published lesson has `whyItMatters`.
- What to study first: lesson and course prerequisites.
- What to study afterward: next lesson and further learning, now published-only.
- Which skill it develops: exercises, quizzes, and path expected skills.

## Remaining architecture gaps

- Case-study application of the curriculum is still unpublished.
- Some overlapping topics, such as caching and replication, rely on related-lesson links rather than a single merged lesson. That is the correct canonical approach.
- Performance engineering is spread across hardware, math, estimation, and SRE courses. The new performance path gathers those courses without duplicating lessons.
