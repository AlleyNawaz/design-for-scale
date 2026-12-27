# Concurrency and Memory Models

Language concurrency is taught beside Step 45 processes, threads, and locks.

## Course topics

Threads, processes, asynchronous programming, coroutines, fibers, event loops, futures, promises, actors, message passing, shared memory, locks, mutexes, semaphores, atomics, race conditions, deadlocks, memory ordering, happens-before, data races, language memory models, and structured concurrency.

Comparisons cover Java, Go, Rust, Python, and JavaScript at the level of documented models. The course does not claim one implementation is the language.

## Lab H

`simulateConcurrency` uses a deterministic schedule.

- Race mode ends at counter `1`
- Lock, atomic, message, and async modes end at counter `2`

The lab shows each step, the actor, the action, and the counter. It states that the schedule is a teaching simulation, not real concurrent execution.

## Limits

One passing schedule does not prove a program is race-free. The lab does not start host threads.
