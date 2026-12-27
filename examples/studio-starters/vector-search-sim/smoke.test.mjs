import assert from "node:assert/strict";
import test from "node:test";
import { createVectorSearchSim } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createVectorSearchSim();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
