import type { QBankQuestion } from '@/domain/qbank-schema';
import { ARCHITECTURE_LLD_QUESTIONS } from '../software-architecture-items.ts';
import { FRONTEND_LLD_QUESTIONS } from '../frontend-engineering-items.ts';
import { BACKEND_LLD_QUESTIONS } from '../backend-engineering-items.ts';
import { GAME_LLD_QUESTIONS } from '../game-engineering-items.ts';
import { ROBOTICS_LLD_QUESTIONS } from '../robotics-engineering-items.ts';

export const LOW_LEVEL_DESIGN_QUESTIONS: QBankQuestion[] = [
  {
    id: 'lld-0001',
    slug: 'design-parking-lot-extensible-oop',
    title: 'Design an Extensible Parking Lot (LLD)',
    prompt: 'How would you model classes and interfaces for a multi-floor parking lot supporting motorcycles, cars, trucks, multiple pricing strategies, and concurrent entry gates?',
    subject: 'low-level-design',
    topic: 'Domain Modeling',
    subtopic: 'Parking Lot',
    difficulty: 'intermediate',
    questionType: 'architecture',
    language: 'typescript',
    requiredKnowledge: ['OOP', 'Strategy pattern', 'Concurrency'],
    companies: ['amazon', 'microsoft', 'uber', 'airbnb', 'adobe'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Separate physical structure (`ParkingLot`, `Floor`, `Spot`), vehicle/ticket entities (`Vehicle`, `Ticket`), allocation policy (`SpotAssignmentStrategy`), and billing (`PricingStrategy`). Protect spot claiming with per-spot or per-floor locks so two entry gates never assign the same spot simultaneously.',
      simpleExplanation: 'Keep each job small and replaceable: one object tracks empty spots, one decides *which* empty spot fits a car, one prints the ticket at entry, and another calculates the fee at exit.',
      technicalExplanation: 'Using enums/interfaces for `SpotSize` (`SMALL`, `MEDIUM`, `LARGE`) lets motorcycles park in larger spots if small ones run out (controlled by the assignment strategy without rewriting `ParkingFloor`). Storing active tickets in a `Map<ticketId, Ticket>` enables O(1) checkout lookups. Fee rules (hourly, flat weekend, EV charging surcharge) plug in through `PricingStrategy` so new promotions require zero edits to `ExitGate`.',
      realWorldExample: 'Warehouse dock schedulers, airport gate managers, and automated parking garages reuse this exact resource-allocation + strategy + ticket lifecycle pattern.',
      codeExample: {
        language: 'typescript',
        title: 'Core extensible interfaces for a Parking Lot',
        code: `type SpotSize = 'SMALL' | 'MEDIUM' | 'LARGE';

interface ParkingSpot {
  id: string;
  size: SpotSize;
  occupied: boolean;
}

interface PricingStrategy {
  calculateFee(hours: number, size: SpotSize): number;
}

const hourlyPricing: PricingStrategy = {
  calculateFee(hours, size) {
    const rate = size === 'SMALL' ? 2 : size === 'MEDIUM' ? 4 : 7;
    return Math.max(1, Math.ceil(hours)) * rate;
  },
};

function assignFirstFit(spots: ParkingSpot[], need: SpotSize): ParkingSpot | null {
  const rank: Record<SpotSize, number> = { SMALL: 1, MEDIUM: 2, LARGE: 3 };
  const candidate = spots.find((s) => !s.occupied && rank[s.size] >= rank[need]);
  if (!candidate) return null;
  candidate.occupied = true;
  return candidate;
}

const spots: ParkingSpot[] = [
  { id: 'A1', size: 'SMALL', occupied: true },
  { id: 'A2', size: 'MEDIUM', occupied: false },
];
const taken = assignFirstFit(spots, 'SMALL');
console.log(taken?.id, hourlyPricing.calculateFee(2.3, taken!.size));`,
        expectedOutput: 'A2 12',
        explanation: 'When the small spot is taken, first-fit safely places the small vehicle into the medium spot and computes the rounded-up hourly rate.',
        complexity: 'Linear scan over free spots; O(1) with per-size free-spot queues/sets.',
        edgeCases: ['Multiple concurrent entry gates require atomic DB or lock-guarded spot allocation so two cars never receive spot A2.'],
      },
      commonMistakes: [
        'Hardcoding pricing rules and spot-search loops directly inside one giant `ParkingLot` class.',
        'Forgetting concurrency when multiple entry gates check `spot.occupied === false` at the same instant.',
      ],
      edgeCases: [
        'Lost ticket handling, minimum charge rules, and EV spots (capability flag separate from size) should be discussed cleanly.',
      ],
      interviewReadyAnswer: 'I model `ParkingLot`, `Floor`, `Spot`, and `Ticket` cleanly, then inject `SpotAssignmentStrategy` and `PricingStrategy` interfaces so rules change independently. At entry, claiming a spot runs under an atomic lock (or DB conditional update), keeping concurrent gates safe.',
      followUps: [
        {
          question: 'How would you optimize finding the nearest open spot to Gate 1 in O(log n)?',
          answer: 'Maintain a min-heap (priority queue) per spot size ordered by distance from each entrance gate, lazily discarding already-occupied entries on pop.',
        },
        {
          question: 'How would you support electric-vehicle charging spots cleanly?',
          answer: 'Add capability flags/attributes (`features: Set<"EV_CHARGER" | "HANDICAPPED">`) instead of exploding the `SpotSize` enum into `SMALL_EV_HANDICAPPED` combinations.',
        },
      ],
      relatedLessonIds: ['LES-100'],
      relatedQuestionIds: ['dp-0001'],
      references: [],
    },
  },
  {
    id: 'lld-0002',
    slug: 'design-token-bucket-rate-limiter-class',
    title: 'Design a Thread-Safe Token Bucket Rate Limiter (LLD)',
    prompt: 'Implement a clean in-memory Token Bucket rate limiter class supporting refill rate, burst capacity, and per-client isolation.',
    subject: 'low-level-design',
    topic: 'Thread-Safe Stores',
    subtopic: 'Rate Limiter',
    difficulty: 'intermediate',
    questionType: 'coding',
    language: 'typescript',
    requiredKnowledge: ['Timestamps', 'Rate limiting math'],
    companies: ['stripe', 'cloudflare', 'amazon', 'uber', 'meta'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 97,
    answer: {
      directAnswer: 'Store `(tokens, lastRefillMs)` per client key. On each request, lazily compute elapsed time since `lastRefillMs`, refill `elapsedSec * refillPerSec` clamped to `capacity`, and consume 1 token if available. No background refill timer threads are required.',
      simpleExplanation: 'Instead of hiring someone to drop coins into every customer bucket every second (expensive with millions of users), simply check the clock when a customer arrives, calculate how many coins *should* have dropped in since their last visit, and take one if available.',
      technicalExplanation: 'Lazy refill uses O(1) CPU and zero timers per client. Use a monotonic clock (`performance.now()`) rather than wall-clock `Date.now()` in production so NTP clock adjustments never subtract tokens or grant infinite tokens. In multi-threaded languages (Java/Go/Rust), synchronize updates per bucket key or use atomic Redis Lua scripts when shared across multiple backend instances.',
      realWorldExample: 'API gateways like Envoy and Kong apply per-tenant token buckets to permit short legitimate bursts while capping sustained request rates cleanly.',
      codeExample: {
        language: 'typescript',
        title: 'Lazy-refill Token Bucket implementation',
        code: `class TokenBucketLimiter {
  private buckets = new Map<string, { tokens: number; lastMs: number }>();

  constructor(private capacity: number, private refillPerSec: number) {}

  allow(key: string, nowMs: number, cost = 1): boolean {
    const cur = this.buckets.get(key) ?? { tokens: this.capacity, lastMs: nowMs };
    const elapsedSec = Math.max(0, (nowMs - cur.lastMs) / 1000);
    const refilled = Math.min(this.capacity, cur.tokens + elapsedSec * this.refillPerSec);
    if (refilled < cost) {
      this.buckets.set(key, { tokens: refilled, lastMs: nowMs });
      return false;
    }
    this.buckets.set(key, { tokens: refilled - cost, lastMs: nowMs });
    return true;
  }
}

const limiter = new TokenBucketLimiter(2, 1);
console.log(limiter.allow('u1', 0), limiter.allow('u1', 0), limiter.allow('u1', 0));
console.log('after 1s:', limiter.allow('u1', 1000));`,
        expectedOutput: `true true false
after 1s: true`,
        explanation: 'Burst capacity 2 lets two immediate requests through, rejects the third at t=0, and allows one more after 1 second refills 1 token.',
        complexity: 'Time: O(1) per check. Space: O(active clients).',
        edgeCases: ['Evict stale idle buckets (TTL) so millions of one-time IP addresses never leak RAM forever.'],
      },
      commonMistakes: [
        'Spawning one `setInterval` timer per user key (millions of timers crash memory and event loops).',
        'Relying on wall-clock `Date.now()` without guarding `Math.max(0, elapsed)` against backward clock jumps.',
      ],
      edgeCases: [
        'Cost parameter enables weighting expensive endpoints (like CSV export costing 10 tokens while `/health` costs 0).',
      ],
      interviewReadyAnswer: 'I track `{ tokens, lastMs }` per key and refill lazily on every request using elapsed monotonic time clamped to burst capacity. That runs in O(1) with zero timers. In distributed fleets, execute the exact same math inside a single atomic Redis Lua script.',
      followUps: [
        {
          question: 'How do you bound memory usage from millions of one-time bots?',
          answer: 'Set an expiration TTL equal to `ceil(capacity / refillPerSec)` seconds so completely refilled idle buckets disappear automatically (full buckets match brand-new default buckets anyway).',
        },
        {
          question: 'When does Leaky Bucket differ from Token Bucket?',
          answer: 'Token Bucket permits brief bursts up to bucket capacity. Leaky Bucket (as a queue) outputs requests at a strictly smooth constant rate, ideal when protecting fragile downstream hardware.',
        },
      ],
      relatedLessonIds: ['api-idempotency-rate-limiting'],
      relatedQuestionIds: ['api-0001'],
      references: [],
    },
  },
  {
    id: 'lld-0003',
    slug: 'design-in-memory-pub-sub-broker',
    title: 'Design an In-Memory Pub/Sub Event Broker (LLD)',
    prompt: 'Design the classes and interfaces for a simple publish/subscribe topic broker supporting wildcard or named topics, unsubscribing, and isolated subscriber failures.',
    subject: 'low-level-design',
    topic: 'Extensible Interfaces',
    subtopic: 'Pub/Sub Broker',
    difficulty: 'beginner',
    questionType: 'architecture',
    language: 'typescript',
    requiredKnowledge: ['Observer pattern', 'Maps and Sets'],
    companies: ['microsoft', 'salesforce', 'atlassian', 'spotify', 'linkedin'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'Maintain a `Map<topic, Set<Subscriber>>` inside the broker. Return an explicit `unsubscribe()` handle from `subscribe()` to prevent memory leaks, and wrap each subscriber delivery inside `try/catch` (or async dispatch) so one failing listener never breaks other subscribers on the same topic.',
      simpleExplanation: 'Think of a magazine distributor. Readers sign up for specific magazines and get a cancel button. When a new issue prints, the distributor sends a copy to each subscriber independently so one bounced address does not stop delivery to everyone else.',
      technicalExplanation: 'Decoupling publishers from subscribers follows the Observer pattern and keeps domain code clean. Copying the subscriber snapshot before iterating avoids subtle bugs if a listener unsubscribes itself mid-delivery. For high throughput or slow listeners, queue deliveries asynchronously per subscriber rather than blocking the publisher thread.',
      realWorldExample: 'Domain events inside a modular monolith (`order.paid` notifying email sender, invoice PDF builder, and analytics logger) use this lightweight broker before ever needing external Kafka.',
      codeExample: {
        language: 'typescript',
        title: 'Leak-safe Pub/Sub broker with isolated errors',
        code: `type Handler = (payload: unknown) => void;

class EventBroker {
  private topics = new Map<string, Set<Handler>>();

  subscribe(topic: string, handler: Handler): () => void {
    const subs = this.topics.get(topic) ?? new Set<Handler>();
    subs.add(handler);
    this.topics.set(topic, subs);
    return () => {
      subs.delete(handler);
      if (subs.size === 0) this.topics.delete(topic);
    };
  }

  publish(topic: string, payload: unknown): number {
    const subs = this.topics.get(topic);
    if (!subs) return 0;
    let delivered = 0;
    for (const fn of [...subs]) {
      try {
        fn(payload);
        delivered += 1;
      } catch {
        // Isolate failing subscriber from healthy peers
      }
    }
    return delivered;
  }
}

const broker = new EventBroker();
const off = broker.subscribe('order.paid', () => { throw new Error('boom'); });
broker.subscribe('order.paid', (p) => console.log('Audit:', p));
console.log('Delivered:', broker.publish('order.paid', 'ORD-7'));
off();`,
        expectedOutput: `Audit: ORD-7
Delivered: 1`,
        explanation: 'The throwing subscriber is caught and isolated so the Audit subscriber still receives ORD-7.',
        complexity: 'Subscribe/unsubscribe: O(1). Publish: O(number of subscribers on topic).',
        edgeCases: ['Empty topic sets get deleted on unsubscribe to prevent accumulating dead topic keys.'],
      },
      commonMistakes: [
        'Letting one synchronous subscriber exception abort delivery to all remaining subscribers.',
        'Forgetting to expose unsubscribe cleanup, causing retained references and memory leaks.',
      ],
      edgeCases: [
        'In-memory brokers drop all undelivered events on process restart; move to persistent queues or transactional outbox when durability matters.',
      ],
      interviewReadyAnswer: 'I map each topic to a Set of handlers, return an unsubscribe closure that cleans up empty sets, snapshot before iterating, and isolate per-subscriber errors (or dispatch asynchronously) so one slow or failing consumer cannot block others.',
      followUps: [
        {
          question: 'When should you outgrow an in-memory broker and adopt Kafka or RabbitMQ?',
          answer: 'When events must survive crashes, scale across multiple consumer pods, support replay from offsets, or buffer bursts independently of publisher uptime.',
        },
        {
          question: 'How do you prevent slow subscribers from starving fast ones?',
          answer: 'Give each subscriber its own bounded async queue with explicit drop/backpressure/DLQ rules instead of executing handlers synchronously on the publisher call stack.',
        },
      ],
      relatedLessonIds: ['LES-119'],
      relatedQuestionIds: ['ds-0004'],
      references: [],
    },
  },
  {
    id: 'lld-0004',
    slug: 'ddd-aggregate-boundary-consistency-design',
    title: 'Designing DDD Aggregate Boundaries Without Lock Contention',
    prompt: 'How do you choose what belongs inside a Domain-Driven Design Aggregate versus referencing another Aggregate by ID, and how do you model an Order with line items safely?',
    subject: 'low-level-design',
    topic: 'Domain-Driven Design',
    subtopic: 'Aggregates',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['DDD', 'Transactions', 'Optimistic locking'],
    companies: ['amazon', 'microsoft', 'stripe', 'shopify'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Group inside a single Aggregate only the entities and value objects that must stay strictly consistent inside one atomic database transaction to protect a true business invariant. Reference every other Aggregate strictly by immutable ID rather than nesting live mutable object graphs. Keep Aggregates as small as possible, mutate state only through domain behavior methods on the Aggregate Root, protect concurrent writes with optimistic version checks, and enforce cross-Aggregate rules asynchronously through domain events and eventual consistency.',
      simpleExplanation: 'Think of an order clipboard on a warehouse desk. The list of items on that one order and its subtotal must stay accurate together whenever someone edits a line. You write down the customer ID number on the clipboard instead of stapling the entire customer address file folder to every single order in the building.',
      technicalExplanation: 'Oversized Aggregates cause severe database deadlocks, slow ORM hydration, and artificial team coupling. Consider `Order` versus `Customer` versus `Inventory`. An Order enforces invariants such as "cannot submit an empty order", "line quantities must be positive", and "order total equals sum of line totals minus valid discount". Therefore `Order` (root) owns `OrderLine` value/child records inside one transactional boundary. However, `Customer` loyalty balance and global `Inventory` SKU stock evolve independently across thousands of concurrent buyers. Embedding `Product` or `Customer` inside `Order` creates massive contention whenever a popular product updates stock or title. Instead, `OrderLine` stores a snapshot `productId`, `unitPriceSnapshot`, and `quantity`. Concurrency uses an explicit integer `version` column checked in `UPDATE orders SET ..., version = version + 1 WHERE id = $1 AND version = $2`. Upon submission, the transaction atomically persists the order state plus an Outbox event `OrderSubmitted`, triggering Inventory reservation and Payment capture asynchronously via idempotent consumers.',
      realWorldExample: 'E-commerce checkout services isolate `Order` line invariants from shared SKU stock ledgers so flash-sale inventory updates do not lock unrelated order edits or customer profile saves.',
      codeExample: {
        language: 'typescript',
        title: 'Aggregate root guarding order invariants with ID references',
        code: `export class Order {
  constructor(
    public readonly id: string,
    public readonly customerId: string,
    public version: number,
    private status: 'draft' | 'submitted' = 'draft',
    private lines: Array<{ productId: string; qty: number; unitCents: number }> = [],
  ) {}

  addLine(productId: string, qty: number, unitCents: number) {
    if (this.status !== 'draft') throw new Error('Cannot modify submitted order');
    if (qty <= 0 || unitCents < 0) throw new Error('Invalid quantity or price');
    this.lines.push({ productId, qty, unitCents });
  }

  submit() {
    if (this.lines.length === 0) throw new Error('Cannot submit empty order');
    this.status = 'submitted';
  }
}`,
        explanation: 'Order encapsulates OrderLine mutations behind Root methods and stores customerId/productId references rather than mutable external entity graphs.',
        expectedOutput: 'Throws on empty submission, negative qty/price, or edits after submit; otherwise transitions status to submitted.',
      },
      commonMistakes: [
        'Modeling one giant Aggregate mirroring an entire ER diagram (`Customer -> Orders -> Payments -> Shipments`).',
        'Exposing public setters on internal child collections, allowing callers to bypass Root invariants.',
      ],
      edgeCases: [
        'Historical price immutability requires snapshotting `unitCents` inside `OrderLine` so future catalog price updates never mutate past receipts.',
      ],
      interviewReadyAnswer: 'Draw Aggregate boundaries around true atomic invariants, not data ownership convenience. Keep Aggregates small, reference other Aggregates strictly by ID, guard invariants through Root methods with optimistic locking, snapshot historical values like unit price, and coordinate cross-Aggregate updates with outbox domain events.',
      followUps: [
        {
          question: 'When should a business rule actually trigger merging two Aggregates?',
          answer: 'Only when the domain genuinely forbids any temporary inconsistency between them AND both mutate at low enough concurrency to share one transaction safely.',
        },
        {
          question: 'How do you handle a conflict when two edits hit the same Aggregate version?',
          answer: 'Reject the stale write with HTTP 409 or reload the fresh Aggregate state and retry idempotent domain commands safely.',
        },
      ],
      relatedLessonIds: ['writing-rfcs-and-adrs'],
      relatedQuestionIds: ['lld-0005'],
      references: [],
    },
  },
  {
    id: 'lld-0005',
    slug: 'anti-corruption-layer-legacy-adapter-design',
    title: 'Implementing an Anti-Corruption Layer (ACL) Around Legacy APIs',
    prompt: 'How do you structure an Anti-Corruption Layer in code so a messy legacy ERP or third-party vendor schema never leaks into your core domain model?',
    subject: 'low-level-design',
    topic: 'Domain-Driven Design',
    subtopic: 'Context Mapping',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['Ports and adapters', 'Mapping', 'Error translation'],
    companies: ['amazon', 'stripe', 'salesforce', 'uber'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'Place a strict interface (port) defined entirely in your core domain vocabulary inside the domain package. Implement the concrete ACL adapter in the infrastructure layer to handle HTTP/SOAP transport, legacy field names, cryptic status codes, unit conversions, retries, timeouts, and error translation. Return only validated domain value objects or typed domain errors so zero vendor DTOs, nullability quirks, or database IDs cross the boundary.',
      simpleExplanation: 'An Anti-Corruption Layer works like a skilled diplomatic translator at a treaty meeting. One side speaks archaic shorthand filled with weird acronyms; the translator verifies every statement, maps terms accurately, and hands your team clean plain-language notes so nobody inside your office has to learn the archaic slang.',
      technicalExplanation: 'Without an ACL, third-party quirks metastasize throughout business logic: `if (erpResp.STAT_CD === "09" && erpResp.FLG_X !== null)` appears in controllers, billing calculators, and UI components. When the vendor ships v2 or you swap suppliers, every file in the system breaks. A well-built ACL isolates three explicit responsibilities: (1) Schema validation parsing untrusted payloads (using Zod or strict parsers) at the wire edge; (2) Semantic translation converting vendor codes, timestamps, currency strings, and enums into canonical immutable domain types; and (3) Fault translation mapping HTTP 429/503 or vendor error strings into typed domain outcomes (`RetryableExternalError`, `CustomerNotEligible`). Wrap the client with strict timeouts, circuit breakers, and contract fixtures captured from real sanitized payloads so CI detects upstream drift before production.',
      realWorldExample: 'Illustrative healthcare integration: clinics send varying HL7 v2 dialects; one ACL adapter normalizes codes and patient IDs into canonical internal domain records before core scheduling runs.',
      commonMistakes: [
        'Leaking vendor DTO classes or third-party SDK exceptions directly into domain service signatures.',
        'Allowing ambiguous default fallbacks that silently coerce unknown legacy status codes into `"active"`.',
      ],
      edgeCases: [
        'When an upstream system introduces an unrecognized enum value, fail loudly to a dead-letter or manual review queue while logging the raw sanitized payload.',
      ],
      interviewReadyAnswer: 'Define a clean domain-language port inside the core, then build an infrastructure ACL adapter that validates wire payloads, translates cryptic vendor fields and error codes into immutable domain objects and typed errors, enforces timeouts, and locks behavior with captured contract tests so upstream churn stays contained in one module.',
      followUps: [
        {
          question: 'When is a Conformist relationship better than writing an ACL?',
          answer: 'When a small team integrates with a clean, stable, industry-standard platform (like a modern payment SDK) whose terminology already matches your problem space.',
        },
        {
          question: 'How do you test an ACL without calling a flaky legacy sandbox in CI?',
          answer: 'Use deterministic fixture payloads plus contract verification tests against a recorded schema stub representing real edge cases.',
        },
      ],
      relatedLessonIds: ['writing-rfcs-and-adrs'],
      relatedQuestionIds: ['lld-0004'],
      references: [],
    },
  },
  {
    id: 'lld-0006',
    slug: 'modular-monolith-package-boundary-enforcement',
    title: 'Enforcing Module Boundaries Inside a Modular Monolith',
    prompt: 'What concrete code layout and static-analysis rules keep a modular monolith clean instead of decaying into a tangled big ball of mud?',
    subject: 'low-level-design',
    topic: 'Architecture Styles',
    subtopic: 'Modular Monolith',
    difficulty: 'intermediate',
    questionType: 'architecture',
    requiredKnowledge: ['Package design', 'Static analysis', 'CI fitness functions'],
    companies: ['shopify', 'github', 'atlassian', 'gitlab'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Organize top-level code by business domain module (`billing/`, `orders/`, `catalog/`) rather than technical layer (`controllers/`, `models/`). Each module exposes one tiny public entrypoint (`index.ts` or facade API) and keeps entities, repositories, and database tables strictly internal. Enforce import rules automatically in CI using dependency-cruiser, ArchUnit, or Packwerk so illegal cross-module imports fail pull requests immediately before coupling accumulates.',
      simpleExplanation: 'A clean modular office assigns separate rooms for Accounting, Shipping, and Sales, each with one clear reception desk. If salespeople start sneaking through the back door to grab accounting ledgers directly, chaos spreads fast. CI boundary checks act like locked side doors keeping every team using the reception desk.',
      technicalExplanation: 'Layer-first directory trees hide cross-domain entanglement because every file in `services/` can freely import every file in `models/`. By contrast, domain-first packaging pairs with three enforceable rules: (1) Zero cross-module imports reaching inside `internal/`; callers may only import from `modules/<name>/public`. (2) Separate persistence ownership where each module queries only its own tables or Postgres schema, communicating cross-module via facade calls or in-process/outbox domain events. (3) Acyclic dependency graphs preventing circular imports between domains (e.g., if `orders` calls `billing` and `billing` calls `orders`, extract a shared ID contract or invert via event). Combine static import linting (ESLint `no-restricted-imports`, `dependency-cruiser`, or ArchUnit) with CI migration checks rejecting cross-schema foreign keys if future service extraction is a real possibility.',
      realWorldExample: 'Shopify famously enforced domain boundaries across its giant Rails monolith using Packwerk static checks and explicit public APIs before selectively extracting services.',
      commonMistakes: [
        'Relying solely on wiki diagrams and code-review memory instead of automated CI boundary checks.',
        'Creating a massive catch-all `shared/` or `common/` folder that silently re-couples every domain module.',
      ],
      edgeCases: [
        'Reporting views requiring cross-domain joins can read from dedicated read projections or analytical replicas rather than polluting transactional write modules.',
      ],
      interviewReadyAnswer: 'Structure packages by business domain with explicit public facades and private internals, isolate database tables per module, eliminate circular dependencies with domain events, and enforce zero illegal cross-imports automatically in CI using tools like dependency-cruiser, ArchUnit, or Packwerk.',
      followUps: [
        {
          question: 'How do you handle a cross-module database join needed for an admin screen?',
          answer: 'Compose data via public module APIs for small lists or maintain a dedicated denormalized read model updated asynchronously by domain events for heavy queries.',
        },
        {
          question: 'What is the biggest sign a modular monolith is ready to split one module out?',
          answer: 'Distinct independent scaling/security needs or heavy release contention despite already clean internal public interfaces.',
        },
      ],
      relatedLessonIds: ['writing-rfcs-and-adrs'],
      relatedQuestionIds: ['lld-0005', 'lld-0007'],
      references: [],
    },
  },
  {
    id: 'lld-0007',
    slug: 'extensible-plugin-microkernel-sandbox-design',
    title: 'Designing a Safe Plugin / Microkernel Extension System',
    prompt: 'How do you design an extensible plugin host so third-party or internal teams can add custom behaviors without crashing or slowing down the core platform?',
    subject: 'low-level-design',
    topic: 'Architecture Styles',
    subtopic: 'Plugin Microkernel',
    difficulty: 'expert',
    questionType: 'architecture',
    requiredKnowledge: ['Interface versioning', 'Sandboxing', 'Circuit breakers'],
    companies: ['shopify', 'stripe', 'vscode', 'cloudflare'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Keep the core microkernel minimal and rock-solid, exposing only narrow, versioned, capability-gated extension contracts. Isolate every plugin outside the core failure domain using processes, WebAssembly, worker isolates, or remote webhooks equipped with strict memory quotas, CPU/wall-clock timeouts, explicit network allowlists, and per-plugin circuit breakers. Pass immutable snapshot payloads rather than live internal object references so faulty plugins cannot corrupt kernel state, and enforce structured lifecycle hooks (`init`, `execute`, `health`, `teardown`) alongside compatibility checks on every upgrade.',
      simpleExplanation: 'Think of a browser running extensions or an aircraft hosting avionics modules. The cockpit computer stays small and certified while plug-in tools sit inside shielded slots with circuit breakers. If a map add-on freezes or draws too much power, its breaker pops cleanly and the plane keeps flying.',
      technicalExplanation: 'In-process dynamic loading (`require()` arbitrary JS/JARs sharing heap and event loop) is easy to prototype but catastrophically fragile: one uncaught exception, memory leak, or synchronous busy loop freezes the entire host for all tenants. Production microkernels decouple extension execution across four layers: (1) Versioned Contract (`apiVersion: "2026-01"`) negotiated at registration time with strict schema validation on inputs and outputs; (2) Isolation Runtime (V8 isolates, WASM modules with fuel/memory caps, OS containers, or signed async HTTPS webhooks for untrusted third-party code); (3) Resilience Guardrails wrapping every invocation with tight timeouts (e.g., 50 ms sync budget), bulkhead concurrency limits, and automatic quarantine circuit breakers disabling flapping plugins; and (4) Least-Privilege Capabilities declared in a manifest so a shipping-label plugin can read address fields without touching customer payment tokens or internal networks. Emit per-plugin latency, error-rate, and CPU telemetry so operators can immediately pinpoint noisy extensions.',
      realWorldExample: 'Modern edge/commerce extensibility platforms execute merchant checkout extensions inside sandboxed WebAssembly isolates with strict instruction budgets and sub-50 ms timeouts.',
      commonMistakes: [
        'Running untrusted third-party plugin code synchronously inside the core process heap and event loop.',
        'Passing mutable live core entity references to plugins instead of frozen contract DTO snapshots.',
      ],
      edgeCases: [
        'Non-critical plugins (loyalty badge rendering) should fail open with fallback UI; critical compliance plugins (fraud/tax checks) must fail closed or route to manual review.',
      ],
      interviewReadyAnswer: 'Keep the kernel tiny with versioned immutable contracts and manifest-based least-privilege permissions. Isolate plugins in sandboxes (WASM, worker isolates, or signed webhooks) with memory caps, tight timeouts, bulkheads, and circuit breakers, and decide explicitly per hook whether failures fail open or fail closed.',
      followUps: [
        {
          question: 'When should a plugin run asynchronously via events instead of synchronously in-request?',
          answer: 'Whenever its output is not required to approve or render the immediate user response, such as CRM syncs, notifications, or analytics enrichment.',
        },
        {
          question: 'How do you retire an old plugin API version safely?',
          answer: 'Run automated deprecation telemetry showing active callers per version, publish compatibility adapters where feasible, and enforce Sunset headers with ample migration notice.',
        },
      ],
      relatedLessonIds: ['writing-rfcs-and-adrs'],
      relatedQuestionIds: ['lld-0006'],
      references: [],
    },
  },
  {
    id: 'lld-0008',
    slug: 'parking-lot-ood-concurrency-fee-strategy',
    title: 'Parking Lot Low-Level Design: Extensibility & Concurrency',
    prompt: 'Design an object-oriented multi-level Parking Lot supporting multiple vehicle sizes, pluggable fee pricing, ticket tracking, and concurrent entry gates without double-assigning spots.',
    subject: 'low-level-design',
    topic: 'OOD Case Studies',
    subtopic: 'Parking Lot',
    difficulty: 'intermediate',
    questionType: 'architecture',
    requiredKnowledge: ['OOP', 'Strategy pattern', 'Concurrency'],
    companies: ['amazon', 'microsoft', 'uber', 'google'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Separate physical topology (`ParkingLot`, `Level`, `ParkingSpot`), transaction state (`Ticket`, `Receipt`), and mutable policies (`SpotAllocationStrategy`, `FeeCalculationStrategy`) behind narrow interfaces. Guard each spot transition atomically (`FREE -> OCCUPIED -> FREE`) so two entry gates arriving concurrently can never assign the exact same spot twice, and inject a `Clock` interface so hourly fee edge cases stay deterministic in unit tests.',
      simpleExplanation: 'Think of a parking garage with separate roles: concrete floors hold painted spaces, paper tickets record arrival time, a cashier policy sets hourly vs weekend rates, and a green/red sensor locks each bay the instant one car enters so a second gate never sends another driver to that same bay.',
      technicalExplanation: 'Avoid hardcoding pricing or spot-matching rules inside `ParkingLot`. Use a `VehicleSize` enum (`MOTORCYCLE`, `COMPACT`, `LARGE`) paired with compatibility rules (a motorcycle may fit compact spots if allowed by policy). Inject `AllocationStrategy` (nearest-to-entrance, level-balanced) and `FeeStrategy` (flat hourly, tiered peak/weekend) via constructor dependency injection. Store active tickets in a concurrent map keyed by opaque `ticketId` referencing exact `spotId`. Concurrency correctness requires atomic check-and-set on spot state (per-spot lock or SQL `UPDATE spots SET occupied=true WHERE id=$1 AND occupied=false` in distributed multi-gate setups). Keep exit idempotent so scanning the same paid ticket twice does not double-charge or corrupt free counts.',
      realWorldExample: 'Multi-gate garages replace in-memory spot locks with database row-level conditional updates while keeping identical `FeeStrategy` domain interfaces.',
      codeExample: {
        language: 'typescript',
        title: 'Atomic spot claim preventing double assignment',
        code: `export class Spot {
  constructor(public readonly id: string, public readonly size: 'S' | 'M' | 'L', private busy = false) {}
  tryClaim(): boolean {
    if (this.busy) return false;
    this.busy = true;
    return true;
  }
  release(): void { this.busy = false; }
}`,
        explanation: 'Encapsulates the occupancy guard inside tryClaim so callers cannot separate checking availability from reserving it.',
        expectedOutput: 'First tryClaim returns true; second concurrent claim returns false until release() runs.',
      },
      commonMistakes: [
        'Doing `if (spot.isFree()) spot.setFree(false)` across two unsynchronized steps allowing race double-allocation.',
        'Hardcoding weekend/surge fee math directly inside `ParkingLot.exit()`.',
      ],
      edgeCases: [
        'Zero-minute accidental entry-exit grace windows and lost-ticket flat-fee fallback policies.',
      ],
      interviewReadyAnswer: 'Model `ParkingLot -> Level -> Spot` with `Ticket` records, inject `AllocationStrategy`, `FeeStrategy`, and `Clock` interfaces, guard spot claims atomically inside `tryClaim` (or SQL conditional update across multiple gates), and keep ticket exit idempotent.',
      followUps: [
        { question: 'How do you scale entry gate spot lookup from O(N) scan to O(1)?', answer: 'Maintain a free-spot queue or priority heap bucketed by `VehicleSize` per level.' },
        { question: 'How would you support EV charging spots cleanly?', answer: 'Compose a capability flag/amenity tag onto `Spot` and handle kWh surcharge inside a composed `FeeStrategy`.' },
      ],
      relatedLessonIds: ['LES-053'],
      relatedQuestionIds: ['lld-0009'],
      references: [],
    },
  },
  {
    id: 'lld-0009',
    slug: 'lru-cache-hashmap-doubly-linked-list-ood',
    title: 'Thread-Safe Bounded LRU Cache Implementation (O(1))',
    prompt: 'How do you implement a bounded LRU cache delivering O(1) `get` and `put`, optional TTL expiry, and safe concurrent access without stalling readers?',
    subject: 'low-level-design',
    topic: 'Data Structures & OOD',
    subtopic: 'Caching',
    difficulty: 'intermediate',
    questionType: 'architecture',
    requiredKnowledge: ['HashMap', 'Doubly Linked List', 'Lock striping'],
    companies: ['google', 'meta', 'amazon', 'linkedin'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Combine a HashMap (mapping key -> node pointer in O(1)) with a Doubly Linked List (ordering entries from most-recently used at head to least-recently used at tail in O(1)). On `get`, unlink and promote the hit node to head; on `put` at full capacity, evict the tail node and remove its key from the map. Support lazy TTL expiry on read plus periodic cleanup, and scale concurrency via lock striping (sharding the cache into N independent segments).',
      simpleExplanation: 'Imagine a bookshelf holding 5 favorite books plus an index card box telling you exactly where every book sits. Whenever you read a book, you slide it to the left end. When a 6th brand-new book arrives, you pull the dusty book sitting at the far right end off the shelf.',
      technicalExplanation: 'A singly linked list forces O(N) traversal to unlink an interior node, breaking constant-time guarantees. A sentinel-headed/tailed doubly linked list eliminates null-branch edge cases when unlinking head, tail, or single-element nodes. In JavaScript/TypeScript, `Map` preserves insertion order and gives amortized O(1) `delete` + `set` for simple single-threaded caches. In multi-threaded runtimes (Java, Go, C++), wrapping one global mutex around every `get` creates severe contention because even reads mutate recency links. Sharding into 16 or 64 independent LRU segments by `hash(key) % shards` cuts lock contention dramatically with minimal complexity. Always bound capacity strictly by count or estimated byte weight so large values cannot silently trigger OOM crashes.',
      realWorldExample: 'Production embedded caches (Caffeine, Go groupcache) combine segmented/striped structures with approximate TinyLFU admission filters for superior hit rates under scan bursts.',
      codeExample: {
        language: 'typescript',
        title: 'O(1) bounded LRU cache using ordered Map',
        code: `export class LruCache<K, V> {
  private map = new Map<K, V>();
  constructor(private readonly cap: number) {}
  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key)!;
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  put(key: K, val: V): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.cap) this.map.delete(this.map.keys().next().value!);
    this.map.set(key, val);
  }
}`,
        explanation: 'Map preserves insertion order so delete+set moves accessed keys to the MRU end while keys().next() identifies the LRU victim.',
        expectedOutput: 'get refreshes key recency; put past capacity evicts the least recently accessed entry in O(1).',
      },
      commonMistakes: [
        'Forgetting to refresh node recency on `get()` or update-in-place `put()`.',
        'Omitting sentinel head/tail pointers in custom DLLs, causing null dereference bugs at size 1.',
      ],
      edgeCases: [
        'Capacity of 0 or 1, and expiring TTL entries that still count against capacity until lazily purged.',
      ],
      interviewReadyAnswer: 'Use a HashMap pointing into a sentinel-guarded Doubly Linked List so lookup, promotion, and tail eviction all run in O(1). Add lazy TTL expiry checks with injected `Clock`, and use lock striping (sharded segments) to reduce reader mutation contention.',
      followUps: [
        { question: 'Why does a plain LRU suffer during a sequential full-table scan?', answer: 'One cold scan pushes every genuinely hot item out; LFU or TinyLFU admission guards protect hot working sets.' },
        { question: 'Why is bounding by entry count alone risky for variable JSON blobs?', answer: '10,000 tiny strings take 1 MB while 10,000 large payloads can consume gigabytes and OOM the host.' },
      ],
      relatedLessonIds: ['caching-eviction-stampedes'],
      relatedQuestionIds: ['lld-0008', 'lld-0010'],
      references: [],
    },
  },
  {
    id: 'lld-0010',
    slug: 'bank-transfer-deadlock-prevention-lock-ordering',
    title: 'Deadlock-Free Concurrent Banking Transfer Design',
    prompt: 'Two concurrent threads call `transfer(A, B, 100)` and `transfer(B, A, 50)` at the exact same instant. How do you guarantee zero deadlocks and exact conservation of money?',
    subject: 'low-level-design',
    topic: 'Concurrency & LLD',
    subtopic: 'Lock Ordering',
    difficulty: 'intermediate',
    questionType: 'architecture',
    requiredKnowledge: ['Deadlock avoidance', 'Integer cents', 'Transactions'],
    companies: ['stripe', 'bloomberg', 'paypal', 'oracle'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Acquire locks on both accounts strictly in deterministic canonical sorted ID order (`min(fromId, toId)` first, then `max(fromId, toId)`) rather than caller argument order. That eliminates circular wait conditions mathematically, making deadlocks between simultaneous opposing transfers impossible. Store amounts exclusively in integer minor units (cents), reject self-transfers or non-positive amounts upfront, and append balanced immutable debit/credit ledger entries inside the atomic critical section.',
      simpleExplanation: 'If Alice always picks up the smaller numbered locker key before the larger numbered one, and Bob follows the exact same numbering rule, they can never get stuck holding one key each waiting forever for the other person key.',
      technicalExplanation: 'Deadlock requires all four Coffman conditions: mutual exclusion, hold-and-wait, no preemption, and circular wait. Ordering locks globally breaks circular wait cleanly. Both `transfer(A, B)` and `transfer(B, A)` attempt to lock `A` first (since `"A" < "B"`). Whichever wins acquires `A` then `B`, validates sufficient funds inside the lock, debits source, credits destination, logs the immutable journal pair, and releases in reverse. In relational databases, the exact same discipline applies with `SELECT ... FROM accounts WHERE id IN ($1, $2) ORDER BY id ASC FOR UPDATE`. Notice also that `fromId === toId` must return early or reject cleanly to avoid self-deadlocking on non-reentrant mutexes.',
      realWorldExample: 'Every high-integrity financial transfer engine orders account locks deterministically and combines them with integer-cent minor units.',
      commonMistakes: [
        'Locking `fromAccount` then `toAccount` in caller-supplied argument order.',
        'Using IEEE-754 floating point dollars instead of integer cents.',
      ],
      edgeCases: [
        'Self-transfers (`fromId === toId`), multi-currency FX conversion snapshots, and negative/overflow amounts.',
      ],
      interviewReadyAnswer: 'Break circular wait by sorting account IDs canonically before acquiring locks (or using `ORDER BY id FOR UPDATE` in SQL). Reject self-transfers and invalid amounts, store integer cents, and record balanced debit/credit postings atomically.',
      followUps: [
        { question: 'How do you transfer money safely across two separate database shards?', answer: 'Use an idempotent Saga/outbox workflow with pending-hold states and reconciliation instead of cross-shard blocking locks.' },
        { question: 'What happens under optimistic locking retry storms on one hot merchant account?', answer: 'Queue hot-account updates asynchronously or shard internal settlement sub-buckets aggregated periodically.' },
      ],
      relatedLessonIds: ['sql-indexing-mvcc'],
      relatedQuestionIds: ['lld-0009', 'db-0009'],
      references: [],
    },
  },
  {
    id: 'lld-0011',
    slug: 'movie-seat-booking-state-machine-hold-expiry',
    title: 'Concurrent Movie Seat Booking & TTL Hold Architecture',
    prompt: 'Design the LLD and concurrency guards for a theater booking system where 2,000 users click seat `A12` simultaneously during opening night.',
    subject: 'low-level-design',
    topic: 'OOD Case Studies',
    subtopic: 'Reservations',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['State machines', 'TTL leases', 'Optimistic locking'],
    companies: ['amazon', 'airbnb', 'uber', 'salesforce'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Represent every `(showtime_id, seat_id)` as an explicit state machine (`OPEN -> HELD -> BOOKED`) carrying a `hold_until` expiry timestamp and `held_by_booking_id`. Execute seat holds via a single atomic conditional write (allowing claim only when `status = OPEN` OR `status = HELD AND hold_until < NOW()`), so strictly one of 2,000 concurrent clicks wins. When payment succeeds, transition atomically to `BOOKED` verifying ownership and non-expiry; abandoned holds auto-expire seamlessly with zero manual cleanup race.',
      simpleExplanation: 'Instead of letting a clerk eyeball a paper seating chart and erase names slowly, each seat carries a digital stamp showing either Open, Held until 7:05 PM, or Sold. Two thousand taps arrive together, the database stamps exactly one winner until 7:05 PM, and if that buyer never pays, the seat pops cleanly back open at 7:05:01 PM.',
      technicalExplanation: 'Holding a DB transaction open while a human types a credit card number destroys connection pools. Instead, separate reservation into two short atomic steps: (1) `POST /bookings/hold` runs one short transaction claiming all requested seats sorted canonically by `seat_id` (preventing multi-seat deadlocks!) with `hold_until = NOW() + 5 min`. If any requested seat fails the conditional claim count check, roll back the whole hold atomically so groups never get split unexpectedly. (2) `POST /bookings/confirm` runs after verified PSP payment, checking `status = HELD AND held_by = booking_id AND hold_until >= NOW()`. In extreme blockbuster opening drops, put a virtual waiting room queue in front of hold APIs and serve read-heavy seat maps from short-TTL Redis/edge snapshots so refreshes never starve SQL.',
      realWorldExample: 'Ticketing platforms pair sorted multi-seat atomic claims with short 5-10 minute lease TTLs and virtual waiting rooms during marquee launches.',
      commonMistakes: [
        'Keeping a pessimistic SQL lock open across the entire 5-minute user checkout timer.',
        'Locking multi-seat requests `[A12, A13]` and `[A13, A12]` unsorted, triggering deadlocks.',
      ],
      edgeCases: [
        'Late payment webhook arriving 10 seconds after hold expiry requires either safe re-check-and-book if still OPEN or automatic instant refund.',
      ],
      interviewReadyAnswer: 'Use an `OPEN -> HELD(hold_until) -> BOOKED` atomic state machine sorted by `seat_id` to prevent deadlocks and partial group holds. Check expiry inline during hold claims, confirm payments checking exact owner + expiry, and handle late-webhook races with auto-refund.',
      followUps: [
        { question: 'Do you even need a background reaper cron job to release expired holds?', answer: 'Correctness comes from checking `hold_until < NOW()` inline; an optional reaper keeps UI seat-map displays fresh.' },
        { question: 'How do you handle a late payment webhook after the seat was already re-sold?', answer: 'Detect the failed `HELD -> BOOKED` transition atomically, trigger an automatic refund workflow, and apologize clearly to the user.' },
      ],
      relatedLessonIds: ['sql-indexing-mvcc'],
      relatedQuestionIds: ['lld-0010', 'hld-0011'],
      references: [],
    },
  },
  ...ARCHITECTURE_LLD_QUESTIONS,
  ...FRONTEND_LLD_QUESTIONS,
  ...BACKEND_LLD_QUESTIONS,
  ...GAME_LLD_QUESTIONS,
  ...ROBOTICS_LLD_QUESTIONS,
];
