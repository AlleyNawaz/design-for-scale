# Known Limitations

- No real PostgreSQL, MySQL, Redis, or distributed database execution
- SQL evaluator is a labeled subset
- Course modules are concise and do not replace published lessons
- SQL results render as JSON text
- No schema editor or query history
- Query plan lab covers one fixture lookup, not arbitrary SQL plans or joins
- MVCC UI is a guided writer and reader, not a free-form session console
- Replication UI uses a fixed lag of 2 ticks and does not expose semi-sync
- Sharding UI does not accept a custom shard key or edit a consistent-hash ring
- Schema design prompts are not auto-graded
- Studio briefs use a shared template and incomplete starters
- New sourced cases cover PostgreSQL MVCC docs, InnoDB multi-versioning docs, and Redis persistence docs only
- Database lab progress is not merged into dashboard mastery
- Account sync is blocked
- Live browser, keyboard, screen-reader, and mobile QA were not run
- Mobile navigation has no dedicated Database slot
