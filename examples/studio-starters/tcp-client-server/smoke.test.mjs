import assert from "node:assert/strict";
import test from "node:test";
import { createTcpClientServer } from "./starter.mjs";

test("starter factory returns run and inspect", () => {
  const app = createTcpClientServer();
  assert.equal(typeof app.run, "function");
  assert.equal(typeof app.inspect, "function");
});
