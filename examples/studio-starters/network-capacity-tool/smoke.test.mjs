import assert from "node:assert/strict";
import test from "node:test";
import { createNetworkCapacityTool } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createNetworkCapacityTool();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
