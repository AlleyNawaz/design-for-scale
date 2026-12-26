# 04 Technical Accuracy Audit

- Date: 2026-12-26
- Method: sampled review of high-risk published lessons, plus targeted corrections
- This is not a claim that every published lesson was re-read line by line

## Priority topics reviewed

| Topic | Lesson | Finding | Action |
| --- | --- | --- | --- |
| Caching | LES-080 | Accurate production tips, thin beginner mechanism | Added hit, miss, TTL, eviction, invalidation, and staleness |
| Replication | LES-088 | Said sync replication waits for ALL followers | Corrected to a configured synchronous set |
| CAP and PACELC | LES-089 | Already rejected pick-two slogans | Added clearer model vs tunable-config distinction |
| ACID, isolation, MVCC | LES-062 | Strong sampled lesson | Kept, and replaced unpublished related link |
| Indexing | LES-060 | Strong sampled lesson | Added related links to query lifecycle and scaling |
| Sharding and PITR | LES-063 | Sampled and already careful | No rewrite |
| Idempotency and webhooks | LES-086 | Title promised idempotency keys, body focused on webhooks | Added idempotency-key mechanism |
| Message delivery | LES-119, LES-120 | LES-120 already covered delivery semantics | Added broker-level delivery warning to LES-119 |
| TCP | LES-070 | Accurate but short | Added reliability, flow, and congestion distinction |
| UDP and QUIC | LES-071 | Title claimed verified UDP example while flag was false | Executed the example and corrected metadata |
| TLS and HTTP | LES-072 | Sampled, 3 mechanics already present | Left structurally intact |
| Authn and authz | LES-082 | Strong sampled lesson | Added beginner distinction and JWT readability |
| Cryptography | LES-115 | Accurate primitives table, thin salt explanation | Added encoding vs hashing vs encryption and salt |
| Threat modeling | LES-114 | Short | Added CIA and STRIDE teaching paragraph |
| Injection defenses | LES-116 | Short | Added SQLi and XSS mechanism paragraph |
| Concurrency and deadlocks | LES-038 | Sampled and already useful | No rewrite |
| Consensus | LES-092 | Short | Added majority and partition availability cost |
| Clocks | LES-091 | Short | Added wall-clock ordering warning |
| Sagas and outbox | LES-094 | Short | Added compensation limitation |
| Load balancing | LES-074 | Short | Added L4 vs L7 and health-check fit |
| Observability and SLOs | LES-110 | Short on vocabulary | Added latency, throughput, availability distinction |
| Partial failure | LES-087 | Short | Added unknown-outcome retry rule |
| Disaster recovery | LES-063, LES-113 | Sampled LES-063 | No rewrite of PITR claims |

## Corrections made

1. `LES-088`: synchronous replication waits for the configured synchronous standbys, not automatically every replica.
2. `LES-071`: UDP example title no longer claims verification unless the flag is true. The example was executed on Node.js 26.15.1 and printed `received datagram: ping-udp`.
3. `LES-086`: idempotency is taught as stored keys and replay-safe writes, not only as webhook HMAC.
4. Curriculum explorer no longer claims that all 135 lessons have verified code outputs.

## Simplifications that remain labeled as teaching models

- `W + R > N` overlap is taught as a strict-quorum model. The lesson already notes sloppy quorums and LWW limits.
- PACELC product labels are defaults. The revised `LES-089` tells learners to name the actual setting.
- Singleflight is a real coalescing pattern. It does not replace TTL, invalidation, or bounded cache size.

## Sources checked for this audit

These URLs returned HTTP 200 on 2026-12-26:

- RFC 9111 HTTP Caching: https://www.rfc-editor.org/rfc/rfc9111.html
- MDN HTTP Caching: https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching
- PostgreSQL streaming replication: https://www.postgresql.org/docs/current/warm-standby.html
- RFC 9000 QUIC: https://datatracker.ietf.org/doc/html/rfc9000
- RFC 9293 TCP: https://datatracker.ietf.org/doc/html/rfc9293
- Kafka documentation: https://kafka.apache.org/documentation/
- Stripe webhook signatures: https://docs.stripe.com/webhooks/signature
- Node.js crypto.timingSafeEqual: https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b
- Dynamo paper PDF: https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf

No citations were invented. Lessons still need to remain understandable without leaving the app.

## Remaining accuracy work

Forty-two published lessons still have fewer than 3 mechanics paragraphs. They passed schema validation. They were not all rewritten in this milestone. Sampled high-risk topics were prioritized.
