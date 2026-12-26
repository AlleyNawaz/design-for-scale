// Project 06: Deterministic Fault-Injection Test Harness
export function createSeededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function runFaultHarness({ messages, dropRate = 0.25, dupRate = 0.25, seed = 7 }) {
  const rng = createSeededRng(seed);
  const delivered = [];
  const traces = [];
  for (const m of messages) {
    if (rng() < dropRate) {
      traces.push({ traceId: m.id, event: 'dropped' });
      continue;
    }
    delivered.push(m);
    traces.push({ traceId: m.id, event: 'delivered' });
    if (rng() < dupRate) {
      delivered.push(m);
      traces.push({ traceId: m.id, event: 'duplicated' });
    }
  }
  return { delivered, traces };
}
