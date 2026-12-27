# Memory Management

The memory module connects language lifetimes to Step 45 virtual memory without treating them as the same layer.

## Covered approaches

- Stack, heap, and static memory
- Allocation and deallocation
- Object lifetime, ownership, borrowing, references, and pointers
- Memory safety, dangling pointers, leaks, use-after-free, double free, and buffer overflows at a conceptual and defensive level
- Comparisons for C, C++, Rust, Java, Go, and managed runtimes

## Teaching heap

`src/domain/language-engineering/memory.ts` allocates objects on a 16-unit heap with first-fit placement. Learners can allocate, root, reference, inspect reachability, sweep, and compact.

Sizes, free units, and fragmentation are teaching units. They are not hardware measurements.

## Fragmentation

Sweep leaves holes. `fragmentedUnits` is free space outside the largest contiguous free run. Compaction slides live objects together and restores one free run. A size-8 allocation can fail after fragmentation and succeed after compaction.

## Limits

The heap is a labeled model. It is not a process allocator and it does not measure RAM.
