import assert from "node:assert/strict";
import test from "node:test";
import { createK8sTroubleshoot } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createK8sTroubleshoot();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
