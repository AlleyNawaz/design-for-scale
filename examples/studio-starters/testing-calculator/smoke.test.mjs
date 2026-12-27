import assert from "node:assert/strict";
import test from "node:test";
import { createTestingCalculator } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTestingCalculator();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
