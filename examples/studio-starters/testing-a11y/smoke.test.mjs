import assert from "node:assert/strict";
import test from "node:test";
import { createTestingA11y } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTestingA11y();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
