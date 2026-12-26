# 10 Knowledge Relationships

- Date: 2026-12-26
- Status: published relationships repaired and validated

## Relationship types in use

- Lesson prerequisites
- Related lesson IDs
- Previous and next lesson IDs
- Prerequisite review lesson IDs
- Further-learning lesson IDs
- Course prerequisites
- Learning-path course sequences
- Glossary lesson links

## Repairs

Unpublished targets were replaced with published lessons:

- `LES-132` related and next now point at published architecture and leadership lessons
- `LES-158` previous is now `LES-132`
- `LES-062` related ticket-booking case study replaced with `LES-101`
- `LES-101` related unpublished booking and banking studies replaced with `LES-062` and `LES-063`
- `LES-073`, `LES-075`, `LES-069` CDN or messaging case-study links replaced with published networking and caching lessons
- Further learning on `LES-075`, `LES-113`, and `LES-160` now points at published design lessons

## Added relationships

- `LES-060` indexing now relates to query lifecycle `LES-059`, LSM storage `LES-061`, and scaling `LES-063`
- `LES-080` caching now relates to high-level caching `LES-098`
- `LES-086` now relates to delivery semantics `LES-120`

## Validation

`validate:lessons` now fails if a published lesson points at an unpublished or unknown lesson. After the repairs, that check reports 0 errors.

`src/domain/__tests__/curriculum-step31.test.ts` walks every published lesson relationship and asserts the target is published.

## Learner navigation

The structured reader now shows published related lessons with titles and Open buttons. Unpublished related IDs are filtered out. A jsdom test opens `LES-080` and confirms `LES-098` is reachable from the related list.

## Remaining relationship work

- Course-level prerequisites remain the main cross-course map.
- Related lists are local to each lesson. There is no full curriculum graph view.
