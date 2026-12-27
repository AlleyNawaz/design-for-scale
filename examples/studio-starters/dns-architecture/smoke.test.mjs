import assert from "node:assert/strict";
import test from "node:test";
import { createDnsArchitecture } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createDnsArchitecture();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
