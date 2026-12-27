import assert from "node:assert/strict";
import test from "node:test";
import { createConcurrencyScheduler } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createConcurrencyScheduler();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
