import assert from "node:assert/strict";
import test from "node:test";
import { createFrontendContentPlatform } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createFrontendContentPlatform();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
