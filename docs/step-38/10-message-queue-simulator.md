# 10 Message Queue Simulator

`simulateQueue` models producer rate, consumers, processing time, partitions, retries, capacity, consumer crash, and duplicate delivery after a failed acknowledgement.

The Simulate Queue panel exposes producer rate, consumer count, and partition count.

Useful consumers are capped by partition count. Extra consumers in one group stay idle.

The lab teaches at-least-once delivery and the need for idempotent consumers. It does not claim exactly-once processing.
