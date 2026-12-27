# I/O and Device Management

## Coverage

The I/O module covers drivers, interrupt-driven I/O, polling, DMA, blocking and non-blocking I/O, synchronous and asynchronous I/O, `select`, `poll`, `epoll`, event loops, buffering, and zero-copy and `io_uring` fundamentals.

`LES-011` remains the published interrupt and DMA lesson.

## Laboratory

Learners choose blocking, non-blocking, poll, or event-loop behavior and whether the teaching descriptor is ready.

- Non-blocking and not ready returns `EAGAIN`.
- Blocking and not ready waits.
- Poll and event models report readiness without calling the host kernel.

The laboratory does not open real devices.
