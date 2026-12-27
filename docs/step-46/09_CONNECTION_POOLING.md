# Connection Pooling

## Teaching

The pooling module explains connection cost, pool maximum, idle connections, timeouts, leaks, exhaustion, transaction-aware connections, application pools, and PgBouncer-style proxies. It tells learners to separate pool wait from database CPU.

## Simulator

`simulateConnectionPool` takes pool size, database max connections, acquire timeout, and requests with arrival time and hold ticks.

Behavior:

- Effective pool is the smaller of pool size and max connections
- Requests wait in arrival order
- A waiter times out after the acquire timeout
- The note says when the pool was capped by the database limit

The UI uses a database limit of 4, an acquire timeout of 2 ticks, and three requests that arrive together and hold connections for 5, 5, and 1 ticks. The learner changes pool size.

The tested case with pool size 20 and max connections 2 times out `r3` and completes `r1` and `r2`.

## Limits

The model is a tick simulation. It does not open real database connections or run PgBouncer.
