import assert from "node:assert/strict";
import test from "node:test";
import { createInventoryReservation } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createInventoryReservation();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
