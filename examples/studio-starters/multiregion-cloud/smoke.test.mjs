import assert from "node:assert/strict";
import test from "node:test";
import { createMultiregionCloud } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMultiregionCloud();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
