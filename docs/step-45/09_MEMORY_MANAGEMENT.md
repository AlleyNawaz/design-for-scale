# Memory Management

## Coverage

The memory module covers physical and virtual memory, address spaces, stack and heap, static and dynamic allocation, internal and external fragmentation, protection, mapping, shared memory, leaks, and conceptual defensive notes on memory corruption.

`LES-040` remains the published virtual-memory lesson. `LES-016` remains the language stack, heap, and garbage-collection lesson.

## Laboratory

The memory section shows first-fit placement of 6 units at offset 8 when free holes are 0-4 and 8-18. A request larger than every hole is rejected. The message states that external fragmentation can leave enough total free space without one large enough hole.

The model is a teaching free list, not a kernel allocator.
