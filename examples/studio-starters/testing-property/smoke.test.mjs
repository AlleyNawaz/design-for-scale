import assert from "node:assert/strict";
import test from "node:test";
import { createTestingProperty } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTestingProperty();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
