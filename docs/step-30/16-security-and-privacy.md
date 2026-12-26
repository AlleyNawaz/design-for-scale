# 16 Security and Privacy

- **Date:** 2026-12-26

## Findings

- Correct answers for scored practice live in client modules. A determined learner can read them. This is a local-first limitation, not a protected exam.
- Scores are computed in the browser and stored locally. There is no server score to tamper with across accounts because accounts are not live.
- Unpublished structured lessons remain unavailable through the existing lesson loader. Applied questions in the practice catalog are filtered to `published`.
- Assessment history is stored in the same browser key as other learning progress. It is not sent to an analytics vendor by this feature.
- Learner code is not executed.
- No admin mutation API was added.

## Ownership

Because there is no login, ownership is device-local. One browser profile cannot see another profile's `localStorage`. This is not multi-user isolation.

## Data minimization

Stored assessment data is question ids, correctness, timestamps, scores, hint counts, design drafts, and coding drafts. No extra personal profile fields were added for assessment.
