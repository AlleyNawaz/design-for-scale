# 04 Branching and Collaboration

- Date: 2026-12-26

## Workflows compared

The hub briefing and `LES-052` compare:

- Trunk-based development: short-lived branches, frequent integration, CI on main, feature flags when needed.
- GitHub Flow: main stays deployable; branch, pull request, review, merge, deploy.
- Git Flow: long-lived develop, release, and hotfix branches. Useful for some versioned release lines. Often extra merge cost for a continuously deployed web service.

No workflow is taught as a universal default.

## Team safety

The briefing covers feature, bug-fix, release, and hotfix branches, branch naming, protected main, review requirements, and conflict continuation. Multiple engineers can share a repository when branches stay small, main stays protected, and shared history is not rewritten.

## Exercises and simulation

- `prc-ex-branch-workflow`
- `prc-ex-github-flow`
- `prc-sim-merge-conflict`

The conflict simulation shows sample conflict markers. Resolving them does not edit a real file or complete a real merge.
