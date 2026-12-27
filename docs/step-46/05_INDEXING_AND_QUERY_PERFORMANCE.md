# Indexing and Query Performance

Indexing teaching reuses `LES-060` and adds a mutable B+ tree laboratory.

## Concepts taught

The index module covers full scans, primary and secondary indexes, clustered versus heap lookup, composite and covering indexes, unique, partial, and expression indexes, B-tree and B+ tree behavior, hash, bitmap, inverted, spatial, and vector indexes, selectivity, cardinality, write amplification, and cases where an extra index hurts.

## B+ tree engine

The teaching tree has order 4. Maximum keys per node is 3. Insert, search, delete, height, leaf-key walk, and invariant checks are implemented in `engines.ts`.

The UI starts with keys 10, 20, and 30. Learners can insert, search, delete, and reset. Search shows the node path. The tree is an educational index model, not a database catalog.

## Existing lab

The older `btree-acid` lab remains available and is linked from the Learn section. It is a fixed search picture. The new laboratory is the mutable tree.

## Test

The engine test inserts eight keys, checks invariants, searches, deletes, and confirms a missing delete leaves the leaf list unchanged.
