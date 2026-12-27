import assert from "node:assert/strict";
import test from "node:test";
import { createLinuxProcessHandbook } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createLinuxProcessHandbook();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
