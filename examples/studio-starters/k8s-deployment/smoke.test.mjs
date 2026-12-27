import assert from "node:assert/strict";
import test from "node:test";
import { createK8sDeployment } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createK8sDeployment();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
