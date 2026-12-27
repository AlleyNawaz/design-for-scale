import assert from "node:assert/strict";
import test from "node:test";
import { createBytecodeVm } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createBytecodeVm();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
