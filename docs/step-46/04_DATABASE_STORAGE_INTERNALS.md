# Database Storage Internals

Storage teaching combines `LES-059`, `LES-061`, the storage course module, and a labeled laboratory.

## Concepts taught

The storage module covers pages, slotted records, heap files, free space, buffer pools, WAL, checkpoints, crash recovery, row versus column layout, LSM ideas from the published lesson, and the difference between PostgreSQL heap storage and InnoDB clustered storage.

Page sizes are described as product defaults, not universal laws. The laboratory uses a 256-byte teaching page and says that size is not a PostgreSQL or InnoDB default.

## Laboratory behavior

`buildSlottedPage` places a header and slots, then places record payloads from the end of the page. The UI shows slot offsets, lengths, free bytes, and a deleted slot marker.

The WAL model supports write, commit, checkpoint, and crash recovery. The tested scenario commits balance 80, checkpoints, writes an uncommitted balance 10, then recovers the committed value.

## What the laboratory is not

It is not a buffer-pool replacement visualizer, a free-space map, or a real disk engine. Those topics are explained in the module and published lessons.

## Test

`lays out a slotted page and recovers committed WAL after a crash` passed in `database-engineering.test.ts`.
