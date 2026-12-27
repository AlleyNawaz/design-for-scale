import assert from "node:assert/strict";
import test from "node:test";
import { createDsReplicatedKv } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createDsReplicatedKv();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
