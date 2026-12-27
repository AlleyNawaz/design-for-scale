import assert from "node:assert/strict";
import test from "node:test";
import { createMobileHabits } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createMobileHabits();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
