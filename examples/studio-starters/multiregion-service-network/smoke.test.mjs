import assert from "node:assert/strict";
import test from "node:test";
import { createMultiregionServiceNetwork } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMultiregionServiceNetwork();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
