# 11 ACCOUNT LIFECYCLE AND USER DATA

ON DELETE CASCADE on auth.users(id) across all 5 tables ensures clean account deletion without orphaned records. Profile visibility defaults to private.

- **Date:** 2026-12-26
- **Branch:** `main` (local commits only, not pushed)
