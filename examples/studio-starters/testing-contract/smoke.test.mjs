import assert from "node:assert/strict";
import test from "node:test";
import { createTestingContract } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTestingContract();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
