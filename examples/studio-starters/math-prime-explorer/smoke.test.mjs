import assert from "node:assert/strict";
import test from "node:test";
import { createMathPrimeExplorer } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMathPrimeExplorer();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
