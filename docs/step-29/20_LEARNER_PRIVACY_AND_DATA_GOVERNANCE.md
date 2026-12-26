# 20 LEARNER PRIVACY AND DATA GOVERNANCE

- **Date:** 2026-12-26

## Data collected

Local learning records already existed: lesson progress, quiz aggregates, exercise marks, notes, bookmarks.

Step 29 adds, still locally:
- quiz attempt log
- activity log
- goals
- revision marks
- qualifying days
- optional display name
- optional study sessions
- structured path choice

## Why

These records drive progress, recommendations, revision, and goals.

## Where stored

Browser `localStorage` key `dfs-learning-v2`. No analytics are sent to a server in this implementation.

## Access

Anyone with access to the browser profile can read localStorage. There is no backend authorization for these new fields because the SPA is not connected to Postgres.

## Retention and deletion

Records remain until the learner clears site data or uses the error-boundary reset that removes `dfs-learning-v2`. No automatic expiry was added.

## Optional

Session tracking is optional and off by default. Analytics visibility can be turned off. Display name is optional.

## Not claimed

This is not a legal compliance review. No hidden tracking was added. Keystrokes are not stored.
