import assert from "node:assert/strict";
import test from "node:test";
import { createTestingDataUtil } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTestingDataUtil();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
