import assert from "node:assert/strict";
import test from "node:test";
import { createTokenizer } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTokenizer();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
