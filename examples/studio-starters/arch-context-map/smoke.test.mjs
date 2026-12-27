import assert from "node:assert/strict";
import test from "node:test";
import { createArchContextMap } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createArchContextMap();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
