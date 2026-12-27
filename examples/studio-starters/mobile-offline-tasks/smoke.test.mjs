import assert from "node:assert/strict";
import test from "node:test";
import { createMobileOfflineTasks } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMobileOfflineTasks();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
