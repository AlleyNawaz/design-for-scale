# Step 56 Backend Reliability Engineering

## Module

The reliability module builds on Step 39 and LES-095. It covers timeouts, retries, circuit breakers, bulkheads, rate limiting, load shedding, backpressure, graceful degradation, health checks, readiness checks, liveness checks, graceful shutdown, failure isolation, dependency failures, database outages, queue outages, partial failures, and recovery strategies.

A liveness check asks whether the process should be restarted. A readiness check asks whether the instance should receive traffic. A database ping belongs in readiness. Putting that ping in liveness can restart healthy processes during a database blip.

Retries belong to safe or idempotent operations, with backoff and a bound. A timeout after a write is an unknown outcome.

## Incident pattern

The payment provider slows down. Without a timeout, request threads pile up. With a timeout, unbounded retries, and no breaker, the provider gets a retry storm. The teaching response is a timeout, a bounded retry, a breaker, and a user-visible pending state.

## Laboratories

- Circuit breaker simulator: repeated failures open the teaching breaker.
- Backend load shedding simulator: a low-priority request is shed when in-flight work is at the limit.
- Request timeout simulator: elapsed time beyond the bound fails.

## Limits

The laboratories do not inject failure into a real cluster, payment provider, or database. The SRE route remains the operations reference.
