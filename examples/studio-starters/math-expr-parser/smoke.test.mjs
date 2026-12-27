import assert from "node:assert/strict";
import test from "node:test";
import { createMathExprParser } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMathExprParser();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
