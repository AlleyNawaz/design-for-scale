import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const ARCHITECTURE_DDD_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-131',
    domainId: 'DOM-22',
    courseId: 'CRS-36',
    moduleId: 'MOD-36-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-046', 'LES-049', 'LES-098'],
    relatedLessonIds: ['LES-132', 'LES-158'],
    prevLessonId: 'LES-130',
    nextLessonId: 'LES-132',
    tags: ['software-architecture', 'clean-architecture', 'hexagonal', 'onion', 'vertical-slice', 'modular-monolith', 'microservices', 'soa'],
    title: 'Monoliths, Modular Monoliths, Microservices, SOA and Hexagonal Architecture',
    summary: 'Make architecture decisions from real team and operational constraints: compare Layered, Clean, Hexagonal, Onion, Vertical Slice, Modular Monolith, Microservices, and SOA honestly.',
    outcomePreview: 'You will structure a dependency-inverted Hexagonal/Clean core, enforce module boundaries, and defend choosing a Modular Monolith over premature microservices.',
    whyItMatters: 'Architecture is the set of hard-to-reverse decisions shaping how fast teams ship and how failures spread. Copying Big Tech microservices onto a 6-person team turns simple function calls into network timeouts and distributed transactions.',
    learningObjectives: [
      'State and enforce the Clean Architecture Dependency Rule (source-code imports point strictly inward toward domain policy).',
      'Compare Hexagonal (Ports & Adapters), Onion, Layered, and Vertical Slice code organization inside one service.',
      'Choose honestly between Monolith, Modular Monolith, Microservices, SOA, and Event-Driven architecture based on team size, coupling, and operational maturity.',
    ],
    prerequisiteReview: [
      { concept: 'Dependency Inversion', recap: 'High-level business rules define ports; adapters implement them.', lessonId: 'LES-046' },
      { concept: 'Adapter Pattern', recap: 'Secondary adapters wrap DB/HTTP SDKs into clean domain interfaces.', lessonId: 'LES-049' },
    ],
    coreExplanation: {
      intuition: 'Concentric architecture diagrams are useless if your domain file still imports Express or Prisma directly. Architecture is proven strictly by the actual dependency graph of imports and deployments.',
      definition: 'Software architecture organizes components, boundaries, interfaces, and quality attributes (latency, reliability, team autonomy, operability). Clean/Hexagonal/Onion architectures protect core business rules from framework and database churn by routing I/O through inbound (primary) and outbound (secondary) ports.',
      keyTerms: [
        { term: 'Dependency Rule', meaning: 'Outer layers (HTTP controllers, SQL adapters, CLI) may import inner layers (use cases, entities); inner layers NEVER import outer layers.' },
        { term: 'Primary vs Secondary Ports', meaning: 'Primary (driving) ports are called by HTTP/CLI/queues into the core; secondary (driven) ports are called by the core out to DBs, email, or PSPs.' },
        { term: 'Modular Monolith', meaning: 'One deployable binary/process internally split into strictly bounded domain modules communicating via public facades or events.' },
        { term: 'Vertical Slice Architecture', meaning: 'Group code by feature/use-case (CreateOrder endpoint + handler + query) instead of scattering across 4 horizontal layer folders.' },
      ],
      mechanics: [
        'Clean, Onion, and Hexagonal all enforce the exact same core invariant: business logic compiles and tests with zero web server or database running.',
        'Microservices solve organizational autonomy and independent scaling/fault isolation, NOT code cleanliness. If a monolith has tangled dependencies, splitting it over HTTP yields a distributed monolith with worse latency and partial failures.',
        'Verify boundaries automatically with lint/test rules (e.g., forbidding orders/ from importing billing/internal/). Diagrams drift; automated import tests do not.',
      ],
      internalSteps: [
        'Capture top 3 quality attributes (e.g., strict consistency, team count, deploy frequency).',
        'Default to a Modular Monolith unless clear org/scale/isolation forces demand separate deployments.',
        'Inside each module, apply Clean/Hexagonal boundaries where complex rules justify isolation (skip ceremony for simple read queries via Vertical Slice).',
        'Enforce dependency direction with automated CI boundary tests.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les131-hex',
        kind: 'architecture',
        title: 'Hexagonal / Clean Architecture dependency flow',
        caption: 'All source dependencies point inward; runtime calls enter via primary adapters and exit through secondary adapters.',
        explanation: 'Swapping PostgreSQL for SQLite or HTTP for CLI never edits domain entities or use cases.',
        items: [
          { label: 'Primary Adapters', detail: 'HTTP / CLI / Queue', tone: 'default' },
          { label: 'Use Cases / Ports', detail: 'Application core', tone: 'accent' },
          { label: 'Domain Entities', detail: 'Pure business rules', tone: 'ok' },
          { label: 'Secondary Adapters', detail: 'SQL Repo / Email / Fake', tone: 'warn' },
        ],
      },
      {
        id: 'diag-les131-styles',
        kind: 'comparison',
        title: 'Comparing deployment and coupling styles honestly',
        caption: 'Select architecture to match team size and failure tolerance, not industry hype.',
        explanation: 'Most startups and mid-size teams ship fastest with a disciplined Modular Monolith.',
        table: {
          headers: ['Style', 'Deploy Units', 'Main Strength', 'Main Cost'],
          rows: [
            ['Layered Monolith', '1', 'Simple start', 'Layers blur; DB models leak into business rules'],
            ['Modular Monolith', '1', 'Strong boundaries + ACID txns + easy refactors', 'Requires CI discipline on module imports'],
            ['Vertical Slice', '1', 'Changes stay localized to 1 feature folder', 'Can duplicate small query helpers'],
            ['Microservices', 'Many', 'Team autonomy, independent scale & isolation', 'Network latency, sagas, tracing, ops burden'],
            ['SOA (legacy ESB)', 'Many', 'Enterprise reuse across vendor apps', 'Heavy central ESB bottleneck'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Comparing one Task API across Layered vs Hexagonal vs Vertical Slice',
        scenario: 'A team builds a Task API allowing creating tasks, marking complete, and listing overdue tasks.',
        steps: [
          'Layered puts TaskController -> TaskService -> TaskRepository; simple, though Express Request objects risk leaking downward.',
          'Hexagonal defines createTask(repo, clock) pure use case + TaskPort; HTTP route is a thin adapter, unit tests run in 2ms with zero HTTP/SQL.',
          'Vertical Slice keeps create-task/ (route + schema + SQL) together for trivial CRUD, avoiding mapping 4 identical DTO classes.',
        ],
        conclusion: 'Use Hexagonal isolation around rich business rules and lean Vertical Slices for simple query endpoints inside a Modular Monolith.',
      },
    ],
    codeExamples: [
      {
        title: 'Hexagonal / Clean core use case tested with zero framework or database',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `// PURE DOMAIN ENTITY (zero imports!)
function createTask({ id, title, now }) {
  const clean = (title ?? '').trim();
  if (clean.length < 3) return { ok: false, error: 'title_too_short' };
  return { ok: true, value: { id, title: clean, done: false, createdAt: now() } };
}

// APPLICATION USE CASE (depends only on injected port + clock)
function makeCompleteTaskUseCase({ taskRepo, clock }) {
  return (taskId) => {
    const task = taskRepo.findById(taskId);
    if (!task) return { ok: false, error: 'not_found' };
    if (task.done) return { ok: false, error: 'already_done' };
    const updated = { ...task, done: true, completedAt: clock() };
    taskRepo.save(updated);
    return { ok: true, value: updated };
  };
}

// SECONDARY ADAPTER (in-memory fake; swap for Postgres adapter in production)
function makeInMemoryTaskRepo() {
  const store = new Map();
  return {
    findById: (id) => store.get(id) ?? null,
    save: (task) => { store.set(task.id, task); },
  };
}

const clock = () => '2026-12-26T00:00:00Z';
const repo = makeInMemoryTaskRepo();
const created = createTask({ id: 't1', title: '  Write tests  ', now: clock });
repo.save(created.value);

const completeTask = makeCompleteTaskUseCase({ taskRepo: repo, clock });
console.log('first:', JSON.stringify(completeTask('t1')));
console.log('second:', JSON.stringify(completeTask('t1')));`,
        explanation: [
          'createTask and makeCompleteTaskUseCase contain zero framework, HTTP, or SQL imports.',
          'Swapping makeInMemoryTaskRepo() for a PostgreSQL adapter changes only the outer composition root.',
          'Testing takes microseconds with deterministic fake timestamps.',
        ],
        expectedOutput: `first: {"ok":true,"value":{"id":"t1","title":"Write tests","done":true,"createdAt":"2026-12-26T00:00:00Z","completedAt":"2026-12-26T00:00:00Z"}}
second: {"ok":false,"error":"already_done"}`,
        executionVerified: true,
        complexity: { time: 'O(1) domain logic', space: 'O(1) extra' },
      },
    ],
    practicalApplication: {
      summary: 'Strong boundary discipline keeps growth painless before any service split becomes necessary.',
      realSystems: [
        { system: 'Shopify Modular Monolith', howUsed: 'Demonstrates how giant engineering orgs keep strong domain boundaries inside one deployable codebase for years.' },
        { system: 'Ports & Adapters in Go/Rust/TS', howUsed: 'Keeps core payment/ledger logic fully testable offline against contract-tested storage adapters.' },
      ],
    },
    tradeoffs: {
      benefits: ['Domain rules survive framework rewrites.', 'CI boundary checks stop architectural decay early.'],
      costsAndLimits: ['Mapping identical fields across 4 DTO layers in simple CRUD endpoints creates pure boilerplate.'],
      whenToUse: ['Start with a Modular Monolith; apply Hexagonal/Clean around rich domain rules and volatile vendor boundaries.'],
      whenNotToUse: ['Do not split a 5-person product into 14 microservices on day one.'],
      alternatives: [
        { option: 'Vertical Slice inside Modular Monolith', strengths: 'Low boilerplate, fast navigation', weaknesses: 'Must guard cross-slice rule sharing', bestFor: 'Most modern web/API backends' },
      ],
    },
    commonMistakes: [
      { mistake: 'Drawing Clean Architecture circles while importing ORM models straight into domain rules.', whyItHappens: 'Following folder names without checking imports.', howToAvoid: 'Run automated dependency/import assertions in CI.' },
      { mistake: 'Adopting microservices to escape messy code.', whyItHappens: 'Confusing network boundaries with modularity.', howToAvoid: 'Untangle modules inside the monolith first; extract only when org/scale isolation justifies network cost.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'In Clean / Hexagonal Architecture, which way must source-code import dependencies point?',
        options: ['From domain entities out toward Express and SQL', 'Strictly inward from adapters/frameworks toward use cases and domain entities', 'Bidirectionally everywhere', 'Only into global singletons'],
        correctIndex: 1,
        explanation: 'Inward imports isolate core business policy from volatile frameworks and databases.',
      },
      {
        id: 'q2',
        question: 'Why do experienced architects generally recommend starting with a Modular Monolith over microservices?',
        options: ['Monoliths never scale', 'Avoids distributed latency, sagas, tracing, and ops overhead while preserving clean extractable boundaries', 'Microservices forbid SQL', 'Modularity only works in one process'],
        correctIndex: 1,
        explanation: 'Clean module boundaries give you future extraction optionality without paying distributed-system tax early.',
      },
    ],
    exercises: [
      {
        id: 'ex-les131-1',
        title: 'Write a boundary check rule for a Modular Monolith',
        prompt: 'Suppose src/modules/billing and src/modules/orders exist. Specify exact allowed vs forbidden imports and explain how CI detects violations.',
        requirements: ['Expose a single index.ts public facade per module.', 'Forbid importing another module internal/ directory.'],
        hints: ['Scan import paths statically with ESLint no-restricted-imports or a Node test script.'],
        evaluationCriteria: ['Zero illegal cross-module internal imports pass.', 'Explicit public contract documented.'],
        solution: 'Orders may import from "../billing/index.ts" (public DTOs/facade) or subscribe to emitted domain events, never from "../billing/internal/*". Verify with a static AST/regex test in Vitest or ESLint no-restricted-imports.',
      },
    ],
    interviewConnection: {
      summary: 'Distinguishes pragmatic senior architects from hype-driven diagram drawers.',
      qbankSubjects: ['high-level-design', 'low-level-design'],
      commonPrompts: [
        'Compare Modular Monolith vs Microservices for a 10-engineer startup vs a 200-engineer platform.',
        'Explain Hexagonal Architecture ports and adapters with a concrete testing example.',
      ],
      followUps: ['How do you verify the Dependency Rule stays intact over time?', 'When does Vertical Slice beat strict layered folders?'],
    },
    furtherLearning: [
      { title: 'Domain-Driven Design (Bounded Contexts, Aggregates, Events) and Legacy Migration', reason: 'Learn how to choose module and service boundaries accurately.', lessonId: 'LES-132' },
      { title: 'Writing Technical Design Documents, RFCs and Architecture Decision Records', reason: 'Record architectural trade-offs clearly for your team.', lessonId: 'LES-158' },
    ],
    references: [
      { title: 'Alistair Cockburn: Hexagonal Architecture (Ports and Adapters)', url: 'https://alistair.cockburn.us/hexagonal-architecture/', kind: 'guide', note: 'Original definition explaining driving and driven ports.' },
      { title: 'Martin Fowler: MonolithFirst', url: 'https://martinfowler.com/bliki/MonolithFirst.html', kind: 'guide', note: 'Pragmatic guidance on discovering boundaries before paying microservice tax.' },
    ],
  },
  {
    id: 'LES-132',
    domainId: 'DOM-22',
    courseId: 'CRS-36',
    moduleId: 'MOD-36-01',
    lessonType: 'architecture',
    difficulty: 'Expert',
    estimatedMinutes: 70,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-131', 'LES-094'],
    relatedLessonIds: ['LES-131', 'LES-094', 'LES-158'],
    prevLessonId: 'LES-131',
    nextLessonId: 'LES-158',
    tags: ['ddd', 'bounded-context', 'aggregate', 'domain-events', 'ubiquitous-language', 'acl', 'strangler-fig'],
    title: 'Domain-Driven Design (Bounded Contexts, Aggregates, Events) and Legacy Migration',
    summary: 'Apply strategic DDD (subdomains, bounded contexts, context maps, ubiquitous language, ACL) and tactical DDD (entities, value objects, aggregates, domain events, factories) alongside safe Strangler Fig legacy migrations.',
    outcomePreview: 'You will split one overloaded "Product" or "Account" model into clean Bounded Contexts, guard aggregate invariants transactionally, and plan incremental migrations.',
    whyItMatters: 'The biggest bugs in growing companies come from ambiguity: "Customer" means one thing to Billing, another to Shipping, and another to Support. Jamming all 90 columns into one global table creates brittle god models.',
    learningObjectives: [
      'Separate Core, Supporting, and Generic subdomains to invest custom engineering effort where it compounds.',
      'Draw Bounded Context boundaries, Context Maps, Shared Kernels, and Anti-Corruption Layers (ACLs).',
      'Model small transactional Aggregates enforcing invariants and emit immutable Domain Events across boundaries.',
      'Plan zero-downtime legacy rewrites using the Strangler Fig pattern and shadow traffic comparisons.',
    ],
    prerequisiteReview: [
      { concept: 'Modular Monoliths & Hexagonal Boundaries', recap: 'Bounded contexts align directly with modular boundaries.', lessonId: 'LES-131' },
    ],
    coreExplanation: {
      intuition: 'In a hospital, "Patient" means billing codes to Finance, allergies/vitals to ER doctors, and room allocation to Facilities. Trying to keep all three departments editing one gigantic spreadsheet guarantees broken formulas. DDD gives each context its own focused model and explicit translation desk (Anti-Corruption Layer).',
      definition: 'Domain-Driven Design aligns software structure with real business domains. Strategic DDD defines subdomains, ubiquitous language, bounded contexts, and context maps. Tactical DDD structures complex domains inside a context using Entities, Value Objects, Aggregates (consistency boundary + root), Repositories, Domain Services, Factories, and Domain Events.',
      keyTerms: [
        { term: 'Bounded Context', meaning: 'Explicit semantic boundary inside which every domain term (Order, Account, Customer) has one unambiguous meaning.' },
        { term: 'Aggregate Root', meaning: 'Single entry-point entity protecting invariants across its child entities inside one atomic DB transaction; external aggregates link by ID only.' },
        { term: 'Anti-Corruption Layer (ACL)', meaning: 'Adapter/translator protecting a clean domain model from messy legacy schemas or third-party naming.' },
        { term: 'Strangler Fig Migration', meaning: 'Gradually routing slices of live traffic from a legacy system to a new module/service behind a proxy until legacy retires safely.' },
      ],
      mechanics: [
        'Subdomain investment: build Core subdomains custom in-house (e.g., Uber dispatch matching); keep Supporting domains simple; buy/use SaaS for Generic domains (e.g., payroll, SSO, email delivery).',
        'Keep Aggregates small: putting Order + ALL CustomerReviews + ALL WarehouseItems in one aggregate causes constant optimistic-lock collisions under concurrency. Reference other aggregates by ID and sync asynchronously via Domain Events (with Outbox pattern for durability).',
        'Do NOT apply full tactical DDD to simple CRUD screens (admin lookup tables). Use DDD where subtle invariants and rich business vocabulary justify it.',
      ],
      internalSteps: [
        'Interview domain experts to capture Ubiquitous Language (exact verbs & rules).',
        'Partition into Core, Supporting, and Generic subdomains.',
        'Define Bounded Contexts and ACL translations at messy boundaries.',
        'Design small Aggregates protecting invariants inside one transaction; emit Domain Events between contexts.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les132-ctx',
        kind: 'architecture',
        title: 'E-Commerce Bounded Contexts with Anti-Corruption Layer',
        caption: 'Catalog, Checkout, Fulfillment, and Legacy ERP each own focused models connected by explicit contracts.',
        explanation: 'ACL prevents legacy column names like CUST_FLG_02 from infecting modern Checkout domain code.',
        items: [
          { label: 'Catalog Context', detail: 'SKU, Title, Media', tone: 'default' },
          { label: 'Checkout Context', detail: 'Cart, Order Aggregate, Pricing', tone: 'accent' },
          { label: 'Fulfillment Context', detail: 'Shipment, Warehouse Pick', tone: 'ok' },
          { label: 'ACL -> Legacy ERP', detail: 'Translates dirty SOAP/SQL', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Migrating a legacy billing monolith with Strangler Fig + ACL',
        scenario: 'A 10-year-old PHP billing service handles $5M/month and cannot be stopped for a risky 12-month big-bang rewrite.',
        steps: [
          'Place a routing facade in front of billing endpoints.',
          'Build the new Invoice context cleanly with an ACL reading legacy customer IDs.',
          'Dual-write or shadow-read 5% traffic comparing old vs new invoice cents exact match.',
          'Ramp traffic 10% -> 50% -> 100% per tenant/region with instant rollback toggle, then retire legacy endpoint.',
        ],
        conclusion: 'Incremental strangler migrations deliver value in weeks while keeping rollback instant.',
      },
    ],
    codeExamples: [
      {
        title: 'Aggregate Root protecting invariants + emitting immutable Domain Events',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `class OrderAggregate {
  #lines = [];
  #status = 'DRAFT';
  #events = [];

  constructor(orderId, customerId) {
    this.id = orderId;
    this.customerId = customerId; // link other aggregate by ID only!
  }

  addLine(sku, qty, unitCents) {
    if (this.#status !== 'DRAFT') throw new Error('Cannot modify submitted order');
    if (qty <= 0 || unitCents < 0) throw new Error('Invalid line quantity or price');
    this.#lines.push({ sku, qty, unitCents });
  }

  submit(occurredAt) {
    if (this.#status !== 'DRAFT') throw new Error('Already submitted');
    if (this.#lines.length === 0) throw new Error('Cannot submit empty order');
    const totalCents = this.#lines.reduce((s, l) => s + l.qty * l.unitCents, 0);
    this.#status = 'SUBMITTED';
    this.#events.push(Object.freeze({
      type: 'OrderSubmitted',
      orderId: this.id,
      customerId: this.customerId,
      totalCents,
      occurredAt,
    }));
  }

  pullEvents() {
    const out = this.#events;
    this.#events = [];
    return out;
  }
}

const order = new OrderAggregate('ORD-9', 'CUST-42');
order.addLine('KB-1', 2, 4500);
order.submit('2026-12-26T01:00:00Z');
console.log('events:', JSON.stringify(order.pullEvents()));
console.log('after pull:', order.pullEvents().length);`,
        explanation: [
          'OrderAggregate references customerId by string ID only instead of holding a mutable Customer graph.',
          'All invariants (non-empty, DRAFT-only edits, positive qty) execute exclusively through the Aggregate Root.',
          'pullEvents() drains immutable Domain Events so the repository can save state + Outbox row in one DB transaction.',
        ],
        expectedOutput: `events: [{"type":"OrderSubmitted","orderId":"ORD-9","customerId":"CUST-42","totalCents":9000,"occurredAt":"2026-12-26T01:00:00Z"}]
after pull: 0`,
        executionVerified: true,
        complexity: { time: 'O(n) lines on submit', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Strategic DDD delivers huge clarity even when you skip heavy tactical class ceremonies.',
      realSystems: [
        { system: 'E-Commerce / Marketplace Platforms', howUsed: 'Splits Catalog, Cart, Payments, and Fulfillment into clean Bounded Contexts with independent schemas.' },
        { system: 'Enterprise Legacy Modernization', howUsed: 'Strangler Fig + ACL migrates monolith slices safely without business-halting rewrites.' },
      ],
    },
    tradeoffs: {
      benefits: ['Eliminates overloaded shared tables and semantic confusion.', 'Protects invariants cleanly across concurrent updates.'],
      costsAndLimits: ['Heavy tactical DDD (factories, specs, domain services everywhere) slows down simple CRUD modules unnecessarily.'],
      whenToUse: ['Complex business rules (banking, booking, billing, logistics) and multi-team domains.'],
      whenNotToUse: ['Avoid tactical DDD aggregates for simple settings pages or read-heavy dashboards.'],
      alternatives: [
        { option: 'Transaction Script (simple procedural service)', strengths: 'Minimal code, fast to read', weaknesses: 'Duplicates rules as logic grows', bestFor: 'Simple CRUD workflows' },
      ],
    },
    commonMistakes: [
      { mistake: 'Making one giant Aggregate containing thousands of child rows.', whyItHappens: 'Mirroring every SQL foreign key as an in-memory array.', howToAvoid: 'Group only rows that share a strict transactional invariant; reference others by ID.' },
      { mistake: 'Attempting a big-bang rewrite of a live revenue-generating legacy system.', whyItHappens: 'Underestimating hidden edge cases encoded in old bugfixes.', howToAvoid: 'Strangler Fig + shadow comparison + instant rollback.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the main job of an Anti-Corruption Layer (ACL)?',
        options: ['Encrypt database disks', 'Translate messy external or legacy models so they do not pollute your clean domain vocabulary', 'Speed up DNS', 'Replace Git branches'],
        correctIndex: 1,
        explanation: 'An ACL protects a Bounded Context from foreign schemas and inconsistent naming.',
      },
      {
        id: 'q2',
        question: 'Why should Aggregates stay small and link to other Aggregates by ID only?',
        options: ['Memory is capped at 1 MB', 'Reduces lock contention, shrinks transactions, and avoids loading huge object graphs', 'SQL forbids JOINs', 'Events require integers'],
        correctIndex: 1,
        explanation: 'Keeping one transaction focused on the minimum invariant boundary preserves concurrency and performance.',
      },
    ],
    exercises: [
      {
        id: 'ex-les132-1',
        title: 'Classify 3 subdomains in a Ride-Hailing platform',
        prompt: 'Classify (1) real-time driver-rider dispatch matching, (2) invoice PDF generation, and (3) user SMS/email delivery as Core, Supporting, or Generic, and explain build-vs-buy.',
        requirements: ['Justify engineering investment level for each.'],
        hints: ['Where does competitive advantage live vs commodity infrastructure?'],
        evaluationCriteria: ['Accurate classification and realistic build-vs-buy judgment.'],
        solution: '(1) Dispatch matching = Core (build custom with deep domain modeling). (2) Invoice PDFs = Supporting (simple clean service/library). (3) SMS/email delivery = Generic (buy SaaS behind a thin NotificationPort adapter).',
      },
    ],
    interviewConnection: {
      summary: 'High-signal Senior/Staff architecture interview topic tying domain modeling to team scaling.',
      qbankSubjects: ['high-level-design', 'distributed-systems'],
      commonPrompts: [
        'How do you decide Bounded Contexts and Aggregate boundaries in an E-Commerce platform?',
        'How would you migrate a critical legacy monolith safely without downtime?',
      ],
      followUps: ['When does DDD create unnecessary ceremony?', 'How do Domain Events work reliably with the Transactional Outbox pattern?'],
    },
    furtherLearning: [
      { title: 'Writing Technical Design Documents, RFCs and Architecture Decision Records', reason: 'Document bounded contexts and migration trade-offs clearly.', lessonId: 'LES-158' },
    ],
    references: [
      { title: 'Martin Fowler: Bounded Context', url: 'https://martinfowler.com/bliki/BoundedContext.html', kind: 'guide', note: 'Clear concise explanation of semantic boundaries.' },
      { title: 'Martin Fowler: Strangler Fig Application', url: 'https://martinfowler.com/bliki/StranglerFigApplication.html', kind: 'guide', note: 'Canonical reference for safe incremental legacy migration.' },
    ],
  },
];
