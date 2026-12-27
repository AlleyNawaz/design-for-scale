# Concurrency and Parallelism

## Coverage

The concurrency module separates concurrency from parallelism and explains races, critical sections, atomics, mutexes, semaphores, read-write locks, condition variables, barriers, spinlocks, memory visibility, and lock-free versus wait-free ideas. It states that these primitives are not interchangeable.

## Laboratory

Learners can toggle mutex protection on a shared counter, toggle lock ordering for dining philosophers, and choose a reader-writer policy.

Verified results:

- Unlocked counter after 4 increments: 2.
- Mutex-protected counter: 4.
- Naive dining philosophers deadlock.
- Lock ordering does not deadlock.
- Two readers may share when no writer is waiting. A waiting writer under the shared-reader policy leaves zero active readers in the teaching run.

The interleaving is chosen for teaching. It is not real parallel execution.
