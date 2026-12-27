# Threads and Multithreading

## Coverage

The thread module explains process versus thread, user-level and kernel-level threads, thread stacks, shared heap and file descriptors, thread-local storage, pools, creation cost, contention, and cancellation.

The process simulator adds a thread to a process and states that sibling threads share the heap while other processes do not.

## Limits

The simulator is deterministic and single-threaded in the browser. It does not run real parallel threads. Thread pools are taught in the module and the Studio synchronization project, not as a live worker runtime.
