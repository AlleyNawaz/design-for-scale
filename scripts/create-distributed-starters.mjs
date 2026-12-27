#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const starters = [
  ['ds-message-pass', 'createDsMessagePass', 'message passing'],
  ['ds-lamport-clock', 'createDsLamportClock', 'Lamport clocks'],
  ['ds-vector-clock', 'createDsVectorClock', 'vector clocks'],
  ['ds-leader-election', 'createDsLeaderElection', 'leader election'],
  ['ds-raft-engine', 'createDsRaftEngine', 'Raft'],
  ['ds-paxos-lab', 'createDsPaxosLab', 'Paxos'],
  ['ds-replicated-kv', 'createDsReplicatedKv', 'replicated key-value store'],
  ['ds-consistent-hash', 'createDsConsistentHash', 'consistent hashing'],
  ['ds-lock-manager', 'createDsLockManager', 'distributed lock'],
  ['ds-twopc', 'createDsTwoPc', 'two-phase commit'],
  ['ds-saga-order', 'createDsSagaOrder', 'saga'],
  ['ds-crdt-counter', 'createDsCrdtCounter', 'CRDT counter'],
  ['ds-crdt-set', 'createDsCrdtSet', 'CRDT set'],
  ['ds-failure-inject', 'createDsFailureInject', 'failure injection'],
  ['ds-multiregion', 'createDsMultiregion', 'multi-region'],
  ['ds-job-system', 'createDsJobSystem', 'job processing'],
  ['ds-idempotent-msg', 'createDsIdempotentMsg', 'idempotent messages'],
  ['ds-event-log', 'createDsEventLog', 'event log'],
  ['ds-service-discovery', 'createDsServiceDiscovery', 'service discovery'],
  ['ds-failure-report', 'createDsFailureReport', 'failure analysis'],
];

for (const [folder, exportName, topic] of starters) {
  const dir = join('examples/studio-starters', folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'starter.mjs'),
    `/** Educational starter. You implement ${exportName}. This simulates ${topic} in one process. It is not a real multi-node deployment. */\nexport function ${exportName}() {\n  return {\n    run() {\n      throw new Error('NOT_IMPLEMENTED: run');\n    },\n    inspect() {\n      throw new Error('NOT_IMPLEMENTED: inspect');\n    },\n  };\n}\n`,
  );
  writeFileSync(
    join(dir, 'smoke.test.mjs'),
    `import assert from "node:assert/strict";\nimport test from "node:test";\nimport { ${exportName} } from "./starter.mjs";\n\ntest("starter factory returns run and inspect", () => {\n  const app = ${exportName}();\n  assert.equal(typeof app.run, "function");\n  assert.equal(typeof app.inspect, "function");\n});\n`,
  );
  writeFileSync(
    join(dir, 'acceptance.test.mjs'),
    `import assert from "node:assert/strict";\nimport test from "node:test";\nimport { ${exportName} } from "./starter.mjs";\n\ntest("publishes valid input", () => {\n  const app = ${exportName}();\n  const result = app.run({ id: "ok-1", valid: true });\n  assert.equal(result.ok, true);\n  assert.equal(result.id, "ok-1");\n});\n\ntest("rejects invalid input", () => {\n  const app = ${exportName}();\n  const result = app.run({ id: "bad-1", valid: false });\n  assert.equal(result.ok, false);\n});\n\ntest("keeps a trace", () => {\n  const app = ${exportName}();\n  const result = app.run({ id: "ok-1", valid: true });\n  assert.ok(Array.isArray(result.trace) && result.trace.length > 0);\n});\n`,
  );
  writeFileSync(
    join(dir, 'README.md'),
    `# ${folder}\n\nEducational starter for Design for Scale. Implement \`${exportName}\` so \`run\` and \`inspect\` validate input, publish a deterministic result, and keep a trace.\n\nThis is a single-process teaching model. It does not deploy a real cluster or contact a network.\n`,
  );
}

console.log(`created ${starters.length} distributed starters`);
