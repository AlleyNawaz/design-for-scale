# 05 Request Flow Simulator

`simulateRequest` walks the active blueprint from a client or entry node.

The learner can inspect each hop: component, protocol, outcome, reason, hop latency, and cumulative latency.

The model covers CDN and cache hits or misses, gateway authentication, unindexed database lookups, timeouts, and a single retry when a retry budget exists.

Cache and CDN hits use a hash of the request id, so the same inputs replay the same path.

The simulator follows one primary branch at each hop. Parallel fan-out is explained in the latency panel rather than drawn as a full distributed trace.

This is an educational request trace, not a packet capture.
