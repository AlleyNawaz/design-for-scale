import assert from "node:assert/strict";
import test from "node:test";
import { createDsSagaOrder } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createDsSagaOrder();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
