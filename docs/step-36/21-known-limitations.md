# 21 Known Limitations

- Date: 2026-12-26

- Accounts, live database apply, and cross-device sync are unwired.
- The SPA stores the workspace in this browser only.
- Shared-device isolation cannot be proven without accounts.
- `0003_knowledge_workspace.sql` is unapplied.
- The isolated repository is a test contract, not live persistence.
- CSV import is not implemented. JSON import is implemented.
- External URL content is not fetched or verified.
- Saved code is not executed.
- SM-2 schedules revisits. It does not guarantee retention.
- Difficult maps to SM-2 quality 3, so it advances the interval with a lower ease.
- Topic-note editing in the workspace is still done from the topic page.
- Connections currently link notes to notes in the UI.
- Collection rename and description save on change, without a separate confirm step.
- Live browser QA, screen-reader QA, and large-collection load tests were not run.
- Publication remains 135 of 160 lessons.
