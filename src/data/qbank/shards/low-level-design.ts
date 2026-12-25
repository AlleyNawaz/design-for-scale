import type { QBankQuestion } from '@/domain/qbank-schema';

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
      relatedLessonIds: [],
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
      relatedLessonIds: [],
      relatedQuestionIds: ['ds-0004'],
      references: [],
    },
  },
];
