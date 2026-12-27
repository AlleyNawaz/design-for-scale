import assert from "node:assert/strict";
import test from "node:test";
import { createAnalyticsWorkload } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createAnalyticsWorkload();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
