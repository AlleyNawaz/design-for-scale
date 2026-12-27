import assert from "node:assert/strict";
import test from "node:test";
import { createIrInvestigation } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createIrInvestigation();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
