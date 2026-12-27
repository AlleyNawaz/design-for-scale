export const BACKEND_JOURNEY = [
  'Trace a request from the client through the server and back before changing a handler.',
  'Keep business rules, data access, and transport concerns in named layers.',
  'Treat authentication, authorization, timeouts, and idempotency as production requirements.',
  'Measure latency, errors, and saturation instead of restarting a slow API by habit.',
] as const;

export const BACKEND_LESSON_LINKS = [
  { id: 'LES-072', title: 'HTTP and TLS' },
  { id: 'LES-079', title: 'Application server lifecycle' },
  { id: 'LES-080', title: 'Caching and stampedes' },
  { id: 'LES-081', title: 'Jobs, uploads, and backend tests' },
  { id: 'LES-082', title: 'Sessions, JWT, and RBAC' },
  { id: 'LES-084', title: 'REST, pagination, and OpenAPI' },
  { id: 'LES-086', title: 'Idempotency and rate limits' },
  { id: 'LES-095', title: 'Circuit breakers and bulkheads' },
  { id: 'LES-116', title: 'Injection and access flaws' },
  { id: 'LES-131', title: 'Modular architecture' },
] as const;

export interface BackendCourseModule {
  id: string;
  title: string;
  objectives: string[];
  prerequisites: string[];
  simple: string;
  technical: string;
  terms: Array<{ term: string; meaning: string }>;
  diagram: string[];
  example: string;
  steps: string[];
  useCase: string;
  code: string;
  mistakes: string[];
  exercise: string;
  assessment: string;
  interview: string;
  reading: string;
  connections: string;
}

function courseModule(input: BackendCourseModule): BackendCourseModule {
  return input;
}

