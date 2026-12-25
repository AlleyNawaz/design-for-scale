import type { CaseStudy } from './types';

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'cs-url-shortener',
    title: 'Global URL Shortener',
    domain: 'Web Infrastructure',
    difficulty: 'beginner',
    summary: 'Generate short unique aliases and serve billions of low-latency redirects with click analytics.',
    presetId: 'url-shortener',
    scaleTargets: { dau: '12M', peakRps: '12.2K/s', sla: '99.99%', latency: '< 80 ms' },
    functionalRequirements: [
      'Create a unique short code for any valid long URL.',
      'Redirect users quickly with minimal tail latency.',
      'Record asynchronous click analytics without slowing redirects.',
    ],
    nonFunctionalRequirements: [
      'Highly read-heavy (95% reads / 5% writes).',
      'Zero single points of failure on the redirect critical path.',
      'Links persist for at least 5 years.',
    ],
    keyTradeoffs: [
      '302 Found preserves analytics visibility; 301 maximizes browser caching.',
      'Pre-allocated range allocator + Base62 avoids write contention vs MD5 hash retries.',
    ],
    rubricChecks: [
      { id: 'has-cache', label: 'Includes an in-memory cache or CDN layer for hot redirects', hint: 'Add a Cache or Edge CDN node.' },
      { id: 'has-async', label: 'Decouples analytics writes via an asynchronous queue', hint: 'Add a Message Queue connected with an async edge.' },
      { id: 'no-spof', label: 'No single points of failure on the critical path', hint: 'Enable Multi-AZ and ≥ 2 replicas on critical nodes.' },
      { id: 'has-adr', label: 'Documents at least one architectural trade-off ADR', hint: 'Add an ADR in Trade-offs.' },
    ],
  },
  {
    id: 'cs-saas-api',
    title: 'Multi-Tenant SaaS API',
    domain: 'B2B Platform',
    difficulty: 'intermediate',
    summary: 'Serve thousands of customer workspaces safely with rate limiting, read replicas, and async webhooks.',
    presetId: 'saas-api',
    scaleTargets: { dau: '850K', peakRps: '4.4K/s', sla: '99.95%', latency: '< 140 ms' },
    functionalRequirements: [
      'Enforce strict tenant data isolation on every request.',
      'Apply per-tenant rate limits and API key authentication.',
      'Deliver webhook events reliably with retries.',
    ],
    nonFunctionalRequirements: [
      'Noisy neighbor protection across plans.',
      'Eliminate single-AZ primary DB SPOF (preset starts intentionally fragile!).',
    ],
    keyTradeoffs: [
      'Shared Postgres + RLS keeps idle cost low vs dedicated DB per regulated tenant.',
    ],
    rubricChecks: [
      { id: 'has-gateway', label: 'Places an API Gateway for auth and tenant quotas', hint: 'Include an API Gateway node.' },
      { id: 'has-cache', label: 'Caches permissions/flags to cut hot DB queries', hint: 'Keep a Cache tier ahead of primary storage.' },
      { id: 'no-spof', label: 'Hardens the primary database (≥ 2 replicas + Multi-AZ)', hint: 'Inspect Primary Postgres in Topology and fix SPOF.' },
      { id: 'has-adr', label: 'Records tenant isolation decision in ADRs', hint: 'Document RLS vs DB-per-tenant.' },
    ],
  },
  {
    id: 'cs-whatsapp',
    title: 'WhatsApp-Style Real-Time Chat',
    domain: 'Messaging',
    difficulty: 'intermediate',
    summary: 'Deliver 1:1 and group messages reliably with online presence, read receipts, and media attachments.',
    presetId: 'realtime-chat',
    scaleTargets: { dau: '5M', peakRps: '9.1K/s', sla: '99.95%', latency: '< 120 ms' },
    functionalRequirements: [
      'Real-time bidirectional messaging with delivery receipts.',
      'Track online/offline presence indicators.',
      'Offload binary media uploads directly to object storage.',
    ],
    nonFunctionalRequirements: [
      'Ordered per-conversation delivery.',
      'Graceful socket reconnection during deployments.',
    ],
    keyTradeoffs: [
      'Stateful WebSockets + SSE fallback vs stateless HTTP long polling.',
      'Time-bucketed partitions keep recent chat reads hot.',
    ],
    rubricChecks: [
      { id: 'has-lb', label: 'Distributes WebSocket connections across stateless/sticky gateways', hint: 'Include a Load Balancer.' },
      { id: 'has-cache', label: 'Uses Redis/pub-sub for ephemeral presence routing', hint: 'Include a Cache node.' },
      { id: 'has-blob', label: 'Stores attachments in object storage rather than DB blobs', hint: 'Include Object Storage.' },
      { id: 'no-spof', label: 'Eliminates critical-path SPOFs', hint: 'Ensure replicas ≥ 2 and Multi-AZ.' },
    ],
  },
  {
    id: 'cs-netflix',
    title: 'Netflix / YouTube Video Pipeline',
    domain: 'Media & Streaming',
    difficulty: 'advanced',
    summary: 'Ingest massive raw videos asynchronously, transcode HLS renditions, and stream globally via CDN.',
    presetId: 'video-pipeline',
    scaleTargets: { dau: '1.5M', peakRps: '970/s', sla: '99.9%', latency: '< 220 ms' },
    functionalRequirements: [
      'Resumable multipart video uploads.',
      'Async transcoding into adaptive bitrate segments.',
      'Global low-latency playback via edge caches.',
    ],
    nonFunctionalRequirements: [
      'Massive egress bandwidth efficiency.',
      'Separate upload intake from playback read plane.',
    ],
    keyTradeoffs: [
      'Pre-signed direct-to-S3 uploads keep API pods thin.',
      'Priority queues let short clips finish without starving behind 4K movies.',
    ],
    rubricChecks: [
      { id: 'has-cdn', label: 'Serves playback segments through Edge CDN', hint: 'Keep Edge CDN on the playback path.' },
      { id: 'has-blob', label: 'Uses Object Storage for raw and transcoded media', hint: 'Include Object Storage.' },
      { id: 'has-async', label: 'Queues transcoding work to async GPU/worker fleet', hint: 'Include a Queue + Async Worker.' },
      { id: 'no-spof', label: 'Keeps metadata store and upload API redundant', hint: 'Verify ≥ 2 replicas + Multi-AZ.' },
    ],
  },
  {
    id: 'cs-amazon',
    title: 'E-Commerce Checkout & Inventory',
    domain: 'Commerce',
    difficulty: 'advanced',
    summary: 'Guarantee zero overselling and idempotent payment commits paired with elastic catalog search.',
    presetId: 'ecommerce-checkout',
    scaleTargets: { dau: '3.2M', peakRps: '8.3K/s', sla: '99.99%', latency: '< 180 ms' },
    functionalRequirements: [
      'Faceted full-text catalog search.',
      'Idempotent payment & inventory reservation.',
      'Reliable order fulfillment events via transactional outbox.',
    ],
    nonFunctionalRequirements: [
      'Strong serializable consistency for inventory/payments.',
      '8× holiday peak spike resilience.',
    ],
    keyTradeoffs: [
      'Separate eventually consistent search index from strongly consistent orders ledger.',
      'Transactional outbox prevents dual-write inconsistency between DB and queue.',
    ],
    rubricChecks: [
      { id: 'has-search', label: 'Isolates catalog queries on a dedicated Search Index', hint: 'Include a Search Index node.' },
      { id: 'has-async', label: 'Publishes fulfillment via an async outbox queue', hint: 'Include a Queue node.' },
      { id: 'has-cache', label: 'Adds a cache tier for hot product pages', hint: 'Consider adding a Cache node for 86% reads.' },
      { id: 'no-spof', label: 'Zero critical-path single points of failure', hint: 'Check all nodes on the checkout path.' },
    ],
  },
];
