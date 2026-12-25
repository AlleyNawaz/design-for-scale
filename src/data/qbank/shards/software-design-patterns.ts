import type { QBankQuestion } from '@/domain/qbank-schema';

export const DESIGN_PATTERNS_QUESTIONS: QBankQuestion[] = [
  {
    id: 'dp-0001',
    slug: 'strategy-pattern-vs-switch-statements',
    title: 'Strategy Pattern for Interchangeable Algorithms',
    prompt: 'What problem does the Strategy design pattern solve, and when should you choose it over a simple `if/else` or `switch` statement?',
    subject: 'software-design-patterns',
    topic: 'Behavioral Patterns',
    subtopic: 'Strategy',
    difficulty: 'intermediate',
    questionType: 'architecture',
    language: 'typescript',
    requiredKnowledge: ['Interfaces', 'Polymorphism'],
    companies: ['microsoft', 'amazon', 'stripe', 'adobe', 'atlassian'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'The Strategy pattern encapsulates each algorithm or policy behind a shared interface so the caller can swap behavior at runtime without modifying core business logic. Choose it when variants grow over time, hold non-trivial logic, or must be tested independently.',
      simpleExplanation: 'A GPS app lets you switch between fastest driving, walking, and biking routes. Instead of one giant messy function full of `if mode == ...` branches, each travel mode lives in its own small planner that plugs into the same slot.',
      technicalExplanation: 'Strategy obeys the Open/Closed Principle: adding a new pricing rule or compression algorithm requires creating one new class implementing the interface and registering it, rather than editing a brittle central conditional touched by multiple teams. For just two trivial one-line branches that never change, a plain `if` statement is simpler and cleaner.',
      realWorldExample: 'An e-commerce checkout supports flat discounts, percentage coupons, buy-one-get-one rules, and regional tax calculators. Each pricing policy implements `calculate(subtotal): number` independently.',
      codeExample: {
        language: 'typescript',
        title: 'Pluggable discount strategies',
        code: `interface DiscountStrategy {
  apply(subtotal: number): number;
}

const noDiscount: DiscountStrategy = { apply: (s) => s };
const percentOff = (pct: number): DiscountStrategy => ({
  apply: (s) => Number((s * (1 - pct / 100)).toFixed(2)),
});

function checkoutTotal(subtotal: number, policy: DiscountStrategy): number {
  return policy.apply(subtotal);
}

console.log(checkoutTotal(100, noDiscount), checkoutTotal(100, percentOff(15)));`,
        expectedOutput: '100 85',
        explanation: 'checkoutTotal never inspects coupon types. Adding seasonal promotions requires zero edits to checkoutTotal.',
        complexity: 'O(1) dispatch.',
        edgeCases: ['In functional languages like TypeScript, simple strategies can be plain functions instead of boilerplate classes.'],
      },
      commonMistakes: [
        'Introducing Strategy classes for two trivial branches that will never expand.',
        'Forgetting to validate strategy lookup keys when selecting strategies dynamically from user input.',
      ],
      edgeCases: [
        'When strategies must execute in order and transform output step by step (like middleware), use Chain of Responsibility or Decorator instead.',
      ],
      interviewReadyAnswer: 'Strategy puts interchangeable algorithms behind one shared interface so callers swap behavior cleanly without sprawling `if/else` blocks. It works well for pricing rules, payment adapters, or retry policies; for tiny static branches, keep a plain conditional.',
      followUps: [
        {
          question: 'How does Strategy differ from State pattern?',
          answer: 'Both share similar structure, but Strategy is chosen explicitly by the caller and does not usually change itself. In State, the object transitions internally between states (like an order moving from Pending to Paid to Shipped).',
        },
        {
          question: 'How do you register strategies cleanly without a giant switch?',
          answer: 'Store them in a map keyed by identifier (`Map<string, Strategy>`), validate unknown keys explicitly, and inject the map during application startup.',
        },
      ],
      relatedLessonIds: [],
      relatedQuestionIds: ['oop-0001'],
      references: [],
    },
  },
  {
    id: 'dp-0002',
    slug: 'thread-safe-singleton-tradeoffs',
    title: 'Why Singletons Are Often Considered an Anti-Pattern',
    prompt: 'What problem does the Singleton pattern solve, and why do experienced backend engineers often prefer dependency injection instead?',
    subject: 'software-design-patterns',
    topic: 'Creational Patterns',
    subtopic: 'Singleton',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['Global state', 'Testing', 'Dependency injection'],
    companies: ['microsoft', 'amazon', 'google', 'adobe', 'ibm'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Singleton restricts a class to one shared instance globally (such as a config loader or connection pool). Engineers often avoid global Singletons because they hide dependencies, share mutable state across tests, and complicate parallel testing and lifecycle cleanup.',
      simpleExplanation: 'A classic Singleton acts like a global whiteboard everyone writes on directly. That seems convenient at first, until two tests run at the same time and overwrite each other notes, or you want two separate database connections in one app.',
      technicalExplanation: 'Rather than enforcing uniqueness inside the class via a private constructor and `getInstance()`, modern backend frameworks create a single instance inside a composition root (dependency injection container) and pass it explicitly via constructor parameters. This keeps the operational benefit of one shared connection pool while preserving testability, explicit dependency graphs, and clean shutdown ordering.',
      realWorldExample: 'An app using a global `Database.getInstance()` cannot easily run integration tests against two isolated test databases concurrently. Passing a `dbPool` parameter lets every test inject its own isolated pool cleanly.',
      commonMistakes: [
        'Implementing lazy Singleton creation in multithreaded languages without proper synchronization or double-checked locking memory barriers.',
        'Storing per-request user data (like current user ID or locale) on a shared Singleton instance, leaking data between users.',
      ],
      edgeCases: [
        'In multi-process servers (like forked workers or Kubernetes replicas), a Singleton exists once *per process*, never globally across the whole cluster.',
      ],
      interviewReadyAnswer: 'Singleton ensures one instance per process, which fits expensive pools or read-only config. However, global `getInstance()` hides dependencies and breaks test isolation. I prefer creating one shared instance at startup and injecting it through constructors.',
      followUps: [
        {
          question: 'How do you handle a shared cache when running 10 backend containers?',
          answer: 'An in-process Singleton cache will drift across the 10 pods. Use an external shared store like Redis for cluster-wide state, or accept bounded staleness with short TTLs for read-heavy local caches.',
        },
        {
          question: 'What happens during lazy initialization in Java without `volatile`?',
          answer: 'Instruction reordering can expose a partially constructed object reference to another thread under double-checked locking. Using `volatile`, an initialization-on-demand holder class, or an `enum` fixes it safely.',
        },
      ],
      relatedLessonIds: [],
      relatedQuestionIds: ['oop-0001'],
      references: [],
    },
  },
  {
    id: 'dp-0003',
    slug: 'circuit-breaker-pattern-resilience',
    title: 'Circuit Breaker Pattern in Microservices',
    prompt: 'How does the Circuit Breaker pattern protect distributed services from cascading failures, and how do its three states work?',
    subject: 'software-design-patterns',
    topic: 'Behavioral Patterns',
    subtopic: 'Resilience Patterns',
    difficulty: 'advanced',
    questionType: 'architecture',
    requiredKnowledge: ['Timeouts', 'Microservices', 'State machines'],
    companies: ['netflix', 'amazon', 'uber', 'stripe', 'datadog'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'A Circuit Breaker monitors downstream failures and stops sending traffic to a broken dependency so callers fail fast instead of exhausting threads waiting on timeouts. It moves between three states: Closed (normal), Open (reject immediately), and Half-Open (send limited probes to check recovery).',
      simpleExplanation: 'Just like an electrical breaker trips to prevent a house fire when wires overload, a software circuit breaker cuts off calls to a sick service before slow timeouts pile up and knock down healthy upstream services too.',
      technicalExplanation: 'In Closed state, requests pass through normally while a sliding window tracks error rate and slow-call rate. If failures cross a threshold (for example, 50 percent errors over 20 requests), the breaker transitions to Open for a cooldown window (such as 30 seconds), immediately returning fallback responses or 503 errors without consuming sockets. After cooldown, Half-Open lets a small number of probe requests through: success closes the breaker again; failure resets it back to Open.',
      realWorldExample: 'When a recommendation service slows from 20 ms to 8 seconds during an outage, the API gateway breaker trips Open and returns cached popular items in 2 ms, keeping checkout and homepage traffic healthy.',
      prosCons: {
        pros: [
          'Prevents thread-pool exhaustion and cascading outages across upstream services.',
          'Gives struggling downstream services breathing room to recover instead of receiving relentless retries.',
        ],
        cons: [
          'Badly tuned thresholds can trip spuriously during short blips and drop healthy traffic.',
          'Adds state synchronization and fallback testing complexity.',
        ],
      },
      commonMistakes: [
        'Setting aggressive retries *without* a circuit breaker or budget, multiplying load onto a recovering service by 3x or 10x.',
        'Not combining circuit breakers with explicit request timeouts.',
      ],
      edgeCases: [
        'In low-traffic endpoints (1 request/min), a naive rolling failure percentage can trip Open on one transient error. Require a minimum call volume before evaluating error rates.',
      ],
      interviewReadyAnswer: 'A Circuit Breaker protects callers from hanging on dead dependencies using three states: Closed passes traffic normally; Open fails fast immediately after error thresholds trip; Half-Open sends a few test probes after cooldown to confirm recovery before reopening full flow.',
      followUps: [
        {
          question: 'Should a breaker track errors per pod or globally?',
          answer: 'Normally per pod in-process (zero network overhead, avoids adding a central SPOF). If one upstream replica is unhealthy while others are fine, pair it with outlier detection at the load balancer.',
        },
        {
          question: 'What is the Bulkhead pattern and how does it pair with Circuit Breakers?',
          answer: 'Bulkheads isolate separate thread pools or connection pools per dependency (like ship compartments) so a slow analytics API can never consume connections reserved for checkout payments.',
        },
      ],
      relatedLessonIds: ['api-idempotency-rate-limiting'],
      relatedQuestionIds: ['dp-0001'],
      references: [],
    },
  },
];
