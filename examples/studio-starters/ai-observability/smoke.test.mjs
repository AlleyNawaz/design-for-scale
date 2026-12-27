import assert from "node:assert/strict";
import test from "node:test";
import { createAiObservability } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createAiObservability();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
