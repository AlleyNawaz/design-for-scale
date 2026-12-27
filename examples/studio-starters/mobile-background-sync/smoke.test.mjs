import assert from "node:assert/strict";
import test from "node:test";
import { createMobileBackgroundSync } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMobileBackgroundSync();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
