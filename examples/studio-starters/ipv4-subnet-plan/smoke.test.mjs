import assert from "node:assert/strict";
import test from "node:test";
import { createIpv4SubnetPlan } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createIpv4SubnetPlan();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
