import assert from "node:assert/strict";
import test from "node:test";
import { createArchStrangler } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createArchStrangler();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
