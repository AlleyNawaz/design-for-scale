import assert from "node:assert/strict";
import test from "node:test";
import { createDsMultiregion } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createDsMultiregion();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
