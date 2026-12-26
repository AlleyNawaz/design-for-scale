# 20 Performance and Reliability

- Date: 2026-12-26

Notes are paginated at 12 items. Recent updates show the latest 20 records. Search scans the local workspace.

Save failures keep the previous in-memory workspace and show an error. Bookmark notes save on an explicit action rather than every keystroke.

A `storage` listener reloads the workspace if another tab writes `dfs-knowledge-v1`. Same-tab concurrent edits are last-write-wins.

No load test against thousands of records was run. Local arrays are appropriate for a personal browser workspace. Cross-device conflict resolution is unavailable because sync is unwired.
