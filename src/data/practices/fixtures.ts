export const PRACTICE_FIXTURES: Record<string, string> = {
  'prc-ex-review-pr': `Proposed diff (educational fixture, not a live pull request):

function completeTask(id) {
  const row = db.query("SELECT * FROM tasks WHERE id = '" + id + "'");
  if (!row) {
    return { status: 200, body: { error: "missing" } };
  }
  logger.info("session", req.headers.authorization);
  db.query("UPDATE tasks SET status = 'done' WHERE id = '" + id + "'");
  return { status: 200, body: { id, status: "done" } };
}

Tests: one happy-path complete. No test for a missing id or a second complete call.`,
  'prc-ex-api-spec': `Draft OpenAPI excerpt (educational fixture):

GET /getTasks?offset=0
  no maximum limit
POST /v1/tasks
  success: 200
  errors: { "error": true }
PATCH /v1/tasks/{id}
  missing
Create retry:
  a second POST with the same client request inserts a second task
Proposed compatible change:
  add optional dueAt`,
  'prc-ex-docs-review': `README excerpt (educational fixture):

# task service
just run the app

## source
(the entire server file is pasted here)

## deploy
the last release went fine`,
  'prc-ex-cicd-gates': `Current pipeline (educational fixture):
1. Run a 20-minute browser suite.
2. Lint, but continue if lint fails.
3. Print process.env during debug.
4. Deploy even when tests fail.

Repository CI for comparison, which this exercise does not run:
npm ci, validate:lessons, validate:qbank, validate:assessment, validate:cases,
validate:studio, validate:practices, typecheck, lint, test:examples, test, build, smoke:dist.`,
};
