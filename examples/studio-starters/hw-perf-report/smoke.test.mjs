import assert from "node:assert/strict";
import test from "node:test";
import { createHwPerfReport } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createHwPerfReport();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
