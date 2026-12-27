import assert from "node:assert/strict";
import test from "node:test";
import { createAlgoLfuCache } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createAlgoLfuCache();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
