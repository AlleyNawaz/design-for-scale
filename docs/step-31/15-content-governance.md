# 15 Content Governance

- Date: 2026-12-26
- Goal: keep outdated or inaccurate lessons from remaining silent
- Extra process was kept small

## Lifecycle already in the schema

`LessonV2` already records:

- `status`: draft, in_review, approved, published, needs_revision, archived
- `contentVersion`
- `lastReviewedAt`

Every published lesson currently has `lastReviewedAt` `2026-12-26`. Eleven revised lessons use `contentVersion` `1.1.0`. The other 124 published lessons remain `1.0.0`. A shared review date does not mean every lesson was rewritten.

## Process

1. Create a lesson only against an approved Step 03 ID.
2. Write to the quality standard in `docs/step-31/03-lesson-quality-standard.md` and `docs/07_CONTENT_QUALITY_STANDARD.md`.
3. Run `npm run validate:lessons`.
4. Execute code examples before setting `executionVerified: true`.
5. Publish only when required sections, relationships, and claims are honest.
6. If a technical claim changes, bump `contentVersion` and update `lastReviewedAt`.
7. Unpublish or mark `needs_revision` when a lesson is wrong or incomplete. Do not leave a public lesson that points at unpublished IDs.
8. Deprecate by unpublishing or archiving. Keep the lesson ID stable so learner history is preserved.

## Review triggers

- A product or RFC changes the taught behavior.
- A learner or reviewer finds an incorrect claim.
- Validation warnings remain on a high-risk topic.
- A code example fails on the current runtime.

## What this milestone did not add

No separate CMS, reviewer queue, or approval workflow was added. The validator, content version, and review date are the maintenance tools.
