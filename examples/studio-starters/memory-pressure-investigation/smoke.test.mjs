import assert from "node:assert/strict";
import test from "node:test";
import { createMemoryPressureInvestigation } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMemoryPressureInvestigation();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
