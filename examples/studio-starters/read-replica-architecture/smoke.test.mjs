import assert from "node:assert/strict";
import test from "node:test";
import { createReadReplicaArchitecture } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createReadReplicaArchitecture();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
