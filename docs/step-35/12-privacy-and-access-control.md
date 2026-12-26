# 12 Privacy and Access Control

- Date: 2026-12-26

## Rules

Least privilege. Private teams, private submissions, unpublished reviews, personal information, and moderation records stay closed to unauthorized actors.

Local collaboration notes stay in this browser under `dfs-collaboration-v1`. Clearing local data from the error boundary also clears that key.

## Tests

Isolated repository tests cover:

- Private profile denial
- Public profile without email
- Membership-list visibility
- Private team denial, including anonymous access
- Search that omits private team text
- Unreleased review denial
- Moderation-record denial

Live database RLS in `0002_collaborative_learning.sql` is written to match these rules. It is unapplied.

Account deletion, blocking, and retention policies are specified for the future backend. They are not live because accounts are not live.
