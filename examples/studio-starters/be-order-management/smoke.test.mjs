import assert from "node:assert/strict";
import test from "node:test";
import { createBackendOrderManagement } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createBackendOrderManagement();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
