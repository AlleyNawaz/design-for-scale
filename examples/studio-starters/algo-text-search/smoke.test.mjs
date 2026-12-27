import assert from "node:assert/strict";
import test from "node:test";
import { createAlgoTextSearch } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createAlgoTextSearch();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
