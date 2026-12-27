import type { QBankQuestion } from '@/domain/qbank-schema';
import { ARCHITECTURE_OOP_QUESTIONS } from '../software-architecture-items.ts';

export const OOP_QUESTIONS: QBankQuestion[] = [
  {
    id: 'oop-0001',
    slug: 'composition-over-inheritance',
    title: 'Why Engineers Favor Composition Over Inheritance',
    prompt: 'What problems arise from deep class inheritance hierarchies, and how does composition solve them?',
    subject: 'oop',
    topic: 'Composition vs Inheritance',
    subtopic: 'Extensibility',
    difficulty: 'beginner',
    questionType: 'comparison',
    language: 'typescript',
    requiredKnowledge: ['Classes', 'Interfaces'],
    companies: ['microsoft', 'adobe', 'amazon', 'stripe', 'bloomberg'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Deep inheritance tightly couples child classes to parent internals (the fragile base class problem) and locks behavior at compile time. Composition builds objects out of focused, interchangeable collaborators injected through interfaces, keeping code flexible and easy to test.',
      simpleExplanation: 'Inheritance says a duck "is a" flying swimming bird. Later someone adds a rubber duck that swims and squeaks but cannot fly, breaking your tree. Composition lets you snap small abilities together like Lego blocks: give real ducks flying + swimming parts, and rubber ducks swimming + squeaking parts.',
      technicalExplanation: 'With inheritance, subclasses inherit every method and protected state of superclasses even when unwanted, violating Liskov Substitution and Interface Segregation. Changing a method signature or internal call order in a base class silently breaks subclasses. Composition delegates work to small interfaces (`Notifier`, `PaymentGateway`), allowing runtime swapping and trivial unit-test mocks.',
      realWorldExample: 'Instead of creating `RetryableCachedHttpUserService extends CachedHttpUserService extends HttpUserService`, a service accepts a `Repository` interface and wraps decorators (`CachingRepo`, `RetryingRepo`) cleanly.',
      codeExample: {
        language: 'typescript',
        title: 'Composition with injected Notifier interface',
        code: `interface Notifier {
  send(message: string): string;
}

class EmailNotifier implements Notifier {
  send(message: string): string {
    return 'EMAIL: ' + message;
  }
}

class OrderService {
  constructor(private notifier: Notifier) {}
  checkout(orderId: string): string {
    return this.notifier.send('Confirmed ' + orderId);
  }
}

const svc = new OrderService(new EmailNotifier());
console.log(svc.checkout('ORD-101'));`,
        expectedOutput: 'EMAIL: Confirmed ORD-101',
        explanation: 'OrderService depends on the Notifier contract, not a concrete class, so switching to SMS or a mock requires zero edits to OrderService.',
        complexity: 'O(1) delegation overhead.',
        edgeCases: ['Keep shallow inheritance only when a strict, permanent "is-a" behavioral contract holds everywhere.'],
      },
      commonMistakes: [
        'Using inheritance just to share two helper methods between unrelated classes.',
        'Creating 5-level abstract class hierarchies where tracing one method call requires jumping across five files.',
      ],
      edgeCases: [
        'Excessive delegation without clear ownership can scatter tiny single-line wrappers across too many files; compose along real change boundaries.',
      ],
      interviewReadyAnswer: 'Inheritance couples child classes to parent implementation details and breaks easily when requirements combine behaviors unexpectedly. Composition injects small single-purpose interfaces as fields, allowing behavior to be swapped at runtime, mocked easily in tests, and changed independently.',
      followUps: [
        {
          question: 'When is inheritance still the right choice?',
          answer: 'When modeling a genuine, stable "is-a" taxonomy where every subclass satisfies the exact parent contract without disabling inherited methods (for instance, custom domain exception subclasses).',
        },
        {
          question: 'How does composition relate to Dependency Inversion?',
          answer: 'Both depend on abstractions (interfaces) rather than concrete subclasses, allowing high-level business rules to remain independent from infrastructure details.',
        },
      ],
      relatedLessonIds: ['LES-045'],
      relatedQuestionIds: ['oop-0002'],
      references: [],
    },
  },
  {
    id: 'oop-0002',
    slug: 'solid-principles-with-real-violations',
    title: 'SOLID Principles in Real Backend Code',
    prompt: 'Explain the Liskov Substitution Principle (LSP) with a classic violation and explain how fixing it improves software design.',
    subject: 'oop',
    topic: 'SOLID',
    subtopic: 'Liskov Substitution',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    language: 'typescript',
    requiredKnowledge: ['Inheritance', 'Polymorphism', 'Interfaces'],
    companies: ['microsoft', 'amazon', 'adobe', 'atlassian', 'oracle'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Liskov Substitution Principle states that any subtype must be safely usable wherever its parent type is expected without surprising callers, weakening guarantees, or throwing unexpected unsupported-operation errors.',
      simpleExplanation: 'If a function asks for a Bird and expects to call `fly()`, handing it a Penguin that crashes with "Penguins cannot fly" breaks the promise the parent type made. Even though a penguin is a bird in biology, it is not a flying bird in your code.',
      technicalExplanation: 'LSP requires behavioral subtyping: a subclass cannot strengthen preconditions (reject inputs the parent accepted), weaken postconditions (return weaker guarantees than the parent promised), or break class invariants that callers already rely upon. Violations force callers to add ugly `if (x instanceof SpecialCase)` checks across the codebase, which simultaneously break the Open/Closed Principle and make adding new implementations risky. Separating read and write capabilities into distinct narrow interfaces keeps every concrete class honest about what operations it actually supports at compile time rather than failing unexpectedly at runtime.',
      realWorldExample: 'Suppose `StorageClient` guarantees `write(key, bytes)` succeeds on durable storage. Adding a `ReadOnlyArchiveClient extends StorageClient` that throws `UnsupportedOperationException` on `write()` breaks callers expecting any `StorageClient` to be writable. Split into `ReadableStore` and `WritableStore` interfaces instead.',
      codeExample: {
        language: 'typescript',
        title: 'Splitting interfaces to respect LSP',
        code: `interface ReadableStore {
  read(key: string): string | null;
}

interface WritableStore extends ReadableStore {
  write(key: string, value: string): void;
}

class ReadOnlyArchive implements ReadableStore {
  read(key: string): string | null {
    return key === 'doc1' ? 'archived-content' : null;
  }
}

const archive: ReadableStore = new ReadOnlyArchive();
console.log(archive.read('doc1'));`,
        expectedOutput: 'archived-content',
        explanation: 'By separating read and write contracts, no class ever implements a method it must reject at runtime.',
        complexity: 'Zero runtime cost (compile-time contract check).',
        edgeCases: ['Applies equally to REST/gRPC API contracts: changing an endpoint response silently breaks substituting clients.'],
      },
      commonMistakes: [
        'Designing class hierarchies strictly after real-world nouns (Square extends Rectangle) instead of behavioral contracts.',
        'Throwing `NotImplementedError` inside overridden subclass methods to silence compiler errors.',
      ],
      edgeCases: [
        'Immutable versus mutable collections frequently violate LSP if a read-only list implements a mutable `List` interface with throwing `add()` calls.',
      ],
      interviewReadyAnswer: 'LSP requires that a subclass honor every behavioral promise of its parent so callers never hit surprise exceptions or check concrete types with `instanceof`. Fix violations like read-only subclasses throwing on `write()` by splitting capabilities into smaller focused interfaces.',
      followUps: [
        {
          question: 'Why does `Square extends Rectangle` violate LSP?',
          answer: 'A caller holding a `Rectangle` expects `setWidth(5)` followed by `setHeight(10)` to yield area 50. A `Square` forces width equal to height, silently returning area 100 and breaking the caller invariant.',
        },
        {
          question: 'How does Interface Segregation reinforce LSP?',
          answer: 'Smaller, role-specific interfaces prevent classes from being forced to implement irrelevant methods that end up stubbed or throwing errors.',
        },
      ],
      relatedLessonIds: ['LES-046'],
      relatedQuestionIds: ['oop-0001'],
      references: [],
    },
  },
  {
    id: 'oop-0003',
    slug: 'encapsulation-vs-abstraction-with-example',
    title: 'Encapsulation vs Abstraction',
    prompt: 'What is the practical difference between encapsulation and abstraction in object-oriented design?',
    subject: 'oop',
    topic: 'Four Pillars',
    subtopic: 'Encapsulation vs Abstraction',
    difficulty: 'beginner',
    questionType: 'comparison',
    requiredKnowledge: ['Classes', 'Access modifiers'],
    companies: ['microsoft', 'adobe', 'salesforce', 'ibm', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'Abstraction hides unnecessary complexity behind a simple interface so callers focus on *what* an object does. Encapsulation protects internal data and enforces invariants by restricting direct access so callers cannot put the object into an invalid state.',
      simpleExplanation: 'Driving a car shows both. The steering wheel and gas pedal are abstraction: you do not need to understand fuel injection to turn left. The locked hood protecting the engine wiring from accidental changes is encapsulation.',
      technicalExplanation: 'Abstraction operates at the design and contract level (exposing `charge(amount)` on a `PaymentProcessor` interface while hiding HTTP retries and signing). Encapsulation operates at the implementation boundary (marking `balance` private so external code cannot set `account.balance = -500`, forcing changes through `withdraw()` which checks sufficient funds).',
      realWorldExample: 'A `BankAccount` class exposes `deposit()` and `withdraw()` (encapsulation protects `balance` from invalid negative writes). Calling `paymentGateway.refund(orderId)` hides multi-step bank clearing APIs behind one method (abstraction).',
      comparison: {
        labelA: 'Abstraction',
        labelB: 'Encapsulation',
        rows: [
          { dimension: 'Main goal', optionA: 'Hide complexity, expose intent', optionB: 'Protect state and enforce invariants' },
          { dimension: 'Focus', optionA: 'What the object does', optionB: 'How internal data stays valid' },
          { dimension: 'Tools used', optionA: 'Interfaces, abstract APIs', optionB: 'Private fields, getters/methods' },
        ],
      },
      commonMistakes: [
        'Wrapping every private field with blind `getX()` and `setX()` methods and calling it encapsulation (callers can still assign invalid values freely).',
        'Over-abstracting a tiny one-use helper into three redundant interface layers.',
      ],
      edgeCases: [
        'In languages without strict compile-time private enforcement (like older JavaScript objects), true encapsulation uses `#privateFields` or closures.',
      ],
      interviewReadyAnswer: 'Abstraction hides complexity behind a clean interface focused on what something does. Encapsulation guards internal state behind controlled methods so invariants cannot be bypassed. You use abstraction to simplify design and encapsulation to protect correctness.',
      followUps: [
        {
          question: 'Why are public setters often harmful to encapsulation?',
          answer: 'An unconstrained `setBalance(x)` exposes raw state mutation without enforcing business rules like non-negative balance or audit logging. Prefer domain methods like `deposit(amount)` and `withdraw(amount)`.',
        },
        {
          question: 'What is a leaky abstraction?',
          answer: 'When an abstraction forces callers to understand underlying implementation failures anyway, such as an ORM leaking slow N+1 SQL query behavior or a remote RPC pretending to be a local instant function call.',
        },
      ],
      relatedLessonIds: ['LES-045'],
      relatedQuestionIds: ['oop-0001'],
      references: [],
    },
  },
  {
    id: 'oop-0004',
    slug: 'composition-over-inheritance-real-world-lld',
    title: 'Favoring Composition Over Inheritance in Machine Coding & LLD',
    prompt: 'Explain with a concrete fee/pricing or notification example why deep inheritance hierarchies break down and how composition solves them cleanly.',
    subject: 'oop',
    topic: 'Object Design',
    subtopic: 'Composition',
    difficulty: 'beginner',
    questionType: 'conceptual',
    requiredKnowledge: ['Polymorphism', 'Interfaces', 'SOLID'],
    companies: ['microsoft', 'amazon', 'adobe', 'oracle'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'Inheritance locks types into one rigid compile-time tree, causing combinatorial subclass explosion whenever independent features mix (e.g., `WeekendEvAirportParkingLot`). Composition injects narrow single-purpose collaborators (`FeeStrategy`, `AllocationStrategy`, `ChannelAdapter`) so behaviors combine and swap flexibly at runtime and remain trivial to unit test.',
      simpleExplanation: 'Inheritance is like gluing wheels, radio, and roof rack permanently onto a wooden block. Composition is LEGO bricks: snap the exact features you need together and swap one piece cleanly without rebuilding the whole car.',
      technicalExplanation: 'Deep inheritance violates encapsulation because subclasses silently depend on parent protected fields and internal method call order (the fragile base class problem). With composition, `ParkingLot` delegates fee computation to an injected `FeeStrategy` interface; adding EV charging or holiday surge adds one small focused strategy without touching existing tested classes. Still use simple shallow inheritance (1 level) where genuine strict `is-a` domain taxonomy holds cleanly.',
      realWorldExample: 'Almost every Step 21 LLD exercise (Parking Lot, Expense Split, Notification Framework) composes pluggable strategy interfaces rather than deep subclass trees.',
      commonMistakes: [
        'Forcing artificial `is-a` inheritance solely to reuse 5 lines of helper code.',
        'Creating brittle 4-level abstract class hierarchies under 45-minute machine coding clocks.',
      ],
      edgeCases: [
        'Avoid over-fragmenting trivial one-off functions into 6 single-method wrapper classes with zero second implementation.',
      ],
      interviewReadyAnswer: 'Prefer composition with small injected strategy/adapter interfaces when behaviors combine independently (pricing, retries, storage) to avoid subclass explosion and fragile base classes.',
      followUps: [
        { question: 'When IS simple inheritance still clean?', answer: 'When a genuine strict subtype invariant exists with shallow depth (1 level) or simple framework exceptions.' },
        { question: 'How does composition help unit testing?', answer: 'Tests swap deterministic fakes for clock, payment, or notifier ports in milliseconds.' },
      ],
      relatedLessonIds: ['LES-053'],
      relatedQuestionIds: ['oop-0005'],
      references: [],
    },
  },
  {
    id: 'oop-0005',
    slug: 'immutability-value-objects-thread-safety',
    title: 'Value Objects, Immutability & Safer Concurrent Designs',
    prompt: 'How do immutable Value Objects (like `Money`, `DateRange`, or `Coordinates`) prevent subtle bugs in banking, booking, and multi-threaded OOP systems?',
    subject: 'oop',
    topic: 'Object Design',
    subtopic: 'Immutability',
    difficulty: 'intermediate',
    questionType: 'conceptual',
    requiredKnowledge: ['Encapsulation', 'Equality', 'Concurrency'],
    companies: ['stripe', 'google', 'apple', 'bloomberg'],
    provenance: 'original_practice',
    sources: [],
    status: 'published',
    qualityScore: 94,
    answer: {
      directAnswer: 'Immutable Value Objects validate invariants once at construction (e.g., valid currency, `start < end`, integer cents), prohibit mutation afterward, and compare by value rather than memory address. That guarantees zero aliased side-effect bugs, zero data races when shared across threads, and eliminates scattering duplicate validation checks across every service method.',
      simpleExplanation: 'A printed $20 banknote never quietly changes into $5 inside your pocket because another person touched a copy of it. Passing unchangeable value cards guarantees every function sees the exact valid numbers it expects.',
      technicalExplanation: 'Primitive obsession passes raw `number` cents, `string` currency, and loose `lat, lng` floats around every signature, letting callers swap `lat`/`lng` silently or add USD to EUR. Wrapping them in `readonly` Value Objects enforces invariants unconditionally: `Money.add(other)` asserts matching currencies before returning a brand-new `Money` instance; `UtcInterval` asserts `start < end` once. Immutable snapshots also make Undo/Redo stacks, event histories, and concurrent cache sharing dramatically safer because reads never race partial writes.',
      realWorldExample: 'Financial ledgers, hotel date-range schedulers, and geospatial distance libraries rely heavily on immutable value types.',
      commonMistakes: [
        'Returning internal mutable `Date` or array references directly from getters without defensive copies.',
        'Forgetting proper value equality (`equals`/`hashCode`) when using value objects as Map keys in Java/Python.',
      ],
      edgeCases: [
        'High-frequency tight inner loops (e.g., physics/video frames) occasionally prefer mutable pre-allocated buffers to avoid GC pressure.',
      ],
      interviewReadyAnswer: 'Validate invariants once inside immutable Value Objects (`Money`, `UtcInterval`) using value equality and integer minor units. That eliminates primitive obsession, aliased mutation bugs, and read-side data races.',
      followUps: [
        { question: 'Why distinguish Entities from Value Objects?', answer: 'Entities carry persistent identity over time (e.g., `Order #42` changing status); Value Objects are defined purely by their attributes (e.g., `$15.00 USD`).' },
        { question: 'When does immutability hurt performance?', answer: 'Allocating millions of short-lived copies per second inside hot numeric/media loops.' },
      ],
      relatedLessonIds: ['LES-053'],
      relatedQuestionIds: ['oop-0004'],
      references: [],
    },
  },
  ...ARCHITECTURE_OOP_QUESTIONS,
];
