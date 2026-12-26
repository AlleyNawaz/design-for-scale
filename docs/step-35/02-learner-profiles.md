# 02 Learner Profiles

- Date: 2026-12-26

## Intended profile

A future profile may show display name, username, short introduction, technical interests, skills being developed, optional public portfolio, optional public achievements, and collaboration interests. The owner controls visibility. Email and other account secrets stay off the public profile.

Profiles exist to help learners find collaborators. They are not popularity rankings.

## Current implementation

Live profiles are blocked. There is no login and no profile editor in the SPA.

The unapplied migration `0002_collaborative_learning.sql` extends `user_profiles` with username, bio, interests, skills, and visibility flags. Public reads never include email because email lives in `auth.users`.

`IsolatedMemoryCollaborationRepository.getPublicProfile` returns a public view without email. Private profiles fail closed.

Portfolio entries remain private by default in `dfs-projects-portfolio-v1`. Step 35 does not publish them.

## Privacy rules

- Default visibility is private.
- Public payloads omit email.
- Achievements and portfolio appear only if the owner opts in, after accounts exist.
- Anonymous learners are not given a fake public identity.
