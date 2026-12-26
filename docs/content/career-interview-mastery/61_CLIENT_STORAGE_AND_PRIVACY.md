# 61 Client Storage and Privacy Architecture

All Step 23 user records live in browser `localStorage` key `dfs-career-prep-v1`, validated by `CareerPrepStoreSchema` (Zod) on load.
- Zero backend uploads, zero tracking telemetry, zero external API calls.
- Clearing browser storage deletes local drafts; users should export Markdown backups of important resumes.
