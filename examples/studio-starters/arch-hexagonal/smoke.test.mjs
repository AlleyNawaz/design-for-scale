import assert from "node:assert/strict";
import test from "node:test";
import { createArchHexagonal } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createArchHexagonal();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
