import assert from "node:assert/strict";
import test from "node:test";
import { createGamePerfAnalyzer } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createGamePerfAnalyzer();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
