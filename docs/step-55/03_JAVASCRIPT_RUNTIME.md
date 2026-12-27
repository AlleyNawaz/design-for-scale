# Step 55 JavaScript Runtime

## Module

The JavaScript runtime module covers execution contexts, the call stack, lexical environments, scope, closures, hoisting, prototypes, objects, the event loop, microtasks, macrotasks, Promises, async and await, error propagation, garbage collection, memory, modules, dynamic imports, iterators, generators, typed arrays, Web Workers, shared memory concepts, and engine optimization.

The module explains that asynchronous work is scheduled. It does not create a second main-thread stack that interrupts the current function. Promise reactions run as microtasks before the next timer callback. await pauses an async function and schedules its continuation as a Promise job.

## Laboratories

- JavaScript execution context explorer: pushes and pops a teaching context stack.
- Call stack visualizer: reports overflow at a bounded depth of six frames.
- Event loop simulator: drains a finite microtask queue before one macrotask.
- Promise scheduling simulator: orders sync work, then callbacks, then timers.
- Closure and scope explorer: shows a captured outer binding after the outer return.
- Garbage collection educational simulator: marks reachable objects and sweeps the rest.
- Web Worker communication simulator: queues or replies to a message.

These laboratories show order and reachability. They do not execute learner JavaScript on the host. The worker model does not start a real thread.

## Limits

The garbage collector is a small mark-and-sweep teaching heap. It is not a V8 heap snapshot. Shared memory is named in the module and is unused in the worker laboratory.
