import assert from "node:assert/strict";
import test from "node:test";
import { createBackendRealtimeMessaging } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createBackendRealtimeMessaging();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
