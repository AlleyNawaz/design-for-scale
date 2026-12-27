export const BACKEND_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory does not connect to a real database, Redis, queue, identity provider, payment processor, or cloud deploy, and it does not execute learner backend code on the host.';

export const BACKEND_LABS = [
  { id: 'http-lifecycle', title: 'HTTP request lifecycle simulator', section: 'Request' },
  { id: 'middleware', title: 'Backend middleware pipeline explorer', section: 'Request' },
  { id: 'rest-contract', title: 'REST API contract designer', section: 'API' },
  { id: 'api-versioning', title: 'API versioning simulator', section: 'API' },
  { id: 'rate-limiter', title: 'Rate limiter workbench', section: 'API' },
  { id: 'auth-flow', title: 'Authentication flow simulator', section: 'Security' },
  { id: 'rbac', title: 'Authorization and RBAC explorer', section: 'Security' },
  { id: 'jwt-verify', title: 'JWT verification educational lab', section: 'Security' },
  { id: 'connection-pool', title: 'Database connection pool simulator', section: 'Data' },
  { id: 'orm-query', title: 'ORM query execution explorer', section: 'Data' },
  { id: 'transaction', title: 'Transaction boundary workbench', section: 'Data' },
  { id: 'n-plus-one', title: 'N+1 query problem simulator', section: 'Data' },
  { id: 'job-queue', title: 'Background job queue simulator', section: 'Jobs' },
  { id: 'retry-dlq', title: 'Retry and dead-letter queue explorer', section: 'Jobs' },
  { id: 'idempotency', title: 'Idempotency key simulator', section: 'Jobs' },
  { id: 'cache-strategy', title: 'Cache strategy comparison', section: 'Performance' },
  { id: 'cache-invalidation', title: 'Cache invalidation simulator', section: 'Performance' },
  { id: 'file-upload', title: 'File upload architecture explorer', section: 'Storage' },
  { id: 'circuit-breaker', title: 'Circuit breaker simulator', section: 'Reliability' },
  { id: 'load-shedding', title: 'Backend load shedding simulator', section: 'Reliability' },
  { id: 'request-timeout', title: 'Request timeout simulator', section: 'Reliability' },
  { id: 'observability', title: 'Backend observability workbench', section: 'Observe' },
  { id: 'latency-diagnosis', title: 'API latency diagnosis exercise', section: 'Observe' },
  { id: 'horizontal-scale', title: 'Horizontal scaling simulator', section: 'Scale' },
  { id: 'tenant-isolation', title: 'Multi-tenant isolation workbench', section: 'Tenancy' },
  { id: 'deploy-pipeline', title: 'Backend deployment pipeline simulator', section: 'Ops' },
  { id: 'migration-plan', title: 'Database migration planner', section: 'Ops' },
  { id: 'tracing', title: 'Distributed tracing explorer', section: 'Observe' },
  { id: 'api-threats', title: 'API security threat explorer', section: 'Security' },
  { id: 'system-design', title: 'Backend system design workbench', section: 'Design' },
] as const;

export type BackendLabId = (typeof BACKEND_LABS)[number]['id'];
