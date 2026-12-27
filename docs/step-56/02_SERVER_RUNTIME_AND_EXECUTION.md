# Step 56 Server Runtime and Execution Models

## Module

The runtime module covers process-based servers, thread-based servers, event-driven servers, single-threaded event loops, multi-threaded execution, asynchronous I/O, blocking and non-blocking operations, concurrency, parallelism, worker pools, connection handling, resource management, runtime memory, garbage collection, and backpressure.

The module compares Node.js, Java, Go, CPython, and Rust execution models:

- Node.js runs JavaScript on a single-threaded event loop, with a thread pool for some filesystem and crypto work. A blocking CPU loop stalls other connections on that isolate.
- Java servers often use a thread per request or a virtual-thread model. A blocking JDBC call occupies a thread until the database answers.
- Go schedules goroutines on OS threads and can wait on many connections.
- CPython has a global interpreter lock, so CPU-bound Python work does not gain parallelism from threads alone.
- A Rust async runtime such as Tokio stalls in the same class of way when a task blocks the reactor.

The module treats a runtime comparison as a trade-off discussion. It does not publish invented throughput figures.

## Example

A Node handler that hashes many passwords on the event loop delays other requests. Moving that work to a worker thread or a dedicated process protects latency. A Java thread pool that waits on a slow database can exhaust threads and then refuse new work.

## Laboratories

The route does not add a dedicated runtime laboratory. Runtime stalls appear in the request timeout laboratory and in the latency diagnosis exercise. Related Question Bank items include `wb-0045`, `pl-0045`, and `pl-0046`.

## Limits

The laboratories do not start host worker threads, open host sockets, or measure a real runtime. LES-037 remains the published concurrency lesson.
