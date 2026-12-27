import assert from "node:assert/strict";
import test from "node:test";
import { createDistributedSecReview } from "./starter.mjs";

test("publishes valid input", () => {
  const app = createDistributedSecReview();
  const result = app.run({ id: "ok-1", tenant: "shop", valid: true });
  assert.equal(result.ok, true);
  assert.equal(result.id, "ok-1");
});

test("rejects invalid input", () => {
  const app = createDistributedSecReview();
  const result = app.run({ id: "bad-1", tenant: "shop", valid: false });
  assert.equal(result.ok, false);
});

test("keeps a trace", () => {
  const app = createDistributedSecReview();
  const result = app.run({ id: "ok-1", tenant: "shop", valid: true });
  assert.ok(Array.isArray(result.trace) && result.trace.length > 0);
});
