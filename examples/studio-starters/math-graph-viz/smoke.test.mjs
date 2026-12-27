import assert from "node:assert/strict";
import test from "node:test";
import { createMathGraphViz } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMathGraphViz();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
