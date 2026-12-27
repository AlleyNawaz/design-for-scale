# 13 Resilience and Recovery

`compareResilience` compares timeout, retry limit, backoff, jitter, circuit breaker, and bulkhead choices.

The Simulate Resilience panel exposes retry limit. The comparison uses documented defaults for the other strategy flags.

The lab shows that immediate retries increase load on a sick dependency. A circuit breaker fails fast. A bulkhead isolates pool exhaustion.

Recovery in the failure lab means the injected fault is removed and the same request is replayed.
