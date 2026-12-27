import assert from "node:assert/strict";
import test from "node:test";
import { createHwInterruptDma } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createHwInterruptDma();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
