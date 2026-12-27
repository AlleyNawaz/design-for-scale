import assert from "node:assert/strict";
import test from "node:test";
import { createRoboticsPickPlace } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createRoboticsPickPlace();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
