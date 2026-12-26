# 16 PERSONALIZATION PREFERENCES

- **Date:** 2026-12-26

## Preferences stored in `dfs-learning-v2`

- `displayName`
- `sessionTrackingEnabled` default false
- `showAnalytics` default true
- `activeStructuredPathId`
- existing `activePathId` and `dailyGoalMinutes`

Theme remains in the existing theme provider.

## Anonymous persistence

There is no account switcher. Preferences live in the same browser store as progress. Account isolation across signed-in users cannot be demonstrated until Step 28 auth is wired.

Learners can clear data through the existing error-boundary reset, which still removes `dfs-learning-v2`.
