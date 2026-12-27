import assert from "node:assert/strict";
import test from "node:test";
import { createRoboticsRos2 } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createRoboticsRos2();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
