import assert from "node:assert/strict";
import test from "node:test";
import { createMathSetOps } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMathSetOps();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
