# Step 55 PWA Architecture

## Module

The PWA module covers manifests, service worker lifecycle, offline caching, cache strategies, offline fallbacks, installation, background sync concepts, push concepts, updates, cache invalidation, offline data, PWA limits, and native trade-offs.

A teaching architecture has a shell, a versioned cache, a network fallback, and a visible offline state. It does not claim a store listing or a real push provider.

## Laboratories

- Service Worker lifecycle simulator: moves parsed, installing, installed, activating, and activated. An installed worker waits unless skipWaiting is set.
- Cache strategy comparison: models cache-first, network-first, and stale-while-revalidate for online, offline, cached, and uncached inputs.

These laboratories do not register a service worker on the production origin.

## Related project and case

`stu-frontend-pwa` saves a teaching draft locally and rejects a network-only save while offline. `ecs-frontend-offline-pwa-hypothetical` requires a local source of truth, not only a cached shell.

## Limits

The laboratories do not install an application, send a push, or run background sync. Offline behavior in the teaching models is deterministic fixture logic.
