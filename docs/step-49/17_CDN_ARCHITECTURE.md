# Content Delivery Networks and Internet Infrastructure

The Traffic section includes a CDN request journey.

## Lab behavior

- DNS selects a teaching edge
- A cache hit is served by the edge and does not contact the origin
- A private cache key bypasses the shared cache
- A failed near edge fails over, and a cached DNS answer can delay that change until TTL expires

The lab states that it is not a real CDN provider and does not fetch a URL.

## Limits

Anycast, geo-routing, and multi-CDN design are explained in modules and cases. The journey is a deterministic teaching model.
