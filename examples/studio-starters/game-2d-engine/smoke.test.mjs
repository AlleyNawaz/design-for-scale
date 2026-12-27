import assert from "node:assert/strict";
import test from "node:test";
import { createGame2dEngine } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createGame2dEngine();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
