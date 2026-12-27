import assert from "node:assert/strict";
import test from "node:test";
import { createTestingFuzzParser } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTestingFuzzParser();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
