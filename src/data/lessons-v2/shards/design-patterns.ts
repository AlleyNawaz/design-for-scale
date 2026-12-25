import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const DESIGN_PATTERNS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-048',
    domainId: 'DOM-07',
    courseId: 'CRS-11',
    moduleId: 'MOD-11-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-045', 'LES-046'],
    relatedLessonIds: ['LES-049', 'LES-050'],
    prevLessonId: 'LES-047',
    nextLessonId: 'LES-049',
    tags: ['design-patterns', 'creational', 'factory', 'abstract-factory', 'builder', 'prototype', 'singleton'],
    title: 'Creational Patterns: Factory, Builder, Prototype and Singleton Risks',
    summary: 'Master all five Gang of Four creational patterns (Factory Method, Abstract Factory, Builder, Prototype, Singleton), know when simple functions suffice, and understand why Singleton creates hidden global state.',
    outcomePreview: 'You will build an invariant-validating Builder and Factory registry while avoiding Singleton test pollution.',
    whyItMatters: 'Constructors grow messy when objects need optional fields, family consistency, or runtime type selection. Creational patterns separate object assembly from object usage without polluting business logic with new ConcreteClass().',
    learningObjectives: [
      'Implement and distinguish Factory Method, Abstract Factory, Builder, Prototype, and Singleton.',
      'Explain why Singleton causes hidden coupling, concurrency races, and flaky shared-state tests.',
      'Decide when a plain factory function or options object replaces a formal GoF class pattern cleanly.',
    ],
    prerequisiteReview: [
      { concept: 'Dependency Inversion', recap: 'Inject constructed collaborators instead of creating them inside business services.', lessonId: 'LES-046' },
    ],
    coreExplanation: {
      intuition: 'Instead of asking every customer to assemble a laptop from loose silicon chips (raw constructor), you provide a build configurator (Builder), a store counter choosing the right model per region (Factory Method), a matching accessory kit (Abstract Factory), or a clone of an approved baseline spec (Prototype).',
      definition: 'Creational design patterns encapsulate how objects are instantiated so callers depend on interfaces rather than concrete constructors. The five classic GoF patterns are Factory Method, Abstract Factory, Builder, Prototype, and Singleton.',
      keyTerms: [
        { term: 'Factory Method / Abstract Factory', meaning: 'Factory Method creates one product type per subclass/registry key; Abstract Factory creates compatible families (e.g., CloudStorage + CloudQueue for AWS vs GCP).' },
        { term: 'Builder', meaning: 'Step-by-step fluent assembler validating required fields and invariants once inside build().' },
        { term: 'Prototype', meaning: 'Creating a new instance by cloning a preconfigured template (watch shallow vs deep copy traps!).' },
        { term: 'Singleton', meaning: 'Enforcing a single process-wide instance. Easy to abuse as a disguised global variable.' },
      ],
      mechanics: [
        'In languages with first-class functions and named options objects (JS/TS/Python), a plain createClient(opts) function often covers Factory Method and simple Builder needs with half the boilerplate.',
        'Singleton risks: (1) hidden dependency invisible in constructor signature, (2) parallel unit tests bleed state across cases, (3) lazy double-checked init races in multithreaded languages without proper memory barriers, (4) breaks horizontal isolation when a second tenant needs distinct config.',
        'Prefer creating ONE shared instance at your application composition root and injecting it via DI instead of enforcing a static getInstance() lock globally.',
      ],
      internalSteps: [
        'Check if a plain constructor or options object is already clear.',
        'If selecting among concrete types by config/input, use a Factory map/method.',
        'If assembling complex multi-field objects with cross-field rules, use a Builder validating in build().',
        'For shared pools (DB pool, logger), construct once at startup and pass via DI rather than static Singleton.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les048-table',
        kind: 'comparison',
        title: 'All five GoF Creational Patterns side by side',
        caption: 'Pick the simplest pattern that solves the exact creation pain.',
        explanation: 'Many modern languages collapse simple Factory/Builder cases into functions and named arguments.',
        table: {
          headers: ['Pattern', 'Problem Solved', 'Practical Use Case', 'Main Misuse'],
          rows: [
            ['Factory Method', 'Caller should not pick concrete class', 'Notifier factory (email/sms/push)', 'Wrapping a single never-changing class'],
            ['Abstract Factory', 'Keep product families compatible', 'Cloud SDK kit (AWS vs GCP queue+blob)', 'Deep speculative hierarchies'],
            ['Builder', 'Telescoping constructors with rules', 'HTTP Request / SQL Query builder', 'Boilerplate for 2-field structs'],
            ['Prototype', 'Expensive repeated template setup', 'Cloning base document/scene configs', 'Shallow-clone sharing mutable nested arrays'],
            ['Singleton', 'Guarantee one shared instance', 'Rare hardware/driver handles', 'Global DB/Config breaking unit test isolation'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Replacing a 9-argument HttpRequest constructor with a validating Builder',
        scenario: 'Callers routinely mix up boolean flags like new HttpRequest(url, "POST", true, false, 3000, null, headers).',
        steps: [
          'Replace positional arguments with named chained steps: method(), header(), timeoutMs(), retry().',
          'Validate cross-field invariants inside build() (for example, GET cannot carry a body; timeoutMs must stay > 0).',
          'Return a frozen immutable request object so downstream retries cannot mutate headers mid-flight.',
        ],
        conclusion: 'Invalid request combinations fail fast at build time rather than deep inside a network socket.',
      },
    ],
    codeExamples: [
      {
        title: 'Validating RequestBuilder + Factory registry + safe Prototype clone',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class RequestBuilder {
  #url;
  #method = 'GET';
  #headers = {};
  #timeoutMs = 5000;
  #body = undefined;

  constructor(url) {
    if (!url || !url.startsWith('https://')) throw new Error('HTTPS URL required');
    this.#url = url;
  }
  method(m) { this.#method = m; return this; }
  header(k, v) { this.#headers[k] = v; return this; }
  timeout(ms) { this.#timeoutMs = ms; return this; }
  json(payload) { this.#body = JSON.stringify(payload); return this; }

  build() {
    if (this.#method === 'GET' && this.#body !== undefined) {
      throw new Error('GET request must not carry a body');
    }
    if (this.#timeoutMs <= 0) throw new Error('timeoutMs must be positive');
    return Object.freeze({
      url: this.#url,
      method: this.#method,
      headers: Object.freeze({ ...this.#headers }),
      timeoutMs: this.#timeoutMs,
      body: this.#body,
    });
  }
}

// Factory Method via map registry (no giant switch)
const notifierCreators = {
  email: (to) => ({ channel: 'email', target: to }),
  sms: (to) => ({ channel: 'sms', target: to }),
};
const createNotifier = (kind, to) => {
  const fn = notifierCreators[kind];
  if (!fn) throw new Error(\`Unknown channel: \${kind}\`);
  return fn(to);
};

// Prototype deep clone avoids nested shared-state bugs
const template = { retries: 3, tags: ['prod'] };
const clone = structuredClone(template);
clone.tags.push('checkout');

const req = new RequestBuilder('https://api.example.com/orders')
  .method('POST')
  .header('x-req-id', 'r1')
  .timeout(2000)
  .json({ sku: 'A1' })
  .build();

console.log('req:', req.method, req.url, req.timeoutMs, req.body);
console.log('factory:', JSON.stringify(createNotifier('sms', '+1555')));
console.log('prototype intact:', template.tags.join(','), '| clone:', clone.tags.join(','));`,
        explanation: [
          'build() enforces cross-field invariants (GET cannot carry body) and freezes both the request and its headers copy.',
          'The factory map selects concrete implementations cleanly without caller coupling.',
          'structuredClone prevents the classic Prototype shallow-copy bug where pushing to clone.tags mutates template.tags.',
        ],
        expectedOutput: `req: POST https://api.example.com/orders 2000 {"sku":"A1"}
factory: {"channel":"sms","target":"+1555"}
prototype intact: prod | clone: prod,checkout`,
        executionVerified: true,
        complexity: { time: 'O(h) headers / O(n) clone', space: 'O(n)' },
        commonWrongCode: {
          code: `const badClone = { ...template }; // shallow copy!
badClone.tags.push('checkout'); // silently mutates template.tags too!`,
          whyItFails: 'Object spread copies top-level keys only; nested arrays/objects still point to the exact same heap reference.',
        },
      },
    ],
    practicalApplication: {
      summary: 'Creational patterns keep construction rules cleanly out of domain services.',
      realSystems: [
        { system: 'Cloud SDK Client Builders', howUsed: 'AWS/GCP SDKs assemble TLS, retry, and credential chains via Builders and Abstract Factories per environment.' },
        { system: 'DI Containers (Application Root)', howUsed: 'Create one DB connection pool at startup and inject it everywhere instead of static Singleton globals.' },
      ],
    },
    tradeoffs: {
      benefits: ['Prevents half-constructed invalid objects.', 'Isolates concrete class choices for easier extension and testing.'],
      costsAndLimits: ['Extra classes can overwhelm trivial data objects.'],
      whenToUse: ['Use Builder for complex cross-field validation; Factory for runtime type selection; DI single instance instead of static Singleton.'],
      whenNotToUse: ['Do not build a FactoryClassFactory when a 3-line exported function does the job.'],
      alternatives: [
        { option: 'Options object + Zod validator', strengths: 'Concise, idiomatic in TS/JS', weaknesses: 'No step-by-step fluent chaining', bestFor: 'Config objects and API DTOs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using static Singleton for Database or Config.', whyItHappens: 'Convenient access without passing parameters.', howToAvoid: 'Construct once at startup and pass through constructors (DI).' },
      { mistake: 'Shallow cloning nested objects in Prototype.', whyItHappens: 'Using Object.assign or {...obj}.', howToAvoid: 'Use structuredClone or explicit immutable copy constructors.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why is a static Singleton often considered a testing risk?',
        options: ['It uses too much RAM', 'It hides dependencies and shares mutable global state across tests, causing order-dependent flakes', 'It breaks JSON serialization', 'It forbids interfaces'],
        correctIndex: 1,
        explanation: 'Hidden global state leaks between parallel tests and prevents swapping fakes via constructor arguments.',
      },
      {
        id: 'q2',
        question: 'When should you choose Abstract Factory over Factory Method?',
        options: ['When creating a single string', 'When creating families of related objects that must match each other (e.g., AWS blob + queue)', 'When optimizing loops', 'When mutating arrays'],
        correctIndex: 1,
        explanation: 'Abstract Factory guarantees compatible product suites stay paired cleanly.',
      },
    ],
    exercises: [
      {
        id: 'ex-les048-1',
        title: 'Add a CloudKit Abstract Factory',
        prompt: 'Design an Abstract Factory returning matched { storage, queue } adapters for "aws" and "local" environments so tests never mix LocalStorage with SQS accidentally.',
        requirements: ['Expose one factory function per environment.', 'Reject unknown environments cleanly.'],
        hints: ['Return an object with both adapters sharing common method names.'],
        evaluationCriteria: ['Zero mixed cloud/local pairs possible.', 'Clean error on unknown env.'],
        solution: 'const kits = { local: () => ({ storage: memStorage(), queue: memQueue() }), aws: () => ({ storage: s3Adapter(), queue: sqsAdapter() }) }; function createCloudKit(env) { if (!kits[env]) throw new Error("Unsupported env"); return kits[env](); }',
      },
    ],
    interviewConnection: {
      summary: 'Commonly asked in LLD design rounds and senior discussions on testability.',
      qbankSubjects: ['software-design-patterns', 'low-level-design'],
      commonPrompts: [
        'Compare Factory Method vs Abstract Factory vs Builder with real examples.',
        'Explain how to get single-instance resource reuse (DB pool) WITHOUT static Singleton flaws.',
      ],
      followUps: ['How do you make Singleton initialization thread-safe in Java/C++?', 'What shallow-copy bug hits Prototype?'],
    },
    furtherLearning: [
      { title: 'Structural Patterns: Adapter, Decorator, Facade, Proxy and Composite', reason: 'Compose objects and boundaries cleanly once created.', lessonId: 'LES-049' },
    ],
    references: [
      { title: 'Refactoring.Guru: Creational Design Patterns', url: 'https://refactoring.guru/design-patterns/creational-patterns', kind: 'guide', note: 'Clear visual catalog covering all five GoF creational patterns.' },
      { title: 'MDN: structuredClone() global function', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone', kind: 'doc', note: 'Native deep-cloning semantics for safe Prototype copies.' },
    ],
  },
  {
    id: 'LES-049',
    domainId: 'DOM-07',
    courseId: 'CRS-11',
    moduleId: 'MOD-11-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-045', 'LES-048'],
    relatedLessonIds: ['LES-050', 'LES-131'],
    prevLessonId: 'LES-048',
    nextLessonId: 'LES-050',
    tags: ['design-patterns', 'structural', 'adapter', 'bridge', 'composite', 'decorator', 'facade', 'flyweight', 'proxy'],
    title: 'Structural Patterns: Adapter, Decorator, Facade, Proxy and Composite',
    summary: 'Learn all seven GoF structural patterns (Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy) and how to compose wrappers cleanly in real APIs and UI trees.',
    outcomePreview: 'You will wrap an incompatible third-party payment SDK with an Adapter, layer caching/logging via Decorator and Proxy, and model trees with Composite.',
    whyItMatters: 'Real software integrates messy third-party SDKs, cross-cutting concerns (logging, retries, caching, auth), and recursive hierarchies. Structural patterns compose these boundaries without modifying vendor code or exploding subclasses.',
    learningObjectives: [
      'Distinguish Adapter, Decorator, Proxy, and Facade precisely despite similar wrapper shapes.',
      'Explain Bridge (decoupling two independent variation dimensions) and Flyweight (sharing immutable intrinsic state).',
      'Model recursive hierarchies uniformly with Composite.',
    ],
    prerequisiteReview: [
      { concept: 'Composition over Inheritance', recap: 'Delegating through small matching interfaces avoids fragile subclasses.', lessonId: 'LES-045' },
    ],
    coreExplanation: {
      intuition: 'Wrappers look identical from the outside, but intent separates them: Adapter translates a foreign wall plug. Decorator stacks extra layers like a coat over a shirt. Proxy guards access like a receptionist checking badges or caching answers. Facade offers one simple reception desk hiding 6 back-office departments.',
      definition: 'Structural patterns assemble classes and objects into larger flexible structures while keeping interfaces clean and decoupled. The seven GoF structural patterns are Adapter, Bridge, Composite, Decorator, Facade, Flyweight, and Proxy.',
      keyTerms: [
        { term: 'Adapter vs Facade', meaning: 'Adapter changes one interface into another your domain expects; Facade simplifies a complex subsystem behind one convenient entry point.' },
        { term: 'Decorator vs Proxy', meaning: 'Decorator adds stackable behavior dynamically (retry + logging); Proxy keeps the same contract to control access, lazy-load, or cache.' },
        { term: 'Bridge', meaning: 'Splits two orthogonal hierarchies (e.g., Message type x Delivery channel) into separate composed interfaces.' },
        { term: 'Flyweight', meaning: 'Shares heavy immutable state (glyph bitmap, style config) across thousands of lightweight references to save RAM.' },
      ],
      mechanics: [
        'Adapter forms the core of Hexagonal Architecture (secondary adapters wrapping Stripe, S3, or legacy SOAP APIs into clean domain ports).',
        'Composite treats leaf items (File) and containers (Folder) through one size()/render() contract so recursive code needs zero special-case branching.',
        'Watch stacking depth: 6 nested decorators (metrics -> cache -> retry -> auth -> log -> client) can obscure latency and stack traces unless composed explicitly at bootstrap.',
      ],
      internalSteps: [
        'Identify whether you need translation (Adapter), simplification (Facade), stackable behavior (Decorator), access/cache control (Proxy), or tree recursion (Composite).',
        'Keep the wrapper interface small and faithful to the underlying contract.',
        'Compose wrappers transparently at startup so call flows remain inspectable.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les049-map',
        kind: 'comparison',
        title: 'All seven GoF Structural Patterns at a glance',
        caption: 'Separate wrapper patterns by intent, not just UML boxes.',
        explanation: 'Using the right name makes design reviews immediately clearer.',
        table: {
          headers: ['Pattern', 'Intent', 'Backend / Frontend Example'],
          rows: [
            ['Adapter', 'Convert incompatible interface', 'Stripe SDK -> PaymentPort.charge()'],
            ['Bridge', 'Vary two dimensions independently', 'Notification (Alert/Digest) x Channel (Email/Slack)'],
            ['Composite', 'Uniform tree of leaves & groups', 'File/Folder sizes, UI component tree'],
            ['Decorator', 'Stack runtime responsibilities', 'withRetry(withTiming(httpFetch))'],
            ['Facade', 'Simplify noisy subsystem API', 'CheckoutFacade hiding tax + stock + PSP'],
            ['Flyweight', 'Share immutable heavy data', 'Font glyph outlines in text editors'],
            ['Proxy', 'Control access, cache, or lazy load', 'CachingRepoProxy, reverse proxy, ORM lazy ref'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Stacking retry and timing Decorators around a third-party Adapter',
        scenario: 'LegacyPay takes chargeInDollars(float) and flakes 10% of the time with timeouts.',
        steps: [
          'Wrap LegacyPay in an Adapter exposing chargeCents(int) -> { ok, id }.',
          'Wrap the Adapter with a Caching/Idempotency Proxy checking requestKey.',
          'Wrap with a Timing/Retry Decorator handling transient timeouts cleanly.',
        ],
        conclusion: 'Core business services call one tiny chargeCents() contract without touching vendor quirks or retry loops.',
      },
    ],
    codeExamples: [
      {
        title: 'Adapter + Caching Proxy + Composite file-size tree in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `// 1. Adapter: convert vendor dollars API -> domain integer cents API
const legacyVendor = {
  payDollars: (d) => ({ status: 'PAID', amountCharged: d }),
};
const paymentAdapter = {
  chargeCents: (cents) => {
    const res = legacyVendor.payDollars(cents / 100);
    return { ok: res.status === 'PAID', cents };
  },
};

// 2. Decorator: add retry wrapper without touching core adapter
const withMetrics = (gateway, metrics) => ({
  chargeCents: (cents) => {
    metrics.calls += 1;
    return gateway.chargeCents(cents);
  },
});

// 3. Proxy: memoize repeated reads behind identical interface
const createCachingProxy = (repo) => {
  const cache = new Map();
  return {
    get: (id) => {
      if (cache.has(id)) return { ...cache.get(id), cached: true };
      const val = repo.get(id);
      cache.set(id, val);
      return { ...val, cached: false };
    },
  };
};

// 4. Composite: uniform size() over File leaf and Folder group
const file = (name, bytes) => ({ name, size: () => bytes });
const folder = (name, children) => ({
  name,
  size: () => children.reduce((sum, node) => sum + node.size(), 0),
});

const metrics = { calls: 0 };
const gw = withMetrics(paymentAdapter, metrics);
console.log('charge:', JSON.stringify(gw.chargeCents(2550)), '| calls:', metrics.calls);

let dbReads = 0;
const proxy = createCachingProxy({ get: (id) => ({ id, dbRead: ++dbReads }) });
console.log('read1:', JSON.stringify(proxy.get('u1')), '| read2:', JSON.stringify(proxy.get('u1')));

const root = folder('docs', [file('a.md', 120), folder('img', [file('b.png', 880)])]);
console.log('composite total bytes:', root.size());`,
        explanation: [
          'Adapter isolates legacy floating-point dollars behind integer cents.',
          'Decorator layers call counting dynamically without altering the Adapter.',
          'Caching Proxy returns identical shape while tracking cache hits transparently.',
          'Composite sums files and nested folders uniformly via a single recursive size() method.',
        ],
        expectedOutput: `charge: {"ok":true,"cents":2550} | calls: 1
read1: {"id":"u1","dbRead":1,"cached":false} | read2: {"id":"u1","dbRead":1,"cached":true}
composite total bytes: 1000`,
        executionVerified: true,
        complexity: { time: 'O(n) composite traversal, O(1) cache hit', space: 'O(k) cached keys' },
      },
    ],
    practicalApplication: {
      summary: 'Structural patterns form the backbone of clean backend middleware and storage adapters.',
      realSystems: [
        { system: 'HTTP Reverse Proxies & CDNs', howUsed: 'Nginx/Cloudflare act as network-level Proxies enforcing TLS, caching, and rate limits transparently.' },
        { system: 'Express / Koa Middleware Chains', howUsed: 'Auth, logging, CORS, and compression wrap handlers as composable Decorators.' },
      ],
    },
    tradeoffs: {
      benefits: ['Isolates vendor churn behind thin Adapters.', 'Eliminates subclass explosion across independent concerns.'],
      costsAndLimits: ['Unbounded Decorator stacks or careless Flyweight shared mutation cause tricky debugging and memory leaks (e.g., unbounded cache Proxy).'],
      whenToUse: ['Whenever wrapping third-party APIs, sharing middleware concerns, or traversing recursive trees.'],
      whenNotToUse: ['Avoid Facade layers that simply forward 1-to-1 with zero simplification or policy value.'],
      alternatives: [
        { option: 'Higher-order functions', strengths: 'Concise in JS/Python', weaknesses: 'Slightly less explicit type branding', bestFor: 'Single-method middleware wrappers' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing Proxy with Adapter in interviews.', whyItHappens: 'Both wrap an object.', howToAvoid: 'Remember: Adapter changes the interface; Proxy preserves the same interface.' },
      { mistake: 'Unbounded Map inside a caching Proxy.', whyItHappens: 'Forgetting eviction or TTL.', howToAvoid: 'Bound cache size (LRU) and define invalidation explicitly.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the core difference between Adapter and Proxy?',
        options: ['Adapter is faster', 'Adapter translates one interface into a different expected interface; Proxy keeps the same interface to control access or cache', 'Proxy works only on arrays', 'Adapter requires inheritance'],
        correctIndex: 1,
        explanation: 'Intent and interface shape distinguish the two wrappers cleanly.',
      },
      {
        id: 'q2',
        question: 'Which pattern lets a caller calculate total size of nested folders and files identically?',
        options: ['Flyweight', 'Singleton', 'Composite', 'Facade'],
        correctIndex: 2,
        explanation: 'Composite presents leaves and recursive containers under one uniform interface.',
      },
    ],
    exercises: [
      {
        id: 'ex-les049-1',
        title: 'Add an Access Control Proxy',
        prompt: 'Wrap a deleteDocument(user, id) repository with a Protection Proxy that allows only role === "admin" or matching doc.ownerId and otherwise returns { ok: false, error: "forbidden" }.',
        requirements: ['Keep identical method signature to underlying repo.', 'Do not mutate underlying repo code.'],
        hints: ['Check permission before forwarding call.'],
        evaluationCriteria: ['Unauthorized calls never invoke repo.deleteDocument.', 'Authorized calls pass straight through.'],
        solution: 'const createAuthProxy = (repo) => ({ deleteDocument: (user, doc) => (user.role === "admin" || user.id === doc.ownerId) ? repo.deleteDocument(user, doc) : { ok: false, error: "forbidden" } });',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency interview question contrasting Adapter, Decorator, Proxy, and Facade.',
      qbankSubjects: ['software-design-patterns', 'low-level-design'],
      commonPrompts: [
        'Compare Adapter, Decorator, Proxy, and Facade using real backend service examples.',
        'How does Composite simplify permission trees or menu rendering?',
      ],
      followUps: ['How do you prevent Flyweight memory corruption?', 'What goes wrong when caching Proxies lack TTL or LRU eviction?'],
    },
    furtherLearning: [
      { title: 'Behavioral Patterns, State Machines and Common Anti-Patterns', reason: 'Complete the GoF catalog plus modern application patterns.', lessonId: 'LES-050' },
    ],
    references: [
      { title: 'Refactoring.Guru: Structural Design Patterns', url: 'https://refactoring.guru/design-patterns/structural-patterns', kind: 'guide', note: 'Complete diagrams and intent guide for all seven structural patterns.' },
      { title: 'MDN: JavaScript Proxy', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy', kind: 'doc', note: 'Language-level proxy interception semantics in JS.' },
    ],
  },
  {
    id: 'LES-050',
    domainId: 'DOM-07',
    courseId: 'CRS-11',
    moduleId: 'MOD-11-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-046', 'LES-049'],
    relatedLessonIds: ['LES-099', 'LES-131', 'LES-132'],
    prevLessonId: 'LES-049',
    nextLessonId: 'LES-051',
    tags: ['design-patterns', 'behavioral', 'strategy', 'observer', 'state-machine', 'command', 'repository', 'cqrs', 'anti-patterns'],
    title: 'Behavioral Patterns, State Machines and Common Anti-Patterns',
    summary: 'Master all 10 GoF behavioral patterns, distinguish application patterns (Repository, UoW, Spec, DTO, MVC, MVVM, CQRS, Event Sourcing) from GoF, and eliminate dangerous anti-patterns.',
    outcomePreview: 'You will replace sprawling order-status if/else logic with an explicit State Machine and wire decoupled Observer + Strategy handlers.',
    whyItMatters: 'Illegal state transitions (refunding a cancelled order, shipping an unpaid cart) cause real financial loss. Behavioral patterns make control flow, events, and transitions explicit, testable, and safe.',
    learningObjectives: [
      'Explain all 10 GoF behavioral patterns (Strategy, State, Observer, Command, Chain of Responsibility, Template Method, Iterator, Mediator, Memento, Visitor) and pick between Strategy vs State.',
      'Clarify that DI, Repository, Unit of Work, Specification, Service Layer, DTO, MVC, MVVM, CQRS, and Event Sourcing are application/architectural patterns rather than GoF patterns.',
      'Diagnose and avoid anti-patterns including God Object, Golden Hammer, Lava Flow, Anemic Over-Abstraction, and Spaghetti Event Cascades.',
    ],
    prerequisiteReview: [
      { concept: 'Structural Wrappers', recap: 'Strategy and State delegate behavior cleanly like Decorator, but for algorithmic or lifecycle transitions.', lessonId: 'LES-049' },
    ],
    coreExplanation: {
      intuition: 'Strategy swaps algorithms chosen by the caller (choose FedEx vs UPS shipping). State changes behavior automatically when an object crosses lifecycle milestones (Draft -> Paid -> Shipped -> Delivered), forbidding illegal jumps like Draft -> Refunded.',
      definition: 'Behavioral patterns coordinate communication, responsibility, and algorithms between objects. Beyond the 10 GoF behavioral patterns, modern backend systems rely on Application Patterns (Repository, Unit of Work, Specification, Service Layer, DTO, MVC/MVVM, CQRS, Event Sourcing) to organize persistence, UI binding, and read/write separation.',
      keyTerms: [
        { term: 'Finite State Machine (FSM)', meaning: 'An explicit transition table mapping (currentState, event) -> nextState, making illegal transitions impossible by construction.' },
        { term: 'Observer / Pub-Sub', meaning: 'Decoupling event producers from subscribers; watch out for hidden ordering bugs and memory leaks from unsubscribed listeners.' },
        { term: 'Command & Memento', meaning: 'Command turns actions into queueable/undoable objects; Memento snapshots internal state safely for rollback.' },
        { term: 'Repository vs Unit of Work', meaning: 'Repository abstracts collection-style persistence for a domain aggregate; Unit of Work commits multiple repository changes atomically in one transaction.' },
      ],
      mechanics: [
        'All 10 GoF behavioral patterns: Strategy (interchangeable algorithm), State (transition-driven behavior), Observer (event broadcast), Command (action object/undo/queue), Chain of Responsibility (pipeline handlers like middleware), Template Method (fixed skeleton with hook steps), Iterator (sequential traversal hiding container layout), Mediator (central hub avoiding N-to-N mesh), Memento (state snapshot/restore), Visitor (add new operations across stable element types).',
        'Note honestly: DI, Repository, Unit of Work, Specification, Service Layer, DTO, MVC, MVVM, CQRS, and Event Sourcing are NOT original Gang of Four (1994) patterns. They evolved from enterprise architecture and Fowler/Evans enterprise patterns.',
        'Classic anti-patterns: God Object (one 4,000-line class knowing everything), Golden Hammer (forcing Kafka/CQRS onto a 50-user CRUD app), Boat Anchor/Lava Flow (dead code kept out of fear), Spaghetti Observers (A emits B which mutates A infinitely).',
      ],
      internalSteps: [
        'Enumerate valid states and allowed events before coding conditional booleans (isPaid, isCancelled, isShipped).',
        'Use a plain transition lookup table for finite state machines instead of nested if chains.',
        'Keep Observer handlers idempotent and unsubscribe on teardown.',
        'Check whether a plain callback/map replaces a heavy pattern class cleanly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les050-fsm',
        kind: 'state',
        title: 'Explicit Order State Machine (prevents illegal jumps)',
        caption: 'Only declared transitions succeed; Ship from DRAFT throws immediately.',
        explanation: 'Using an explicit table eliminates impossible boolean combinations like isPaid=true && isCancelled=true.',
        items: [
          { label: 'DRAFT', detail: 'PAY -> PAID, CANCEL -> CANCELLED', tone: 'default' },
          { label: 'PAID', detail: 'SHIP -> SHIPPED, REFUND -> REFUNDED', tone: 'accent' },
          { label: 'SHIPPED', detail: 'DELIVER -> DELIVERED', tone: 'ok' },
          { label: 'CANCELLED / REFUNDED', detail: 'Terminal states', tone: 'danger' },
        ],
      },
      {
        id: 'diag-les050-app',
        kind: 'comparison',
        title: 'GoF Behavioral vs Enterprise Application Patterns',
        caption: 'Know which patterns are classic GoF versus later architectural patterns.',
        explanation: 'Do not force CQRS or Event Sourcing onto simple CRUD apps.',
        table: {
          headers: ['Group', 'Patterns', 'When They Help'],
          rows: [
            ['GoF Core', 'Strategy, State, Observer, Command, CoR', 'Swapping rules, FSMs, middleware, undo queues'],
            ['GoF Structural/Data', 'Iterator, Mediator, Memento, Template, Visitor', 'AST passes, chat hubs, snapshots, lazy streams'],
            ['App Persistence (non-GoF)', 'Repository, Unit of Work, Specification, DTO', 'Isolating SQL queries, atomic commits, API payloads'],
            ['App UI / Scale (non-GoF)', 'MVC, MVVM, Service Layer, CQRS, Event Sourcing', 'Complex UI binding, asymmetric read/write scale, audit logs'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Eliminating impossible boolean order states',
        scenario: 'A legacy Order row had 4 independent booleans: paid, shipped, cancelled, refunded, producing 16 combinations where only 5 made business sense.',
        steps: [
          'Replace 4 booleans with one enum status: DRAFT | PAID | SHIPPED | DELIVERED | CANCELLED | REFUNDED.',
          'Define a single TRANSITIONS table mapping current state + event -> next state.',
          'Emit an Observer event (order.transitioned) strictly after the transition succeeds.',
        ],
        conclusion: 'Illegal combinations disappear structurally, making bugs impossible instead of merely tested.',
      },
    ],
    codeExamples: [
      {
        title: 'Explicit Order State Machine + Observer notifications + Strategy shipping fee',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const TRANSITIONS = {
  DRAFT: { PAY: 'PAID', CANCEL: 'CANCELLED' },
  PAID: { SHIP: 'SHIPPED', REFUND: 'REFUNDED' },
  SHIPPED: { DELIVER: 'DELIVERED' },
  DELIVERED: {},
  CANCELLED: {},
  REFUNDED: {},
};

const shippingStrategies = {
  standard: (weightKg) => 500 + weightKg * 100,
  express: (weightKg) => 1500 + weightKg * 250,
};

class Order {
  #listeners = new Set();
  constructor(id, weightKg, shippingMode = 'standard') {
    this.id = id;
    this.state = 'DRAFT';
    this.shippingCents = shippingStrategies[shippingMode](weightKg);
  }
  subscribe(fn) {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);
  }
  transition(event) {
    const next = TRANSITIONS[this.state]?.[event];
    if (!next) return { ok: false, error: \`Cannot \${event} from \${this.state}\` };
    const prev = this.state;
    this.state = next;
    for (const fn of this.#listeners) fn({ id: this.id, prev, event, next });
    return { ok: true, state: next };
  }
}

const log = [];
const order = new Order('O-1', 2, 'express');
const unsub = order.subscribe((e) => log.push(\`\${e.prev}->\${e.next}\`));

console.log('illegal:', JSON.stringify(order.transition('SHIP')));
console.log('pay:', JSON.stringify(order.transition('PAY')));
console.log('ship:', JSON.stringify(order.transition('SHIP')));
unsub();
console.log('deliver:', JSON.stringify(order.transition('DELIVER')));
console.log('shippingCents:', order.shippingCents, '| events observed:', log.join(','));`,
        explanation: [
          'TRANSITIONS makes invalid moves fail cleanly before emitting any event.',
          'subscribe() returns an unsubscribe closure to prevent listener memory leaks.',
          'shippingStrategies swaps pricing formulas cleanly without if/else chains.',
        ],
        expectedOutput: `illegal: {"ok":false,"error":"Cannot SHIP from DRAFT"}
pay: {"ok":true,"state":"PAID"}
ship: {"ok":true,"state":"SHIPPED"}
deliver: {"ok":true,"state":"DELIVERED"}
shippingCents: 2000 | events observed: DRAFT->PAID,PAID->SHIPPED`,
        executionVerified: true,
        complexity: { time: 'O(1) transition + O(subscribers)', space: 'O(subscribers)' },
      },
    ],
    practicalApplication: {
      summary: 'Behavioral patterns keep complex workflows safe and decoupled under evolving business rules.',
      realSystems: [
        { system: 'Stripe PaymentIntent Lifecycle', howUsed: 'Strict state machine prevents double-capturing or refunding cancelled intents.' },
        { system: 'Web Middleware (Chain of Responsibility)', howUsed: 'Each middleware handles auth, rate limits, or logging and calls next() or short-circuits.' },
      ],
    },
    tradeoffs: {
      benefits: ['Eliminates illegal states structurally.', 'Decouples event consumers and swappable pricing/routing rules.'],
      costsAndLimits: ['Long Observer chains hide control flow ("where did that email come from?").', 'CQRS and Event Sourcing multiply operational complexity and eventual-consistency bugs.'],
      whenToUse: ['Use FSMs for any workflow with >= 3 lifecycle statuses; use Strategy when >= 2 rules vary.'],
      whenNotToUse: ['Do not adopt Event Sourcing or CQRS unless you genuinely need full audit replay or radically asymmetric read/write scaling.'],
      alternatives: [
        { option: 'Simple switch statement', strengths: 'Zero indirection, exhaustive compiler check', weaknesses: 'Grows noisy past 6 cases', bestFor: 'Small static enums with 2 to 4 branches' },
      ],
    },
    commonMistakes: [
      { mistake: 'Representing mutually exclusive states with 4 separate boolean flags.', whyItHappens: 'Adding one boolean column at a time.', howToAvoid: 'Collapse into one enum state + transition table.' },
      { mistake: 'Never unsubscribing Observers.', whyItHappens: 'Forgetting cleanup in UI or worker lifecycles.', howToAvoid: 'Always return and call an unsubscribe/dispose handle.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which statement correctly separates CQRS and Repository from GoF patterns?',
        options: ['Both were published in the 1994 Gang of Four book', 'They are modern application/architectural patterns, not classic GoF patterns', 'Both are strictly frontend CSS patterns', 'They replace HTTP'],
        correctIndex: 1,
        explanation: 'Repository, UoW, DTO, MVC, CQRS, and Event Sourcing belong to enterprise application architecture, not the original 23 GoF patterns.',
      },
      {
        id: 'q2',
        question: 'Why does a transition table beat 4 boolean flags (isPaid, isShipped, isCancelled, isRefunded)?',
        options: ['It eliminates SQL indexes', 'It makes illegal state combinations unrepresentable and enforces allowed transitions explicitly', 'It removes network latency', 'It skips validation'],
        correctIndex: 1,
        explanation: 'One enum state plus declared transitions rejects impossible jumps like SHIP from DRAFT automatically.',
      },
    ],
    exercises: [
      {
        id: 'ex-les050-1',
        title: 'Add a Chain of Responsibility pipeline',
        prompt: 'Build a 3-step request handler chain (authCheck -> rateLimitCheck -> businessHandler) where any step can return { ok: false, status } to short-circuit execution.',
        requirements: ['Handlers must compose without editing one another.', 'Short-circuit skips all downstream handlers.'],
        hints: ['Use recursion or reduceRight to link next().'],
        evaluationCriteria: ['Unauthorized request stops at authCheck.', 'Authorized request reaches businessHandler.'],
        solution: 'const runChain = (req, handlers) => { const dispatch = (i) => i >= handlers.length ? { ok: true, status: 200 } : handlers[i](req, () => dispatch(i + 1)); return dispatch(0); };',
      },
    ],
    interviewConnection: {
      summary: 'Very popular across LLD and system architecture rounds when modeling workflows and event-driven systems.',
      qbankSubjects: ['software-design-patterns', 'low-level-design', 'high-level-design'],
      commonPrompts: [
        'Explain Strategy vs State vs Command with concrete production examples.',
        'When do CQRS and Event Sourcing create more harm than value?',
      ],
      followUps: ['How do you prevent infinite loops in Observer chains?', 'What is the Anemic Domain Model anti-pattern?'],
    },
    furtherLearning: [
      { title: 'UML Class Diagrams, Sequence Diagrams, Interfaces and State Machines', reason: 'Practice turning real LLD prompts into clean diagrams and models.', lessonId: 'LES-099' },
      { title: 'Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture', reason: 'Connect code patterns to system boundaries.', lessonId: 'LES-131' },
    ],
    references: [
      { title: 'Refactoring.Guru: Behavioral Design Patterns', url: 'https://refactoring.guru/design-patterns/behavioral-patterns', kind: 'guide', note: 'Complete overview of all 10 classic GoF behavioral patterns.' },
      { title: 'Martin Fowler: CQRS', url: 'https://martinfowler.com/bliki/CQRS.html', kind: 'guide', note: 'Measured warning on when CQRS helps vs hurts simplicity.' },
    ],
  },
];
