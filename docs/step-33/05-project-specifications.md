# 05 Project Specifications

- Date: 2026-12-26

Each published project includes functional requirements, non-functional requirements, technical constraints, and acceptance criteria with a verification method.

Examples of measurable checks:

- URL shortener: unsafe schemes rejected, expired code returns 410
- Task store: illegal status rejected by SQLite CHECK, second complete changes zero rows
- Auth service: raw password absent from stored records, refresh reuse revokes the family
- Rate limiter: rejected request does not consume tokens
- Job processor: live lease blocks a second claim
- Notification service: opt-out never calls the mock adapter
- Payment ledger: overdraft posts nothing, replay does not post twice

Vague goals such as "make it scalable" are not used as acceptance criteria.
