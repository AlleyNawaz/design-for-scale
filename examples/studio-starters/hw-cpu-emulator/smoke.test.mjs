import assert from "node:assert/strict";
import test from "node:test";
import { createHwCpuEmulator } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createHwCpuEmulator();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
