import assert from "node:assert/strict";
import test from "node:test";
import { createDsTwoPc } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createDsTwoPc();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
