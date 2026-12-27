import assert from "node:assert/strict";
import test from "node:test";
import { createHwMemoryHierarchy } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createHwMemoryHierarchy();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
