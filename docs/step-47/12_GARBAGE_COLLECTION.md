# Garbage Collection

The same memory module and heap lab teach tracing collection.

## Implemented collector

Mark-and-sweep starts from rooted live objects, follows references, and frees unmarked objects. The seeded heap keeps `o1`, `o2`, and `o3` reachable and frees `o4`, `o5`, and `o6`. The unreachable cycle is collected because tracing uses reachability, not reference counts.

## Course coverage

The module also explains reference counting, mark-and-compact, copying collectors, generational collection, incremental collection, concurrent collection, pauses, and fragmentation. Compaction is implemented as a teaching pass. Copying, generational, incremental, and concurrent collectors are explained and are not separate engines.

## Lab G

The Memory section shows allocation, references, roots, reachability, collection, heap usage, and fragmentation. Reset restores the seeded heap.

## Limits

A garbage collector does not prevent every leak. A program can keep a reference it no longer needs. Simulated units are not measured heap bytes.
