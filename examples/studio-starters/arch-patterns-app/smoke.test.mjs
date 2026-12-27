import assert from "node:assert/strict";
import test from "node:test";
import { createArchPatternsApp } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createArchPatternsApp();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
