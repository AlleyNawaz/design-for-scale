import assert from "node:assert/strict";
import test from "node:test";
import { createEcommerceThreatModel } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createEcommerceThreatModel();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