export const BACKEND_COURSE_MODULES: BackendCourseModule[] = [
  courseModule({
    id: 'foundations',
    title: 'Backend engineering foundations',
    objectives: [
      'Explain what a backend owns.',
      'Separate frontend and backend responsibilities.',
      'Trace a request-response exchange.',
    ],
    prerequisites: ['LES-072', 'LES-079'],
    simple: 'A backend accepts requests, applies rules the client must not own, talks to data stores, and returns a contract the caller can trust.',
    technical: [
      'Backend engineering is the work of receiving a request, deciding whether the caller may perform the action, applying business rules, reading or writing durable state, and returning a response. A browser or mobile app can hide buttons. It cannot be the source of truth for price, permission, or inventory. LES-072 covers HTTP. LES-079 covers the application server pipeline. This module names the jobs those lessons already assume.',
      'A client-server system splits presentation from shared rules. The client collects input and shows the result. The server validates, authorizes, and persists. Request-response is the common pattern: one request, one response, then the connection can be reused. Stateless servers keep no caller memory between requests, which makes horizontal scale easier. Stateful servers remember a session or an in-memory cache and must then pin callers or share that state.',
      'A web server often terminates TLS, serves static files, and proxies to an application server. The application server runs the framework, middleware, and handlers. Runtimes such as Node.js, the JVM, CPython, Go, and a Rust binary provide the execution model. Business logic belongs in services, not in route glue. A data access layer owns queries and transactions. Development reloads code and prints stack traces. Production uses locked configuration, secret stores, structured logs, and bounded timeouts.',
      'A request journey is concrete. The client resolves the host, opens TCP, negotiates TLS, and sends HTTP. The server parses the request, matches a route, runs middleware, authenticates, authorizes, validates, executes the handler, talks to a database or cache, serializes the result, and writes the response. A cache, a queue, or a reused connection can skip or shorten some steps. A missing timeout can leave that journey hanging.',
    ].join('\n\n'),
    terms: [
      { term: 'Application server', meaning: 'The process that runs handlers, middleware, and business rules.' },
      { term: 'Web server', meaning: 'The process that often terminates TLS and forwards HTTP to the application.' },
      { term: 'Stateless', meaning: 'A server that does not keep caller-specific memory between requests.' },
      { term: 'Data access layer', meaning: 'The code that owns queries, transactions, and mapping to storage.' },
    ],
    diagram: ['Client', 'TLS and HTTP', 'Middleware', 'Handler', 'Database', 'Response'],
    example: 'A checkout page sends a cart. The backend prices the items, checks stock, and returns an order id. The page cannot invent the price.',
    steps: ['Accept the connection.', 'Parse and route the request.', 'Authenticate and authorize.', 'Run business rules.', 'Persist or read data.', 'Return a stable response.'],
    useCase: 'A team puts authorization only in the frontend. A caller with curl can still change another user record.',
    code: `function handleCreateOrder(userId: string, items: string[]) {
  if (!userId) throw new Error('unauthenticated');
  return { orderId: 'ord_teach_1', ownerId: userId, items };
}`,
    mistakes: ['Trusting the client for price or role.', 'Treating development debug output as a production contract.', 'Keeping user state only in process memory and then adding a second instance.'],
    exercise: 'Write the request journey for GET /orders/ord_1 from browser to database and back.',
    assessment: 'Which side must enforce authorization, the client or the server?',
    interview: 'What is the difference between a web server and an application server?',
    reading: 'LES-072, LES-079, and RFC 9110 for HTTP semantics.',
    connections: 'LES-079 and the HTTP lifecycle laboratory.',
  }),
  courseModule({
    id: 'runtime',
    title: 'Server runtime and execution models',
    objectives: [
      'Compare process, thread, and event-loop servers.',
      'Separate concurrency from parallelism.',
      'Name a runtime trade-off without inventing a benchmark.',
    ],
    prerequisites: ['LES-037', 'LES-079'],
    simple: 'A server has a limited number of workers, threads, or event-loop slots. Blocking work occupies those slots. The runtime choice changes how the process waits on I/O.',
    technical: [
      'A process-based server gives each worker an isolated address space. A crash in one worker need not kill the others. Memory is not shared unless the design adds an external store. A thread-based server shares memory inside one process. Threads are cheaper to create than processes and still need locks or other coordination for shared mutable state. An event-driven server waits for I/O readiness and runs callbacks or tasks when data arrives.',
      'Node.js is a single-threaded event loop for JavaScript, with a thread pool for some filesystem and crypto work. A blocking CPU loop stalls every connection on that isolate. Java servers often use a thread per request or a virtual-thread model, and blocking JDBC calls occupy a thread until the database answers. Go schedules goroutines on OS threads and can run many concurrent waits. CPython has a global interpreter lock, so CPU-bound Python work does not gain parallelism from threads alone. Rust services often use async tasks on a runtime such as Tokio, where blocking the reactor has the same class of stall as blocking a Node event loop.',
      'Concurrency means many tasks make progress in overlapping time. Parallelism means they run at the same instant on more than one core. A worker pool bounds how many tasks run together. Connection handling must cap sockets, idle timeouts, and body size. Runtime memory management includes heap limits, stack use, and garbage collection pauses in managed runtimes. Backpressure is the signal that a producer must slow down because a queue, socket, or pool is full.',
      'A realistic trade-off is not a fabricated number. A Node handler that hashes many passwords on the event loop delays other requests. Moving that work to a worker thread or a dedicated process protects latency. A Java thread pool that waits on a slow database can exhaust threads and then refuse new work. The right model depends on whether the bottleneck is wait, CPU, memory, or downstream capacity. This course does not publish invented throughput figures.',
    ].join('\n\n'),
    terms: [
      { term: 'Event loop', meaning: 'A single-threaded loop that runs ready callbacks and waits for I/O.' },
      { term: 'Worker pool', meaning: 'A bounded set of workers that execute queued tasks.' },
      { term: 'Blocking I/O', meaning: 'A call that occupies the current worker until the operation finishes.' },
      { term: 'Backpressure', meaning: 'A signal that upstream work must slow because downstream capacity is full.' },
    ],
    diagram: ['Accept connection', 'Schedule work', 'Wait or compute', 'Write response', 'Reuse or close'],
    example: 'A Node API reads files with a synchronous call on every request. Other requests wait until that disk read finishes.',
    steps: ['Name the runtime.', 'Find blocking work.', 'Bound workers and connections.', 'Move CPU work off the request loop when needed.', 'Apply backpressure.'],
    useCase: 'An API stays fast in development and stalls in production because one handler does CPU-heavy image work on the request thread.',
    code: `function shouldOffload(cpuMs: number, budgetMs: number) {
  return cpuMs > budgetMs ? 'worker' : 'request-loop';
}`,
    mistakes: ['Calling Node single-threaded and then assuming it cannot serve many connections.', 'Creating an unbounded thread per task.', 'Treating a teaching runtime comparison as a benchmark.'],
    exercise: 'Compare how a blocking database call occupies a Java thread and a Node event loop.',
    assessment: 'Why can a CPU loop on a Node event loop delay unrelated requests?',
    interview: 'How do Go goroutines differ from OS threads for a waiting I/O server?',
    reading: 'LES-037, LES-079, Node.js event loop docs, and JVM thread-pool guidance.',
    connections: 'LES-037, the operating systems route, and the timeout laboratory.',
  }),
  courseModule({
    id: 'http-lifecycle',
    title: 'HTTP request lifecycle and server internals',
    objectives: [
      'Name each stage of a backend request.',
      'Explain keep-alive, timeouts, and graceful shutdown.',
      'Place authentication before business logic.',
    ],
    prerequisites: ['LES-072', 'LES-079'],
    simple: 'A request is a pipeline. Each stage can reject, enrich, or pass the work. Shutdown must stop new work and finish in-flight work within a bound.',
    technical: [
      'TCP delivers a byte stream. TLS, when used, authenticates the server and encrypts that stream. HTTP/1.1 parses a request line, headers, and a body whose length comes from Content-Length or chunked encoding. HTTP/2 multiplexes streams on one connection. The parser must reject oversized headers and bodies. After parsing, the router matches method and path. A miss is 404. A method mismatch is 405.',
      'Middleware runs in order. Typical stages attach a request id, enforce size limits, parse cookies or bearer tokens, authenticate, authorize, and validate input. Business logic then runs. Database calls use a pooled connection and a timeout. The response is serialized as JSON or another declared type. Error handling maps thrown failures to a stable contract such as RFC 9457 problem details, without leaking stack traces.',
      'Connection reuse avoids a new TCP and TLS handshake for every request. Keep-alive needs idle timeouts so idle sockets do not occupy the process forever. Request cancellation and deadlines stop work the caller no longer needs. Streaming lets the server send large bodies without buffering the whole payload. Graceful shutdown stops accepting new connections, waits for in-flight requests up to a bound, and then exits. A kill that drops in-flight writes creates client retries and duplicate risk.',
      'LES-079 already covers middleware, errors, and shutdown. This module expands the internal order: parse, route, middleware, auth, validation, handler, storage, serialize, write. A teaching lifecycle laboratory steps those stages. It does not open a host socket.',
    ].join('\n\n'),
    terms: [
      { term: 'Keep-alive', meaning: 'Reusing a connection for later HTTP requests.' },
      { term: 'Graceful shutdown', meaning: 'Stopping new work while finishing in-flight requests within a bound.' },
      { term: 'Request cancellation', meaning: 'Stopping work when the caller disconnects or a deadline expires.' },
      { term: 'Problem details', meaning: 'A machine-readable HTTP error body, commonly RFC 9457.' },
    ],
    diagram: ['TCP', 'TLS', 'Parse', 'Route', 'Middleware', 'Handler', 'Serialize', 'Write'],
    example: 'A shutdown signal arrives. The server stops new accepts, finishes two in-flight GETs, and then closes the listener.',
    steps: ['Accept or reuse a connection.', 'Parse under a size limit.', 'Route.', 'Run middleware.', 'Execute the handler.', 'Serialize and write.', 'Reuse or close the connection.'],
    useCase: 'A deploy kills the process immediately. Clients retry POSTs and some orders are created twice.',
    code: `async function shutdown(server: { close: () => Promise<void> }, inflight: Promise<unknown>[]) {
  await server.close();
  await Promise.allSettled(inflight);
}`,
    mistakes: ['Returning a stack trace to the caller.', 'Skipping body size limits.', 'Killing the process without draining in-flight requests.'],
    exercise: 'Draw the lifecycle and mark where authentication, validation, and a database timeout belong.',
    assessment: 'Why should graceful shutdown stop new accepts before waiting on in-flight work?',
    interview: 'What happens to a keep-alive connection after the response is written?',
    reading: 'LES-072, LES-079, RFC 9110, and RFC 9457.',
    connections: 'The HTTP lifecycle and middleware laboratories.',
  }),
  courseModule({
    id: 'api-engineering',
    title: 'Backend API engineering',
    objectives: [
      'Design a resource-oriented HTTP contract.',
      'Choose REST, GraphQL, gRPC, or events for a stated client.',
      'Keep versioning and error shapes compatible.',
    ],
    prerequisites: ['LES-084', 'LES-085', 'LES-086'],
    simple: 'An API is a contract. Methods, status codes, pagination, errors, and versions must stay stable enough for clients that you do not control.',
    technical: [
      'REST models resources with URLs and uses HTTP methods for intent. GET is safe and idempotent. PUT and DELETE are idempotent. POST is not idempotent unless the API adds an idempotency key. Status codes must tell the truth: 201 for create, 204 for a success with no body, 400 for invalid input, 401 for missing authentication, 403 for a denied action, 404 for a missing or hidden resource, 409 for a conflict, 429 for rate limits. Headers carry content type, cache rules, request ids, and idempotency keys. Query parameters filter, sort, and paginate. Offset pagination is simple and drifts when rows are inserted. Cursor pagination is stabler for large lists. LES-084 covers REST, OpenAPI, and cursors.',
      'Error contracts should be machine-readable. A client must distinguish validation, auth, conflict, and server failure. OpenAPI documents the contract for humans and generators. Versioning can live in the path, a header, or a media type. Additive fields are usually compatible. Removing or renaming a field is breaking. API compatibility includes clients that update slowly, such as mobile apps.',
      'GraphQL lets a client ask for a shaped tree and can over-fetch less, at the cost of query complexity, caching, and N+1 resolver risk. DataLoader-style batching is a common defense. gRPC uses typed protobuf contracts and HTTP/2, and fits internal service calls. WebSockets keep a bidirectional channel for chat or live updates. Server-Sent Events send a one-way stream of events over HTTP. Choose REST for public resource APIs, gRPC for internal typed calls, GraphQL when many clients need different shapes, and sockets or SSE when the server must push.',
      'Rate limiting protects the service and other tenants. Documentation is part of the contract, not an afterthought. LES-085 compares protocols. LES-086 covers idempotency, rate limits, and signed webhooks. This module ties those contracts to handler design and compatibility windows.',
    ].join('\n\n'),
    terms: [
      { term: 'Idempotent', meaning: 'Repeating the same request does not create a second lasting effect.' },
      { term: 'Cursor pagination', meaning: 'Paging with a stable token instead of a numeric offset.' },
      { term: 'OpenAPI', meaning: 'A machine-readable description of an HTTP API contract.' },
      { term: 'SSE', meaning: 'Server-Sent Events, a one-way HTTP stream from server to client.' },
    ],
    diagram: ['Client', 'HTTP contract', 'Handler', 'Store', 'JSON or stream'],
    example: 'POST /payments with Idempotency-Key pay_19 returns the original charge on retry instead of charging twice.',
    steps: ['Name the resource.', 'Choose methods and status codes.', 'Define errors and pagination.', 'Document the contract.', 'Add versioning and rate limits.'],
    useCase: 'A mobile client still sends the old field name after a silent rename. The new server rejects every checkout.',
    code: `app.post('/v1/payments', async (req, res) => {
  const key = req.header('Idempotency-Key');
  if (!key) return res.status(400).json({ type: 'missing_idempotency_key' });
  res.status(201).json({ id: 'pay_teach_1' });
});`,
    mistakes: ['Returning HTTP 200 with an error flag.', 'Using offset pagination for a live feed without documenting drift.', 'Breaking a field without a version or sunset window.'],
    exercise: 'Write request, success, and error examples for POST /v1/tasks.',
    assessment: 'When is POST not safe to retry without an idempotency key?',
    interview: 'When would you choose gRPC over REST for an internal call?',
    reading: 'LES-084, LES-085, LES-086, OpenAPI 3.1, and RFC 9457.',
    connections: 'The REST contract, versioning, and rate limiter laboratories.',
  }),
  courseModule({
    id: 'frameworks',
    title: 'Backend framework engineering',
    objectives: [
      'Map routing, middleware, and services across frameworks.',
      'Explain dependency injection and validation.',
      'Compare frameworks without claiming every runtime is installed here.',
    ],
    prerequisites: ['LES-079', 'LES-044'],
    simple: 'Frameworks differ in syntax. They still need routing, validation, error mapping, configuration, and a testable service layer.',
    technical: [
      'Express is a thin Node HTTP layer. The engineer owns structure: routers, middleware order, and error handlers. Fastify adds schema validation and a faster request path with a plugin model. NestJS adds modules, controllers, providers, and dependency injection on top of Express or Fastify. Python FastAPI uses type hints and Pydantic-style validation and can generate OpenAPI. Django includes an ORM, admin, and a batteries-included structure. Spring Boot uses annotated controllers, services, and a large dependency-injection container. Go net/http or a small router keeps handlers explicit. A Rust service often uses Axum or Actix with typed extractors.',
      'Across frameworks the same jobs appear. Routing maps method and path. Middleware or filters run cross-cutting work. Controllers translate HTTP to application calls. Services own business rules. Dependency injection supplies a repository or clock so tests can replace them. Request validation rejects bad input before the service runs. Serialization turns domain results into JSON or protobuf. Error handling maps failures to status codes. Configuration comes from environment or a config service, not from source. Application lifecycle covers start, readiness, and shutdown.',
      'Project structure should make the boundary obvious: transport, application, domain, and infrastructure. Framework testing uses the framework test client or HTTP tests against a running app, plus unit tests for services. This environment can run Node examples. Java, Python, Go, and Rust examples in the lessons are comparisons. The course does not claim those toolchains were executed unless a later check actually ran them.',
      'A framework does not replace design. Putting SQL in a controller couples HTTP to storage. Catching every error and returning 200 hides failure. Global mutable config makes tests leak. LES-079 compares runtimes at a high level. This module focuses on how a production service is structured inside a chosen framework.',
    ].join('\n\n'),
    terms: [
      { term: 'Controller', meaning: 'The transport adapter that turns an HTTP request into an application call.' },
      { term: 'Dependency injection', meaning: 'Supplying collaborators from outside so a service can be tested and replaced.' },
      { term: 'DTO', meaning: 'A data transfer object that shapes input or output without exposing persistence internals.' },
      { term: 'Plugin or module', meaning: 'A packaged unit of routes, providers, or middleware.' },
    ],
    diagram: ['Router', 'Validation', 'Controller', 'Service', 'Repository'],
    example: 'A FastAPI route validates a create-task body, calls a service, and returns 201. The service does not import the HTTP request object.',
    steps: ['Choose a framework that the team can operate.', 'Keep HTTP in controllers.', 'Inject repositories.', 'Validate input.', 'Map errors.', 'Test services without the framework when possible.'],
    useCase: 'Every Express route opens its own database client and copies the same auth check. One missed copy becomes an open endpoint.',
    code: `function createTaskService(repo: { insert(title: string): { id: string; title: string } }) {
  return {
    create(title: string) {
      if (!title.trim()) throw new Error('title_required');
      return repo.insert(title.trim());
    },
  };
}`,
    mistakes: ['Putting business rules in middleware only.', 'Letting validation live only on the client.', 'Treating a framework tutorial as a production structure.'],
    exercise: 'Sketch controller, service, and repository files for a notes API in one framework you know.',
    assessment: 'Why should a service receive a repository instead of constructing a database client itself?',
    interview: 'How does NestJS dependency injection differ from a plain Express app that imports modules directly?',
    reading: 'LES-079, Express, Fastify, NestJS, FastAPI, Django, Spring Boot, and Go net/http docs.',
    connections: 'LES-079 and the middleware laboratory.',
  }),
  courseModule({
    id: 'application-architecture',
    title: 'Backend application architecture',
    objectives: [
      'Apply layered, hexagonal, and domain boundaries to a backend.',
      'Choose a modular monolith or microservices from constraints.',
      'Record an architecture decision without repeating Step 53 foundations.',
    ],
    prerequisites: ['LES-131', 'LES-079'],
    simple: 'A backend architecture names boundaries. The HTTP layer should not own the database, and a service split needs a reason stronger than fashion.',
    technical: [
      'Step 53 already teaches layered, clean, hexagonal, and domain-driven design as software architecture. This module applies those ideas to a running backend. A layered service puts transport, application, domain, and infrastructure in order. Clean and hexagonal designs point dependencies inward: the domain does not import the web framework or the ORM. Ports describe what the domain needs. Adapters implement HTTP, SQL, or a queue. A repository hides persistence. A unit of work groups writes that must commit together. Application services orchestrate use cases. Domain services hold rules that do not belong to one entity. DTOs keep HTTP shapes away from persistence models. Command and query separation can split writes from reads without requiring a full CQRS platform.',
      'A modular monolith keeps one deployable and enforces module boundaries in code. It is often the better first production shape: one transaction boundary, one deploy, and simpler operations. Microservices split deployables when teams, scale, or failure isolation justify the network, data ownership, and operational cost. Service boundaries should follow business capability, not table count. Dependency inversion lets the domain depend on a port, while infrastructure depends on the domain.',
      'Configuration management separates secrets, environment, and feature flags. An architecture decision record names the context, the choice, the rejected alternative, and the cost. LES-131 covers modular structure. The software architecture route covers the general design vocabulary. This backend module asks which boundary keeps a request correct, testable, and operable.',
      'When a modular monolith is preferable: one team, shared transactions, and no independent scale need. When microservices become plausible: independent deploy cadence, different scaling profiles, or a failure domain that must not take the whole product down. A distributed monolith with chatty calls and a shared database is worse than either clean option.',
    ].join('\n\n'),
    terms: [
      { term: 'Hexagonal architecture', meaning: 'A design where the domain talks to the outside world only through ports and adapters.' },
      { term: 'Unit of work', meaning: 'A boundary that commits or rolls back a group of persistence operations together.' },
      { term: 'Modular monolith', meaning: 'One deployable with enforced internal module boundaries.' },
      { term: 'ADR', meaning: 'An architecture decision record that captures context, choice, and trade-offs.' },
    ],
    diagram: ['HTTP adapter', 'Application service', 'Domain', 'Repository port', 'SQL adapter'],
    example: 'Checkout depends on a PaymentPort. Tests use an in-memory adapter. Production uses the payment provider adapter. The domain never imports the provider SDK.',
    steps: ['Name the use case.', 'Keep HTTP in an adapter.', 'Put rules in the domain or application service.', 'Hide SQL behind a repository.', 'Record the decision.'],
    useCase: 'A team splits five microservices that share one database and call each other for every request. Deploys become coupled and traces become guesswork.',
    code: `interface OrderRepository {
  save(order: { id: string; total: number }): Promise<void>;
}
class PlaceOrder {
  constructor(private readonly orders: OrderRepository) {}
  async execute(id: string, total: number) {
    if (total <= 0) throw new Error('invalid_total');
    await this.orders.save({ id, total });
  }
}`,
    mistakes: ['Treating microservices as automatically better.', 'Letting the ORM model leak into the public API.', 'Skipping the decision record for a boundary change.'],
    exercise: 'Write an ADR for keeping checkout and catalog in one modular monolith.',
    assessment: 'When is a modular monolith preferable to microservices?',
    interview: 'What does a repository hide, and what should it not hide?',
    reading: 'LES-131, the software architecture route, and hexagonal architecture notes.',
    connections: 'Step 53, LES-131, and the system design laboratory.',
  }),
  courseModule({
    id: 'database-integration',
    title: 'Database integration and data access engineering',
    objectives: [
      'Use a connection pool and a transaction boundary.',
      'Explain ORM, query builder, and raw SQL trade-offs.',
      'Detect N+1 queries and lock contention.',
    ],
    prerequisites: ['LES-055', 'LES-058', 'LES-080'],
    simple: 'A backend talks to a database through pooled connections, explicit transactions, and queries that do not multiply with list size.',
    technical: [
      'Step 46 teaches storage, indexes, MVCC, pooling, replication, and sharding. This module is the backend view of those mechanisms. A process should not open a new database connection per request. A pool keeps a bounded set of connections, waits with a timeout, and fails when the wait queue is full. Leaking a checkout exhausts the pool and then every request waits. Query execution should use parameters. Transactions group writes that must succeed or fail together. Isolation levels change what concurrent transactions can see. Deadlocks happen when transactions lock rows in different orders. Lock contention appears as waiting, not always as an error.',
      'An ORM maps objects to rows and can speed CRUD. It also hides SQL, can lazy-load related rows in a loop, and can generate surprising queries. A query builder keeps SQL visible with safer composition. Raw SQL is appropriate for complex reads, reports, and performance-critical paths, and it still needs parameters and review. Repository layers keep SQL or ORM calls out of controllers. Migrations evolve schema. Schema evolution on a live system needs expand, backfill, and later contract so old and new code can overlap.',
      'N+1 happens when one query loads a list and then one query per item loads a relation. Eager loading or a batched query fixes it. Lazy loading is convenient and dangerous on a list endpoint. Transaction boundaries should be as small as the invariant requires and as large as the invariant needs. A read-your-writes path may need the primary. A report can use a replica if the product accepts lag. Document databases change the unit of consistency and still need indexes, timeouts, and tenant predicates.',
      'An ORM helps when the model is straightforward and the team reviews generated queries. It creates problems when it hides N+1, issues unbounded loads, or makes a transaction span a remote call. Connection failures must be retried only for safe operations, and the pool must replace broken connections. LES-055 and the database route remain the internals reference.',
    ].join('\n\n'),
    terms: [
      { term: 'Connection pool', meaning: 'A bounded set of reusable database connections.' },
      { term: 'N+1 query', meaning: 'One list query followed by one extra query per listed row.' },
      { term: 'Migration', meaning: 'A versioned schema change applied in a controlled order.' },
      { term: 'Isolation level', meaning: 'The database rule for what concurrent transactions may observe.' },
    ],
    diagram: ['Handler', 'Pool checkout', 'Transaction', 'Query', 'Commit or rollback', 'Release'],
    example: 'GET /orders loads 20 orders, then 20 item queries. The page slows as the list grows. Eager loading turns that into two queries.',
    steps: ['Borrow a pooled connection.', 'Begin a transaction if the invariant needs it.', 'Run parameterized queries.', 'Commit or roll back.', 'Release the connection.'],
    useCase: 'A request opens a transaction, calls an external payment API, and holds row locks until the remote call returns.',
    code: `async function transfer(db: { query(sql: string, params: unknown[]): Promise<void> }, from: string, to: string, amount: number) {
  await db.query('BEGIN', []);
  await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, from]);
  await db.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, to]);
  await db.query('COMMIT', []);
}`,
    mistakes: ['Opening a connection per query.', 'Calling a remote API inside a long transaction.', 'Trusting lazy loading on a list endpoint.'],
    exercise: 'Count queries for a list of 10 orders with lazy item loading and with eager loading.',
    assessment: 'Why must a checked-out pool connection be released after the request?',
    interview: 'When would you leave an ORM and write parameterized SQL?',
    reading: 'LES-055, LES-058, the database route, and ORM query-logging guidance.',
    connections: 'Step 46, the pool, ORM, transaction, and N+1 laboratories.',
  }),
  courseModule({
    id: 'auth',
    title: 'Authentication and authorization',
    objectives: [
      'Separate authentication from authorization.',
      'Store passwords with a slow salted hash.',
      'Choose sessions or tokens with a revocation story.',
    ],
    prerequisites: ['LES-082', 'LES-083', 'LES-115'],
    simple: 'Authentication proves who the caller is. Authorization decides what that caller may do. Both checks belong on the server.',
    technical: [
      'Passwords are stored as slow hashes with a unique salt and a work factor, such as Argon2id, scrypt, or bcrypt. A fast hash is the wrong tool. The salt defeats identical-password tables. The work factor makes guessing expensive. Verification uses a constant-time comparison. LES-115 covers hashing versus encryption. LES-082 covers sessions, JWTs, refresh rotation, and RBAC. This module applies those rules to backend handlers.',
      'Session authentication stores server state and sends an opaque id, usually in a cookie with HttpOnly, Secure, and SameSite. Logout and revocation are direct: delete the session. Token authentication sends a signed access token. A JWT has a header, payload, and signature. The payload is readable. It is not a secret store. Verification checks the algorithm, signature, issuer, audience, and expiry. alg none must be rejected. Access tokens should be short-lived. Refresh tokens need rotation and reuse detection. API keys identify a client, not a human, and still need hashing at rest and scope limits.',
      'OAuth 2.0 delegates access. OpenID Connect adds identity. Authorization Code with PKCE is the current browser and mobile default. Role-based access control maps roles to permissions. Attribute-based access control uses attributes such as department or tenant. Permission systems should check the object, not only the route. Multi-factor authentication adds a second factor. Account recovery must not become a weaker login. Session revocation and token rotation limit stolen credentials. Service-to-service authentication uses mTLS, signed tokens, or workload identity, not a shared password in a query string.',
      'An insecure demonstration that stores plaintext passwords or accepts unsigned JWTs teaches the wrong habit. Teaching laboratories in this course reject empty passwords, unsigned tokens, and missing roles. They are not a live identity provider. LES-083 covers OAuth and OIDC.',
    ].join('\n\n'),
    terms: [
      { term: 'Authentication', meaning: 'Proof of caller identity.' },
      { term: 'Authorization', meaning: 'A decision about what an identified caller may do.' },
      { term: 'Work factor', meaning: 'The cost parameter of a password hash.' },
      { term: 'Refresh token rotation', meaning: 'Issuing a new refresh token and invalidating the previous one.' },
    ],
    diagram: ['Credentials', 'Hash verify', 'Session or token', 'Authorization', 'Handler'],
    example: 'A stolen refresh token is reused. Rotation detects reuse and revokes the token family.',
    steps: ['Validate input.', 'Verify the password hash.', 'Issue a session or short-lived token.', 'Authorize the object.', 'Revoke on logout or reuse.'],
    useCase: 'An API accepts a JWT with alg none because the library default was never configured.',
    code: `function canReadInvoice(user: { id: string; role: string }, invoice: { ownerId: string }) {
  return user.role === 'admin' || user.id === invoice.ownerId;
}`,
    mistakes: ['Storing plaintext passwords.', 'Trusting a client role claim.', 'Putting secrets in a JWT payload.'],
    exercise: 'Write the checks a server must run before returning an invoice to a caller.',
    assessment: 'Why is a signed JWT still not a substitute for server-side revocation needs?',
    interview: 'How do session cookies and bearer tokens differ for logout?',
    reading: 'LES-082, LES-083, LES-115, OWASP password storage, and RFC 7519.',
    connections: 'The authentication, RBAC, and JWT laboratories.',
  }),
  courseModule({
    id: 'security',
    title: 'Backend security engineering',
    objectives: [
      'Defend injection, access, and upload flaws with server checks.',
      'Keep secrets out of logs.',
      'Threat-model a backend endpoint.',
    ],
    prerequisites: ['LES-114', 'LES-116', 'LES-117'],
    simple: 'A backend treats every input as hostile, authorizes every object, and never logs a secret.',
    technical: [
      'LES-114, LES-116, and LES-117 already teach STRIDE, injection, XSS, CSRF, SSRF, and secrets. This module applies those defenses to backend code. Input validation checks type, length, and allowlists. Output encoding protects HTML the server generates. SQL injection is prevented with parameterized queries. NoSQL injection is prevented by treating query operators as data, not as caller-controlled structure. Command injection is prevented by avoiding shell interpolation. SSRF defenses allowlist outbound hosts and block metadata addresses. CSRF defenses use SameSite cookies and anti-CSRF tokens for cookie-authenticated state changes.',
      'Broken access control and IDOR happen when the server uses a caller-supplied id without checking ownership or tenant. Mass assignment happens when a raw body can set role, price, or owner. Insecure deserialization can execute attacker-controlled gadgets. File upload security checks size, MIME, magic bytes, and generated storage keys. Path traversal is blocked by rejecting parent segments and storing files outside the web root. Secret management keeps keys in a secret store. Secure headers reduce browser misuse. Rate limits and request size limits reduce abuse. Dependency vulnerabilities need an inventory and a patch path. Audit logs record who did what without recording passwords or tokens. Data privacy limits retention and access.',
      'Threat modeling names assets, trust boundaries, and attacker goals. A safe demonstration shows the vulnerable pattern as a rejected teaching case and then the defensive implementation. This course does not authorize scanning or attacking a live system.',
      'Security is a server property. A hidden field, a disabled button, or a client route guard is not authorization. Tenant isolation is an access-control problem. Logs that include Authorization headers turn an operations tool into a credential leak.',
    ].join('\n\n'),
    terms: [
      { term: 'IDOR', meaning: 'Insecure direct object reference, where an id is used without an ownership check.' },
      { term: 'Mass assignment', meaning: 'Binding request fields that the caller should not be allowed to set.' },
      { term: 'SSRF', meaning: 'Tricking the server into making a request to an unintended host.' },
      { term: 'Parameterized query', meaning: 'A query that sends user data as values, not as SQL text.' },
    ],
    diagram: ['Untrusted input', 'Validate', 'Authenticate', 'Authorize object', 'Parameterized query', 'Safe response'],
    example: 'GET /invoices/inv_9 checks that inv_9 belongs to the caller tenant before returning the row.',
    steps: ['Validate input.', 'Authenticate.', 'Authorize the object.', 'Use parameterized queries.', 'Encode output.', 'Log without secrets.'],
    useCase: 'A handler concatenates a search string into SQL because the ORM was removed for speed.',
    code: `async function findInvoice(db: { query(sql: string, params: unknown[]): Promise<unknown> }, tenantId: string, invoiceId: string) {
  return db.query('SELECT id, total FROM invoices WHERE tenant_id = $1 AND id = $2', [tenantId, invoiceId]);
}`,
    mistakes: ['Checking only that the caller is logged in.', 'Logging bearer tokens.', 'Trusting a client-supplied role.'],
    exercise: 'Write a threat model for POST /uploads with three threats and three defenses.',
    assessment: 'Why is a logged-in caller still not allowed to read every invoice id?',
    interview: 'How do parameterized queries stop SQL injection?',
    reading: 'LES-114, LES-116, LES-117, OWASP ASVS, and OWASP API Security.',
    connections: 'The security route and the API threat laboratory.',
  }),
  courseModule({
    id: 'background-jobs',
    title: 'Background jobs and asynchronous processing',
    objectives: [
      'Move slow work off the request path.',
      'Handle retries, duplicates, and dead letters.',
      'Shut workers down without losing the safety rule.',
    ],
    prerequisites: ['LES-081', 'LES-119', 'LES-120'],
    simple: 'A request should not wait for email, reports, or image work. A queue and workers take that work, and they must survive duplicates.',
    technical: [
      'Background jobs exist because some work is slow, bursty, or retryable. A producer enqueues a job. A consumer or worker process takes the job, performs the work, and records the result. Delayed jobs wait until a time. Scheduled jobs run from a clock. LES-081 covers jobs, cron, and uploads. LES-119 and LES-120 cover messaging and Kafka. This module stays on backend job design rather than repeating broker internals.',
      'Retries need a bound, exponential backoff, and jitter. A failed job that cannot succeed moves to a dead-letter queue for inspection. Delivery is usually at-least-once: a worker can crash after doing the work and before acknowledging, so the job runs again. At-most-once avoids duplicates by acknowledging early and can lose work. Exactly-once is an application property built from idempotent handlers and durable records, not a slogan. Job idempotency uses a job id or business key. Duplicate delivery is expected. Prioritization keeps password-reset email ahead of a nightly report when the product needs that. Queue monitoring watches depth, age, failures, and worker health. Worker scaling follows queue depth and downstream capacity, not only CPU.',
      'Realistic jobs include email delivery, report generation, image processing, payment reconciliation, and notification delivery. Email must be idempotent so a retry does not send five copies. Payment reconciliation must not apply the same settlement twice. Graceful worker shutdown stops taking new jobs, finishes or requeues the current job, and then exits.',
      'A queue outage is a backend failure mode. The API should not pretend the email was sent if enqueue failed, unless the product explicitly accepts a later repair. Teaching job laboratories are in-memory models. They are not Redis, RabbitMQ, or Kafka.',
    ].join('\n\n'),
    terms: [
      { term: 'Dead-letter queue', meaning: 'A holding queue for jobs that failed beyond the retry bound.' },
      { term: 'At-least-once', meaning: 'A delivery guarantee that a job may run more than once.' },
      { term: 'Backoff', meaning: 'Waiting longer after each failed attempt.' },
      { term: 'Worker', meaning: 'A process that consumes jobs from a queue.' },
    ],
    diagram: ['API', 'Queue', 'Worker', 'Side effect', 'Ack or retry', 'Dead letter'],
    example: 'A report request returns 202 and a job id. The worker writes the file later. A duplicate delivery finds the job id and skips a second report.',
    steps: ['Accept the request.', 'Enqueue a job with an id.', 'Return quickly.', 'Process with retries.', 'Dead-letter after the bound.', 'Shut down workers cleanly.'],
    useCase: 'Image processing runs inside the upload request. Timeouts rise and the web process runs out of workers.',
    code: `function nextBackoffMs(attempt: number) {
  return Math.min(8000, 250 * 2 ** attempt);
}`,
    mistakes: ['Acknowledging a job before the side effect is durable.', 'Retrying forever.', 'Treating a teaching queue as a real broker.'],
    exercise: 'Design job ids and retry rules for sending a password-reset email.',
    assessment: 'Why is at-least-once delivery a reason to make handlers idempotent?',
    interview: 'What belongs in a dead-letter queue?',
    reading: 'LES-081, LES-119, LES-120, and the messaging route notes.',
    connections: 'The job queue, retry, and idempotency laboratories.',
  }),
  courseModule({
    id: 'caching',
    title: 'Caching and backend performance',
    objectives: [
      'Choose cache-aside, write-through, or write-behind.',
      'Name invalidation, stampede, and penetration risks.',
      'Profile a backend without inventing a benchmark.',
    ],
    prerequisites: ['LES-080', 'LES-097'],
    simple: 'A cache is a nearby copy. It helps when the source is slow or expensive. It hurts when the copy is stale and the product needed the latest value.',
    technical: [
      'LES-080 covers cache strategies, eviction, and stampedes. This module applies those ideas to backend handlers. Application-level caches live in process memory and vanish on restart. Distributed caches such as Redis share state across instances. Database query caches and HTTP caches are other layers. Cache-aside reads the cache, and on a miss loads the source and fills the cache. Write-through updates cache and source together. Write-behind updates the cache and writes the source later, which can lose data on a crash. Read-through lets the cache library load the source on a miss. TTL expires a key. Invalidation deletes or updates a key when the source changes.',
      'A cache stampede happens when many callers miss the same expired key and all hit the database. Singleflight, locking, or early refresh reduces that herd. Cache penetration happens when callers request missing keys and every request hits the source. Negative caching or a bloom-style filter can help, with care. Eviction policies such as LRU drop keys when memory is full. Connection pooling, request batching, response compression, and smaller payloads are other backend performance tools. Profiling finds the slow span. This course does not invent latency numbers.',
      'Caching improves a read-heavy product page that can tolerate a short stale window. It creates consistency problems for inventory, balances, and authorization decisions that must be current. A cache of permission checks needs a revocation story. A teaching cache laboratory is an in-memory model, not a Redis server.',
      'Performance work starts with measurement: p95, error rate, pool wait, and cache hit ratio. A cache that hides a missing index can still leave writes slow. Payload optimization and compression help only after the expensive query is understood.',
    ].join('\n\n'),
    terms: [
      { term: 'Cache-aside', meaning: 'The application reads the cache and loads the source on a miss.' },
      { term: 'Stampede', meaning: 'Many callers miss the same key and overload the source together.' },
      { term: 'TTL', meaning: 'Time to live, after which a cached value is treated as expired.' },
      { term: 'Singleflight', meaning: 'Coalescing concurrent misses for the same key into one source load.' },
    ],
    diagram: ['Request', 'Cache lookup', 'Hit or miss', 'Database', 'Fill cache', 'Response'],
    example: 'A product page uses cache-aside with a 30 second TTL. An admin price change deletes the key so the next read is fresh.',
    steps: ['Measure the slow read.', 'Choose a strategy.', 'Set TTL and invalidation.', 'Protect against stampede.', 'Watch hit ratio and staleness.'],
    useCase: 'Checkout reads a cached stock count and oversells because invalidation was skipped after a reservation.',
    code: `async function getProduct(cache: Map<string, string>, db: { load(id: string): Promise<string> }, id: string) {
  const hit = cache.get(id);
  if (hit) return hit;
  const value = await db.load(id);
  cache.set(id, value);
  return value;
}`,
    mistakes: ['Caching authorization decisions without a revocation path.', 'Using a cache as the only copy of a write.', 'Reporting a teaching TTL as a measured production latency.'],
    exercise: 'Choose a cache strategy for a product catalog and for an account balance, and explain the difference.',
    assessment: 'When does write-behind risk losing a write?',
    interview: 'How do you stop a cache stampede after a popular key expires?',
    reading: 'LES-080, LES-097, and Redis documentation for eviction and persistence concepts.',
    connections: 'LES-080, the cache strategy laboratory, and the database route.',
  }),
  courseModule({
    id: 'file-storage',
    title: 'File storage and media processing',
    objectives: [
      'Design a safe upload path.',
      'Use object storage and authorized downloads.',
      'Refuse to trust a client filename or MIME type.',
    ],
    prerequisites: ['LES-081', 'LES-116'],
    simple: 'An uploaded file is untrusted bytes. The server validates, stores, and authorizes download. The original name is not a storage path.',
    technical: [
      'LES-081 covers presigned uploads and file validation. This module expands the backend storage design. Multipart requests carry files and fields. Streaming uploads avoid loading a large file entirely into memory. Object storage holds blobs by key. A presigned URL lets a client upload or download directly for a short time, which keeps large bytes off the application server. The application still authorizes who may request that URL.',
      'Validation checks size, allowlisted types, and magic bytes. The client Content-Type and extension can lie. Malware scanning is a later pipeline step, often asynchronous. Image processing and document processing should run in workers with resource limits. CDN delivery can cache public assets. Private files need authorized download, often a short-lived signed URL. Storage lifecycle policies expire or archive objects. Large files need range requests or multipart upload. Interrupted uploads need a resume token or a cleanup job for abandoned parts.',
      'Files should not be trusted because they can contain scripts, zip bombs, path tricks, or oversized payloads. A generated storage key prevents path traversal. The web root should not serve user uploads as executable content. Teaching upload laboratories check size, MIME, and filename rules. They do not store files on a real bucket.',
      'Download authorization is as important as upload validation. A guessed object key must not return another tenant file. Logs should record the object id, not the file bytes.',
    ].join('\n\n'),
    terms: [
      { term: 'Presigned URL', meaning: 'A short-lived URL that authorizes one upload or download without proxying all bytes through the app.' },
      { term: 'Magic bytes', meaning: 'File header bytes used to identify a real type.' },
      { term: 'Object storage', meaning: 'A blob store addressed by key rather than a local filesystem path.' },
      { term: 'Lifecycle policy', meaning: 'A rule that expires, archives, or deletes stored objects.' },
    ],
    diagram: ['Client', 'Authorize', 'Validate or presign', 'Object store', 'Scan or process', 'Authorized download'],
    example: 'A user asks to upload a PNG. The API returns a presigned URL. A worker later checks magic bytes and rejects a file that is actually HTML.',
    steps: ['Authenticate.', 'Authorize the upload.', 'Validate size and type.', 'Store under a generated key.', 'Process asynchronously.', 'Authorize download.'],
    useCase: 'The API saves the client filename under a public folder. A caller uploads ../../app.js and overwrites a server file.',
    code: `function storageKey(tenantId: string, objectId: string) {
  return tenantId + '/' + objectId;
}`,
    mistakes: ['Trusting the file extension.', 'Serving uploads from the application directory.', 'Returning a permanent public URL for a private file.'],
    exercise: 'Write the checks for a 5 MB PDF upload and a later authorized download.',
    assessment: 'Why is a client-supplied filename unsafe as a storage path?',
    interview: 'When should bytes go directly to object storage instead of through the API?',
    reading: 'LES-081, OWASP file upload guidance, and object storage signed URL docs.',
    connections: 'LES-081 and the file upload laboratory.',
  }),
  courseModule({
    id: 'reliability',
    title: 'Backend reliability engineering',
    objectives: [
      'Apply timeouts, retries, breakers, and load shedding.',
      'Separate liveness from readiness.',
      'Plan for database and queue outages.',
    ],
    prerequisites: ['LES-095', 'LES-110', 'LES-113'],
    simple: 'A backend fails in parts. Timeouts, isolation, and honest health checks keep one dependency from taking the whole process down.',
    technical: [
      'Step 39 and LES-095 cover SRE practice, circuit breakers, and bulkheads. This module applies those patterns inside a backend service. Every outbound call needs a timeout. Retries are only for safe or idempotent operations, with backoff and a bound. A circuit breaker opens after repeated failures and fails fast. A bulkhead isolates pools so one dependency cannot consume every thread or connection. Rate limiting and admission control protect the process. Load shedding rejects lower-priority work when the process is saturated. Backpressure tells producers to slow down. Graceful degradation returns a reduced response, such as a cached recommendation, instead of failing the whole page.',
      'A liveness check asks whether the process should be restarted. A readiness check asks whether the process should receive traffic. A database ping belongs in readiness, not in a liveness check that would restart every healthy pod during a database blip. LES-079 already warns about that restart storm. Graceful shutdown drains in-flight work. Failure isolation keeps a queue outage from blocking an unrelated read path when the product can degrade.',
      'Database outages, pool exhaustion, and queue outages need explicit behavior: fail the write, serve a stale read if allowed, or return 503 with Retry-After. Partial failure is normal in a multi-dependency request. Recovery includes reconnecting the pool, replaying safe jobs, and repairing dead letters. Teaching reliability laboratories simulate these states. They do not inject failure into a real cluster.',
      'An incident scenario: the payment provider slows down. Without a timeout, request threads pile up. With a timeout, retries without jitter, and no breaker, the provider gets a retry storm. The correct backend response is a timeout, a bounded retry, a breaker, and a user-visible pending state.',
    ].join('\n\n'),
    terms: [
      { term: 'Circuit breaker', meaning: 'A guard that stops calling a failing dependency for a time.' },
      { term: 'Bulkhead', meaning: 'An isolation boundary that keeps one dependency from exhausting shared resources.' },
      { term: 'Load shedding', meaning: 'Rejecting some work so the process can still serve higher-priority work.' },
      { term: 'Readiness', meaning: 'A signal that the instance is ready to receive traffic.' },
    ],
    diagram: ['Request', 'Timeout', 'Dependency', 'Breaker', 'Fallback or error', 'Health checks'],
    example: 'The recommendation service is down. Checkout still works. The page omits recommendations and records the dependency error.',
    steps: ['Set timeouts.', 'Bound retries.', 'Open a breaker on repeated failure.', 'Shed load when saturated.', 'Separate live and ready checks.', 'Degrade noncritical features.'],
    useCase: 'A readiness check is wired to liveness. A slow database restarts every API instance and makes the outage worse.',
    code: `function isReady(dbOk: boolean, queueOk: boolean) {
  return dbOk && queueOk;
}
function isLive(eventLoopDelayMs: number) {
  return eventLoopDelayMs < 1000;
}`,
    mistakes: ['Retrying a non-idempotent POST without a key.', 'Using one shared pool for every dependency.', 'Putting a downstream ping in the liveness probe.'],
    exercise: 'Write the failure behavior for checkout when the database is up and the payment provider times out.',
    assessment: 'Why is a database ping a poor liveness check?',
    interview: 'How do a circuit breaker and a retry policy work together?',
    reading: 'LES-095, LES-110, LES-113, and the SRE route.',
    connections: 'Step 39, the circuit breaker, load shedding, and timeout laboratories.',
  }),
  courseModule({
    id: 'observability',
    title: 'Backend observability and debugging',
    objectives: [
      'Emit structured logs, metrics, and traces.',
      'Investigate a slow API with request ids.',
      'Design alerts from SLIs rather than from a restart habit.',
    ],
    prerequisites: ['LES-110', 'LES-111', 'LES-112'],
    simple: 'A slow or failing API needs evidence: which request, which dependency, which percentile, and which recent change.',
    technical: [
      'Step 39 and LES-110 through LES-112 cover SRE telemetry. This module is the backend debugging method. Structured logs are key-value events, not only prose. Metrics count requests, errors, durations, pool wait, and queue depth. Distributed traces follow one request across handlers and services. Correlation ids and request ids join those signals. Error tracking groups exceptions. Latency percentiles show the tail. Throughput and error rate show load and failure. Resource utilization shows CPU, memory, and connections. Database observability includes slow queries and pool saturation. Queue observability includes age and dead letters.',
      'Profiling finds CPU or allocation hot spots. Memory leak diagnosis looks for growth over a soak, not only one heap snapshot. Production debugging starts from the user symptom, the request id, the release version, and the dependency spans. Restarting the server can hide a leak and drop evidence. Incident investigation asks what changed, what failed first, and which SLO burned.',
      'Alert design should page on user-facing symptoms and error-budget burn, not on every noisy log line. An SLI might be the share of successful checkout requests under a latency bound. An SLO is the target for that SLI. Teaching observability laboratories record synthetic fields. They are not a live metrics backend.',
      'A slow API investigation: confirm the symptom with p95, find a request id, inspect the trace, see whether time sat in the database, cache, or an external call, check recent deploys, and only then change code. A missing request id makes that path guesswork.',
    ].join('\n\n'),
    terms: [
      { term: 'Structured logging', meaning: 'Logs emitted as named fields that machines can query.' },
      { term: 'Trace', meaning: 'A record of spans that show where one request spent time.' },
      { term: 'SLI', meaning: 'A service level indicator, a measured user-facing signal.' },
      { term: 'SLO', meaning: 'A service level objective, the target for an SLI.' },
    ],
    diagram: ['Request id', 'Logs', 'Metrics', 'Trace spans', 'Alert', 'Investigation'],
    example: 'Checkout p95 rises. Traces show the payment span grew after a deploy. The team rolls back and keeps the request ids for the review.',
    steps: ['Capture the symptom.', 'Find a request id.', 'Read the trace.', 'Check dependencies and deploys.', 'Fix the cause.', 'Watch the SLI.'],
    useCase: 'On-call restarts the API whenever latency rises. The leak returns and the traces from the bad release are gone.',
    code: `function logRequest(requestId: string, route: string, durationMs: number, status: number) {
  console.log(JSON.stringify({ requestId, route, durationMs, status }));
}`,
    mistakes: ['Logging secrets.', 'Alerting only on CPU.', 'Debugging without a request id or release marker.'],
    exercise: 'Write the investigation steps for a slow GET /orders that has a request id.',
    assessment: 'Why is average latency a weak signal for a slow API?',
    interview: 'What fields belong in a backend request log?',
    reading: 'LES-110, LES-111, LES-112, and the SRE route.',
    connections: 'The observability, latency diagnosis, and tracing laboratories.',
  }),
  courseModule({
    id: 'scalability',
    title: 'Backend scalability and capacity engineering',
    objectives: [
      'Choose vertical or horizontal scale from a bottleneck.',
      'Estimate capacity without fabricating a benchmark.',
      'Name database, cache, and queue roles in a spike.',
    ],
    prerequisites: ['LES-096', 'LES-097', 'LES-098'],
    simple: 'Scale the bottleneck. Extra web instances do not help if the database pool or a single primary is already saturated.',
    technical: [
      'LES-096 through LES-098 and Steps 38, 39, 42, and 51 already teach capacity, load balancing, cloud scale, and distributed data. This module is the backend capacity view. Vertical scaling adds CPU or memory to one instance and has a ceiling. Horizontal scaling adds instances behind a load balancer or reverse proxy. Stateless services scale more easily. Connection limits, file descriptors, and pool size still bound each instance. Database bottlenecks often appear first: a single primary, missing indexes, or lock contention. Read replicas help read-heavy load if the product accepts lag. Partitioning and sharding split data when one node cannot hold or serve it.',
      'Queue-based load leveling absorbs spikes by accepting work quickly and processing it later. Caching reduces repeated reads. Autoscaling adds instances from a metric such as CPU or queue depth, with a cooldown so it does not flap. Capacity planning estimates request rate, payload size, and dependency cost. Resource limits prevent one instance from consuming a node. Traffic spikes need admission control. Cost-performance trade-offs include over-provisioning, cache memory, and replica lag.',
      'A capacity exercise uses stated assumptions. Example: 200 requests per second, each request needs 50 ms of instance time, so concurrency is about 10 by Little law if those numbers are given as planning inputs. The numbers are assumptions, not measurements from this platform. Do not publish invented benchmarks.',
      'A spike incident: a sale opens, request rate jumps, the pool wait grows, and p99 rises. Adding instances without raising pool or database capacity moves the bottleneck. Admission control and a queue for noncritical work keep checkout alive.',
    ].join('\n\n'),
    terms: [
      { term: 'Horizontal scaling', meaning: 'Adding more instances to share load.' },
      { term: 'Admission control', meaning: 'Refusing or delaying work before the process saturates.' },
      { term: 'Read replica', meaning: 'A copy of data used to serve reads, usually with some lag.' },
      { term: 'Load leveling', meaning: 'Using a queue to smooth a burst into later processing.' },
    ],
    diagram: ['Clients', 'Load balancer', 'Stateless API', 'Cache', 'Database', 'Queue'],
    example: 'A read-heavy catalog adds a cache and a replica. Writes still go to the primary. The team does not claim a measured RPS until a real test is run.',
    steps: ['Find the bottleneck.', 'Estimate with stated assumptions.', 'Scale the constrained tier.', 'Add admission control.', 'Watch saturation after the change.'],
    useCase: 'The team doubles API instances. The database pool wait grows and latency gets worse.',
    code: `function instancesNeeded(rps: number, perInstance: number) {
  return Math.ceil(rps / perInstance);
}`,
    mistakes: ['Scaling the API while ignoring the database.', 'Treating a planning estimate as a benchmark.', 'Keeping session state in process memory and then adding instances.'],
    exercise: 'Estimate instances needed for 400 rps if each instance is planned at 80 rps. Label the numbers as assumptions.',
    assessment: 'Why can extra API instances fail to fix a pool exhaustion incident?',
    interview: 'When does a read replica help, and when does lag make it the wrong tool?',
    reading: 'LES-096, LES-097, LES-098, and the workbench capacity lab.',
    connections: 'Steps 38, 39, 42, and 51, and the horizontal scaling laboratory.',
  }),
  courseModule({
    id: 'testing',
    title: 'Backend testing and verification',
    objectives: [
      'Choose unit, integration, contract, and API tests for a backend risk.',
      'Test auth, transactions, and queues with failure cases.',
      'Keep load results honest.',
    ],
    prerequisites: ['LES-053', 'LES-081'],
    simple: 'A backend test should prove a contract or a failure rule. A mocked database cannot prove a unique constraint.',
    technical: [
      'Step 52 and LES-053 cover testing engineering. This module applies that discipline to backends. Unit tests check a service with a fake repository. Integration tests check SQL, transactions, and migrations against a real test database. API tests send HTTP to a running app and assert status, body, and headers. Contract tests lock the request and response shape for a consumer. Database integration tests cover constraints and isolation. Authentication tests cover bad passwords, expired tokens, and missing cookies. Authorization tests cover IDOR and role denial. Concurrency tests cover races. Load, stress, and soak tests ask different questions and must name the environment. Failure injection stays in a controlled setting. Queue tests deliver a duplicate. Transaction tests roll back a partial write. Migration tests apply the change and rerun old queries.',
      'Fixtures must be deterministic. Test containers can start a real engine for CI. Mocking is appropriate for an external payment provider in a unit test and inappropriate when the risk is the SQL itself. End-to-end tests cover a few critical journeys and are slower. LES-081 already requires backend tests for uploads and jobs.',
      'Realistic failure cases include a duplicate payment key, a pool timeout, an expired token, a tenant mismatch, a dead-lettered job, and a migration that drops a column still in use. Teaching tests in this course do not load-test a shared production service.',
      'A passing happy-path test is not proof of auth, isolation, or idempotency. Each important backend failure needs a negative test.',
    ].join('\n\n'),
    terms: [
      { term: 'Contract test', meaning: 'A test that locks the request and response shape between a consumer and a provider.' },
      { term: 'Fixture', meaning: 'Known test data prepared before a test runs.' },
      { term: 'Test container', meaning: 'A disposable real dependency started for a test.' },
      { term: 'Soak test', meaning: 'A long run that looks for leaks and slow degradation.' },
    ],
    diagram: ['Unit', 'Integration', 'API', 'Contract', 'Failure', 'Release gate'],
    example: 'An authorization test requests another user invoice and expects 404. A unit test with a fake store cannot prove the SQL predicate.',
    steps: ['Name the risk.', 'Choose the test level.', 'Prepare fixtures.', 'Assert success and failure.', 'Keep production systems out of the test.'],
    useCase: 'The suite mocks the database and misses a missing unique email constraint. Production then accepts duplicate accounts.',
    code: `import test from 'node:test';
import assert from 'node:assert/strict';
test('rejects a short password', () => {
  assert.equal('short'.length < 8, true);
});`,
    mistakes: ['Mocking the database for a constraint test.', 'Skipping authorization tests.', 'Reporting a simulated load number as a production benchmark.'],
    exercise: 'Write the arrange, act, and assert steps for an idempotent payment retry test.',
    assessment: 'Why can a mocked store miss a unique constraint bug?',
    interview: 'Which backend risks need an integration test rather than a unit test?',
    reading: 'LES-053, LES-081, and the testing route.',
    connections: 'Step 52 and the testing laboratories on this route.',
  }),
  courseModule({
    id: 'deployment',
    title: 'Backend deployment and operations',
    objectives: [
      'Separate config, secrets, and build artifacts.',
      'Compare rolling, blue-green, and canary deploys.',
      'Plan migrations, health checks, and rollback.',
    ],
    prerequisites: ['LES-109', 'LES-054', 'LES-105'],
    simple: 'A production backend needs configuration, a repeatable artifact, a safe rollout, and a way back. A local start script is not a deploy.',
    technical: [
      'Steps 27 and 42 cover release readiness and cloud-native operations. This module is the backend operations view. Production configuration comes from the environment. Secrets stay out of images and logs. Docker packages a process and its runtime. A container deploy still needs a registry, a runtime, and health checks. This course does not claim a real Docker or cloud deploy unless that work is actually performed. Reverse proxies and TLS termination often sit in front of the app. Database migrations run in a controlled order and must stay compatible with the previous release during a rolling deploy.',
      'CI builds, tests, and publishes an artifact. CD promotes that artifact. Rolling deployment replaces instances gradually. Blue-green keeps two environments and switches traffic. Canary sends a small share of traffic to the new version. Rollback restores the previous artifact. A migration that already dropped a column may need a forward fix rather than a code-only rollback. Health checks decide whether an instance receives traffic. Process supervision restarts a crashed process. Infrastructure configuration should be reviewed like code. Runtime monitoring watches the new version separately. Backup and recovery are unproven until restore is tested.',
      'Do not claim a real deployment from this learning route. The deployment laboratory is a labeled state machine. It does not talk to a cluster.',
      'A safe backend release: migrate with expand and backfill, deploy the new code that can read old and new shapes, watch health and SLIs, then contract the old shape later.',
    ].join('\n\n'),
    terms: [
      { term: 'Rolling deployment', meaning: 'Replacing instances gradually while the service stays up.' },
      { term: 'Canary', meaning: 'Sending a small share of traffic to a new version first.' },
      { term: 'TLS termination', meaning: 'Decrypting HTTPS at a proxy before the application receives HTTP or re-encrypted traffic.' },
      { term: 'Rollback', meaning: 'Restoring the previous known-good release.' },
    ],
    diagram: ['Build', 'Test', 'Migrate', 'Roll out', 'Health', 'Monitor or rollback'],
    example: 'A canary shows a higher error rate. Traffic stays on the previous version. The migration had only added a nullable column, so rollback is safe.',
    steps: ['Build an artifact.', 'Run tests.', 'Apply a compatible migration.', 'Roll out with health checks.', 'Watch the new version.', 'Roll back or continue.'],
    useCase: 'A deploy drops a column while old instances still run. Those instances crash on every read.',
    code: `function rolloutDecision(errorRate: number, budget: number) {
  return errorRate > budget ? 'halt-and-rollback' : 'continue';
}`,
    mistakes: ['Putting secrets in the image.', 'Running a breaking migration during a rolling deploy.', 'Claiming a cloud deploy that was never performed.'],
    exercise: 'Write a rollout checklist for a backend that adds a nullable column.',
    assessment: 'Why can a code rollback fail after a destructive migration?',
    interview: 'How do rolling, blue-green, and canary deploys differ?',
    reading: 'LES-054, LES-105, LES-109, and the cloud route.',
    connections: 'Steps 27 and 42, and the deployment and migration laboratories.',
  }),
  courseModule({
    id: 'system-design',
    title: 'Backend system design',
    objectives: [
      'Design a backend from requirements through trade-offs.',
      'Separate an interview sketch from a production implementation.',
      'Cover API, data, failure, security, scale, and observability.',
    ],
    prerequisites: ['LES-096', 'LES-084', 'LES-098'],
    simple: 'A backend design starts with requirements and ends with failure, security, and operations. A box diagram is not a production system.',
    technical: [
      'This module walks practical backend designs: URL shortener, authentication service, notification service, file storage, payment processing, e-commerce, chat, job platform, analytics ingestion, multi-tenant SaaS, API gateway, search, rate limiting, and subscriptions. For each design the engineer names requirements, API contracts, data model, architecture, request flow, failure modes, security, scalability, observability, and trade-offs.',
      'An interview sketch can use a load balancer, a stateless API, a database, a cache, and a queue. A production implementation also needs migrations, idempotency, secret handling, tenant isolation, backups, SLOs, and a deploy plan. Payment processing in this course is an architecture exercise. It does not claim a real payment integration. A URL shortener needs a unique code, redirect rules, and abuse limits. An authentication service needs hashing, session or token rules, and revocation. A notification service needs preferences, retries, and idempotent delivery. File storage needs validation and authorized download. Chat needs ordering, auth, and reconnect. Analytics ingestion needs buffering and backpressure. A gateway needs auth, rate limits, and timeouts. Search needs an index and a freshness rule. Rate limiting needs a key, a window, and a 429 contract. Subscriptions need state, invoices, and webhook verification.',
      'The design workbench on this route records those decisions as a teaching model. It does not deploy the system.',
      'Distinguish simplified interview designs from production implementations in every write-up. Name what the sketch omitted.',
    ].join('\n\n'),
    terms: [
      { term: 'API gateway', meaning: 'An edge service that routes, authenticates, and limits calls to backend services.' },
      { term: 'Ingestion', meaning: 'Accepting a high volume of events and buffering them for later processing.' },
      { term: 'Interview sketch', meaning: 'A simplified design used to reason about trade-offs, not a production deploy.' },
      { term: 'Request flow', meaning: 'The path a call takes through components, including failure exits.' },
    ],
    diagram: ['Requirements', 'API', 'Data', 'Flow', 'Failure', 'Security', 'Scale', 'Observe'],
    example: 'A notification design accepts POST /notifications with an idempotency key, stores the intent, enqueues delivery, and returns 202. A retry with the same key does not enqueue a second send.',
    steps: ['Write requirements.', 'Define the API.', 'Model the data.', 'Draw the flow.', 'List failures and security checks.', 'Name scale and observability.', 'Separate sketch from production.'],
    useCase: 'An interview answer stops at three boxes and never mentions duplicate payments or tenant isolation.',
    code: `function designChecklist() {
  return ['requirements', 'api', 'data', 'flow', 'failure', 'security', 'scale', 'observe', 'tradeoffs'];
}`,
    mistakes: ['Treating an interview sketch as a production claim.', 'Omitting idempotency for payment or notification writes.', 'Forgetting tenant isolation on a SaaS design.'],
    exercise: 'Design a URL shortener with API, data model, failure modes, and one production gap the sketch omitted.',
    assessment: 'Why must a payment design mention idempotency even in an interview sketch?',
    interview: 'Walk through a notification service from API to retry and dead letter.',
    reading: 'LES-084, LES-096, LES-098, and the system design route.',
    connections: 'The system design laboratory and the HLD lessons.',
  }),
  courseModule({
    id: 'multi-tenant',
    title: 'Multi-tenant backend architecture',
    objectives: [
      'Choose a tenant isolation model.',
      'Enforce tenant-aware authorization on every query.',
      'Plan quotas, export, and deletion.',
    ],
    prerequisites: ['LES-082', 'LES-116', 'LES-066'],
    simple: 'A multi-tenant backend serves many customers from shared software. One missing tenant check can leak another customer data.',
    technical: [
      'A single-tenant system gives each customer a dedicated deploy or database. A multi-tenant system shares the application and, often, the database. Tenant identification can come from a subdomain, a header, a token claim, or a path, and the server must bind that identity to the authenticated principal. Shared database models use a tenant_id column and a predicate on every query. Separate database models isolate data more strongly and cost more to operate. Schema-per-tenant sits between those models and complicates migrations.',
      'Tenant-aware authorization checks the tenant and the role. Row-level security can enforce the predicate in the database, and the application must still set the tenant context correctly. Tenant data leakage often comes from a missing WHERE clause, a cache key without tenant, a log search that mixes tenants, or an object store prefix that is guessable. Tenant-specific configuration and feature flags must not cross tenants. Resource quotas and tenant rate limits stop one customer from exhausting the shared service. Billing integration meters usage. Tenant migrations must be staged. Data export and deletion are product and legal requirements.',
      'Isolation tests create two tenants and prove that tenant A cannot read tenant B rows, cache entries, files, or jobs. Teaching isolation laboratories use synthetic tenant ids. They do not connect to a real multi-tenant database.',
      'LES-066 covers sharding and can apply when a tenant becomes a hot key. The security lessons cover access control. This module makes tenant identity a required part of backend design.',
    ].join('\n\n'),
    terms: [
      { term: 'Tenant', meaning: 'A customer organization whose data and configuration must stay isolated.' },
      { term: 'Row-level security', meaning: 'A database policy that restricts rows by a tenant or user context.' },
      { term: 'Quota', meaning: 'A limit on storage, requests, or other resources for one tenant.' },
      { term: 'Noisy neighbor', meaning: 'A tenant whose load harms other tenants on shared infrastructure.' },
    ],
    diagram: ['Authenticate', 'Resolve tenant', 'Authorize', 'Tenant predicate', 'Row or deny'],
    example: 'A cache key product:42 is shared. Tenant B reads tenant A catalog. The key becomes tenantA:product:42.',
    steps: ['Identify the tenant from the authenticated context.', 'Authorize.', 'Add the tenant predicate.', 'Scope caches and files.', 'Test cross-tenant access.'],
    useCase: 'An admin API lists invoices by id without a tenant filter. A support tool then shows another customer invoice.',
    code: `function invoiceQuery(tenantId: string, invoiceId: string) {
  return { sql: 'SELECT id, total FROM invoices WHERE tenant_id = $1 AND id = $2', params: [tenantId, invoiceId] };
}`,
    mistakes: ['Trusting a tenant header without binding it to the session.', 'Caching without a tenant key.', 'Running a migration that locks every tenant table at once without a plan.'],
    exercise: 'Write isolation tests for two tenants reading the same invoice id pattern.',
    assessment: 'Why is a tenant header alone not tenant identification?',
    interview: 'Compare shared database, schema-per-tenant, and database-per-tenant isolation.',
    reading: 'LES-066, LES-082, LES-116, and row-level security documentation.',
    connections: 'The multi-tenant laboratory and the security module.',
  }),
  courseModule({
    id: 'advanced',
    title: 'Advanced backend engineering',
    objectives: [
      'Apply outbox, saga, and multi-region patterns without repeating distributed fundamentals.',
      'Choose consistency and resilience trade-offs for a backend.',
      'Plan architecture evolution from a modular monolith.',
    ],
    prerequisites: ['LES-093', 'LES-094', 'LES-095'],
    simple: 'Advanced backend work is about partial failure, consistency, and evolution. It builds on distributed systems lessons rather than repeating them.',
    technical: [
      'Steps 51 and 53 and LES-091 through LES-095 already teach clocks, consensus, sagas, outbox, circuit breakers, CQRS, and event sourcing. This module applies those patterns to backend services. A multi-region backend must decide where writes land, how reads are routed, and what lag users can see. Distributed transactions across services are usually avoided. A saga coordinates local transactions with compensating actions. The outbox pattern writes the business row and the event in one local transaction, then a relay publishes the event. The inbox pattern records processed message ids so a consumer can ignore duplicates. Event-driven architecture decouples producers and consumers and needs idempotency and ordering rules. CQRS and event sourcing are useful when read and write models or an audit log justify the extra machinery. They are not default CRUD tools.',
      'API gateways, service discovery, and service mesh integration appear when many services exist. Distributed locking and leader election need fencing tokens so a paused leader cannot write after a new leader starts. Consistency trade-offs must be named: read-your-writes, eventual lag, or a quorum read. Resilience patterns from earlier modules still apply. Backend security at scale includes tenant isolation, secret rotation, and gateway policy. Architecture evolution often starts with a modular monolith, extracts a service when a boundary and an operational need are clear, and keeps contracts compatible during the move.',
      'Teaching laboratories on this route do not run a real mesh, cluster, or multi-region deploy. They record decisions and failure rules.',
      'A realistic evolution: checkout and catalog start in one modular monolith. Catalog reads later need a separate scale profile. The team extracts catalog behind a versioned API, keeps checkout writes local, and adds an outbox for catalog update events.',
    ].join('\n\n'),
    terms: [
      { term: 'Outbox', meaning: 'A local table of events written with the business transaction and published later.' },
      { term: 'Inbox', meaning: 'A record of processed message ids used to ignore duplicates.' },
      { term: 'Saga', meaning: 'A sequence of local transactions with compensating actions after a failure.' },
      { term: 'Fencing token', meaning: 'A monotonic token that stops a stale lock holder from writing.' },
    ],
    diagram: ['Write', 'Local transaction', 'Outbox', 'Relay', 'Consumer inbox', 'Read model'],
    example: 'An order commit writes an OrderCreated row to the outbox. The relay publishes it. The email consumer stores the event id and sends once.',
    steps: ['Keep the local transaction.', 'Write the outbox row.', 'Publish later.', 'Dedupe in the inbox.', 'Compensate if a later saga step fails.'],
    useCase: 'A service writes the order and then publishes to a broker with no outbox. The process crashes after commit and the email never sends.',
    code: `function shouldExtractService(independentScale: boolean, independentDeploy: boolean) {
  return independentScale || independentDeploy ? 'consider-extract' : 'keep-modular-monolith';
}`,
    mistakes: ['Using a distributed transaction where a saga or outbox fits.', 'Extracting a service before the boundary is stable.', 'Repeating consensus internals instead of applying them to the backend.'],
    exercise: 'Write the outbox and inbox steps for an order confirmation email.',
    assessment: 'Why does an outbox need the same local transaction as the business write?',
    interview: 'When is a modular monolith still the better backend architecture?',
    reading: 'LES-093, LES-094, LES-095, the distributed route, and the software architecture route.',
    connections: 'Steps 51 and 53, and the advanced design laboratories.',
  }),
];

