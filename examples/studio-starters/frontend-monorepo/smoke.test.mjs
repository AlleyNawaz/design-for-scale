import assert from "node:assert/strict";
import test from "node:test";
import { createFrontendMonorepo } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createFrontendMonorepo();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
