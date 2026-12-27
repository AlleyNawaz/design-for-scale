import assert from "node:assert/strict";
import test from "node:test";
import { createAlgoShortestPath } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createAlgoShortestPath();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
