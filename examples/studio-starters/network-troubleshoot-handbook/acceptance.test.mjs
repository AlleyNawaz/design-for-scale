import assert from "node:assert/strict";
import test from "node:test";
import { createNetworkTroubleshootHandbook } from "./starter.mjs";

test("publishes valid input", () => {
  const app = createNetworkTroubleshootHandbook();
  const result = app.run({ id: "ok-1", prefix: "192.0.2.0/24", valid: true });
  assert.equal(result.ok, true);
  assert.equal(result.id, "ok-1");
});

test("rejects invalid input", () => {
  const app = createNetworkTroubleshootHandbook();
  const result = app.run({ id: "bad-1", prefix: "192.0.2.0/24", valid: false });
  assert.equal(result.ok, false);
});

test("keeps a trace", () => {
  const app = createNetworkTroubleshootHandbook();
  const result = app.run({ id: "ok-1", prefix: "192.0.2.0/24", valid: true });
  assert.ok(Array.isArray(result.trace) && result.trace.length > 0);
});
