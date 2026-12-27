import assert from "node:assert/strict";
import test from "node:test";
import { createK8sNetworking } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createK8sNetworking();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