export const BACKEND_PATHS = [
  { id: 'path-backend-foundations', title: 'Backend foundations', lessonIds: ['LES-072', 'LES-079'] },
  { id: 'path-backend-runtime', title: 'Runtime and HTTP internals', lessonIds: ['LES-037', 'LES-079'] },
  { id: 'path-backend-api', title: 'API engineering', lessonIds: ['LES-084', 'LES-085', 'LES-086'] },
  { id: 'path-backend-data', title: 'Data access and transactions', lessonIds: ['LES-055', 'LES-058'] },
  { id: 'path-backend-auth', title: 'Authentication and authorization', lessonIds: ['LES-082', 'LES-083'] },
  { id: 'path-backend-security', title: 'Backend security', lessonIds: ['LES-114', 'LES-116'] },
  { id: 'path-backend-jobs', title: 'Jobs, cache, and files', lessonIds: ['LES-080', 'LES-081'] },
  { id: 'path-backend-reliability', title: 'Reliability and observability', lessonIds: ['LES-095', 'LES-110'] },
  { id: 'path-backend-scale', title: 'Scale, deploy, and tenancy', lessonIds: ['LES-097', 'LES-109'] },
  { id: 'path-backend-interview', title: 'Backend interview preparation', lessonIds: ['LES-079', 'LES-084', 'LES-096'] },
] as const;
