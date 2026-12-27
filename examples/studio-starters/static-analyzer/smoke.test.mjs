import assert from "node:assert/strict";
import test from "node:test";
import { createStaticAnalyzer } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createStaticAnalyzer();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
