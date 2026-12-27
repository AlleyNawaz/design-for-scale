import assert from "node:assert/strict";
import test from "node:test";
import { createAnsibleConfig } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createAnsibleConfig();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
