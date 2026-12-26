# 07 Advanced Content Quality

- Date: 2026-12-26
- Status: partially improved

## What already had advanced depth

Sampled advanced lessons that already include internals, failure modes, and trade-offs:

- `LES-060` indexes
- `LES-061` LSM storage
- `LES-062` MVCC and isolation
- `LES-063` pooling, sharding, PITR
- `LES-120` delivery semantics
- `LES-038` deadlocks

## Advanced corrections and additions

- Replication now distinguishes async, configured sync, and semi-sync behavior.
- CAP and PACELC now separate teaching labels from tunable product settings.
- Consensus now states the majority and partition availability cost.
- Sagas now state that compensation is a new action, not a magic rollback.
- Outbox and messaging lessons keep the at-least-once plus idempotent consumer model.
- Crypto keeps AEAD nonce rules and now explains password salts.

## Distinctions kept

The revised lessons distinguish:

- Conceptual explanations
- Simplified models such as strict quorum overlap
- Actual implementation behavior such as PostgreSQL `remote_apply`
- Production considerations such as fencing, restore drills, and secret handling

## Remaining advanced gaps

- `LES-093` locks and fencing, `LES-095` resilience, and several cloud or security lessons remain mechanically short.
- Canonical advanced case studies `LES-133` through `LES-157` remain unpublished.
- One diagram per advanced lesson is often a comparison table. That is useful, and it is not always enough for a long failure-mode topic.
