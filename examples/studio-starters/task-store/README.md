# Task store starter

Starter scaffold for `stu-task-store`.

Requires Node.js 22 or newer and the `sqlite3` command-line tool.

```bash
node --test examples/studio-starters/task-store/smoke.test.mjs
node --test examples/studio-starters/task-store/acceptance.test.mjs
```

Smoke tests prove the schema and CHECK constraint. Acceptance tests fail until you implement create, list, and conditional complete.

Bind caller text as SQL values. Do not concatenate titles into SQL. The educational store is a local SQLite file.
