import type { StudioCategory, StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface ArchitectureStudioSpec {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: StudioDifficulty;
  hours: number;
  folder: string;
  exportName: string;
  problem: string;
  caseId: string;
  skill: string;
  category: StudioCategory;
  lessons: string[];
  phaseFocus: string[];
}

function buildProject(spec: ArchitectureStudioSpec): StudioProject {
  const path = `examples/studio-starters/${spec.folder}`;
  return {
    id: spec.id,
    title: spec.title,
    shortDescription: spec.shortDescription,
    category: spec.category,
    projectType: 'simulation',
    difficulty: spec.difficulty,
    estimatedHours: spec.hours,
    learningObjectives: [
      `Turn the ${spec.title.toLowerCase()} brief into a deterministic architecture model.`,
      'Keep architecture results labeled as local educational models.',
      'Reject invalid input without inventing a result.',
      'State that the starter does not scan a production codebase or deploy a service.',
    ],
    prerequisites: spec.lessons.slice(0, 2),
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'An architecture model that accepts a forbidden dependency or invents a pass will look complete while the boundary is already broken.',
    educationalShortcuts: [
      'The starter keeps the teaching architecture model in one process. It does not scan a production repository, deploy a service, or persist an event store.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic architecture inputs.',
        'Reject invalid input without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no production host or host eval.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter inspected a real company codebase.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates the architecture rule, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach the architecture rule without pretending a production system is running.',
      alternatives: [
        { name: 'Accept every input', limitation: 'Invalid input is published as if it were valid.' },
        { name: 'Evaluate learner source with host eval', limitation: 'The course would expose the host environment.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the architecture rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic modules, commands, or decisions.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic input only.', 'Do not call eval or the shell.', 'Do not request an arbitrary external URL or read host secrets.'],
      scaling: ['This model is single-process.', 'A real system adds a codebase, review process, and durable store.'],
      tradeoffs: ['In-memory state is easy to test and disappears when the process exits.'],
    },
    phases: spec.phaseFocus.map((focus, index) =>
      phase(
        index + 1,
        `${spec.folder}-${index + 1}`,
        focus,
        [`Complete the ${focus.toLowerCase()} step for ${spec.title}.`],
        [
          `Write the ${focus.toLowerCase()} behavior for ${spec.id}.`,
          `Keep the ${spec.folder} records synthetic and deterministic.`,
          `Record one invalid input that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not scan a production codebase.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid input is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a production codebase scan.',
      'Tests use synthetic input only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a bad result?'],
    relatedLessonIds: spec.lessons,
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: ArchitectureStudioSpec[] = [
  { id: 'stu-arch-refactor-poor', title: 'Refactor a Poorly Structured Application', shortDescription: 'Refactor a teaching app that mixes SQL, checkout, and mail in one module.', difficulty: 'Beginner', hours: 14, folder: 'arch-refactor-poor', exportName: 'createArchRefactorPoor', problem: 'A checkout demo stores orders, charges cards, and sends mail in one class. A fee change edits every concern.', caseId: 'ecs-arch-poor-abstraction-hypothetical', skill: 'Architecture refactoring', category: 'Backend engineering', lessons: ['LES-047', 'LES-046'], phaseFocus: ['Poor app contract', 'Responsibility split rule', 'Dependency direction rule', 'Core implementation', 'Mixed concern reject', 'Review and report'] },
  { id: 'stu-arch-layered-app', title: 'Build a Layered Application', shortDescription: 'Build a teaching layered app with presentation, application, and persistence layers.', difficulty: 'Beginner', hours: 16, folder: 'arch-layered-app', exportName: 'createArchLayeredApp', problem: 'A page handler writes SQL and maps HTML in the same function, so a form change rewrites persistence.', caseId: 'ecs-arch-clean-boundary-hypothetical', skill: 'Layered architecture', category: 'Backend engineering', lessons: ['LES-131', 'LES-046'], phaseFocus: ['Layer contract', 'Presentation rule', 'Persistence rule', 'Core implementation', 'Skip-layer reject', 'Review and report'] },
  { id: 'stu-arch-hexagonal', title: 'Implement a Hexagonal Architecture Example', shortDescription: 'Build a teaching hexagonal app with ports and adapters around checkout.', difficulty: 'Intermediate', hours: 16, folder: 'arch-hexagonal', exportName: 'createArchHexagonal', problem: 'Checkout imports a vendor SDK. A vendor change and an offline test both fail.', caseId: 'ecs-arch-dip-maintainability-hypothetical', skill: 'Hexagonal architecture', category: 'Backend engineering', lessons: ['LES-131', 'LES-046'], phaseFocus: ['Port contract', 'Inbound adapter rule', 'Outbound adapter rule', 'Core implementation', 'Vendor leak reject', 'Review and report'] },
  { id: 'stu-arch-clean', title: 'Build a Clean Architecture Application', shortDescription: 'Build a teaching clean architecture app whose domain stays free of framework types.', difficulty: 'Intermediate', hours: 18, folder: 'arch-clean', exportName: 'createArchClean', problem: 'An order entity imports a database client, so a driver upgrade edits business rules.', caseId: 'ecs-arch-clean-boundary-hypothetical', skill: 'Clean Architecture', category: 'Backend engineering', lessons: ['LES-131', 'LES-046'], phaseFocus: ['Domain contract', 'Use case rule', 'Adapter rule', 'Core implementation', 'Outward dependency reject', 'Review and report'] },
  { id: 'stu-arch-modular-monolith', title: 'Create a Modular Monolith', shortDescription: 'Build a teaching modular monolith with catalog, orders, and billing facades.', difficulty: 'Intermediate', hours: 18, folder: 'arch-modular-monolith', exportName: 'createArchModularMonolith', problem: 'Orders and billing import each other private files. A tax change edits both modules.', caseId: 'ecs-arch-modular-monolith-hypothetical', skill: 'Modular monolith', category: 'Backend engineering', lessons: ['LES-131', 'LES-047'], phaseFocus: ['Module contract', 'Facade rule', 'Ownership rule', 'Core implementation', 'Internal import reject', 'Review and report'] },
  { id: 'stu-arch-plugin', title: 'Implement a Plugin-Based Application', shortDescription: 'Build a teaching host that loads plugins through a versioned contract.', difficulty: 'Intermediate', hours: 18, folder: 'arch-plugin', exportName: 'createArchPlugin', problem: 'A plugin imports host internals and one plugin error stops every other plugin.', caseId: 'ecs-arch-pattern-extension-hypothetical', skill: 'Plugin architecture', category: 'Backend engineering', lessons: ['LES-048', 'LES-131'], phaseFocus: ['Plugin contract', 'Load rule', 'Isolation rule', 'Core implementation', 'Host internal reject', 'Review and report'] },
  { id: 'stu-arch-solid-refactor', title: 'Apply SOLID Principles to an Existing Codebase', shortDescription: 'Refactor a teaching checkout so each SOLID failure has a named fix.', difficulty: 'Beginner', hours: 16, folder: 'arch-solid-refactor', exportName: 'createArchSolidRefactor', problem: 'Checkout constructs a vendor client, switches on payment type, and exposes a fat repository.', caseId: 'ecs-arch-dip-maintainability-hypothetical', skill: 'SOLID refactoring', category: 'Backend engineering', lessons: ['LES-046', 'LES-045'], phaseFocus: ['SOLID contract', 'Responsibility rule', 'Port injection rule', 'Core implementation', 'Fat interface reject', 'Review and report'] },
  { id: 'stu-arch-patterns-app', title: 'Implement Multiple Design Patterns in One Application', shortDescription: 'Combine strategy, adapter, and observer in one teaching checkout flow.', difficulty: 'Intermediate', hours: 16, folder: 'arch-patterns-app', exportName: 'createArchPatternsApp', problem: 'Checkout grows a switch for every provider and notifies mail by reaching into private helpers.', caseId: 'ecs-arch-pattern-extension-hypothetical', skill: 'Design patterns', category: 'Backend engineering', lessons: ['LES-048', 'LES-050'], phaseFocus: ['Pattern contract', 'Strategy rule', 'Observer rule', 'Core implementation', 'Unknown provider reject', 'Review and report'] },
  { id: 'stu-arch-ddd-orders', title: 'Build a Domain-Driven Order Management System', shortDescription: 'Model orders with an aggregate root, value objects, and a domain event.', difficulty: 'Advanced', hours: 20, folder: 'arch-ddd-orders', exportName: 'createArchDddOrders', problem: 'Order lines are edited from outside the order, so a cancelled order can still gain an item.', caseId: 'ecs-arch-ddd-model-hypothetical', skill: 'Order DDD', category: 'Backend engineering', lessons: ['LES-132', 'LES-045'], phaseFocus: ['Aggregate contract', 'Invariant rule', 'Domain event rule', 'Core implementation', 'Illegal line edit reject', 'Review and report'] },
  { id: 'stu-arch-ddd-banking', title: 'Model a Banking Domain Using DDD', shortDescription: 'Model accounts, transfers, and money invariants in one teaching banking context.', difficulty: 'Advanced', hours: 20, folder: 'arch-ddd-banking', exportName: 'createArchDddBanking', problem: 'A transfer updates two tables and can store a negative balance.', caseId: 'ecs-arch-event-sourcing-hypothetical', skill: 'Banking DDD', category: 'Backend engineering', lessons: ['LES-132', 'LES-045'], phaseFocus: ['Account contract', 'Money invariant rule', 'Transfer rule', 'Core implementation', 'Negative balance reject', 'Review and report'] },
  { id: 'stu-arch-context-map', title: 'Create a Bounded Context Mapping Exercise', shortDescription: 'Map catalog, warehouse, and invoice contexts with a published identifier.', difficulty: 'Intermediate', hours: 16, folder: 'arch-context-map', exportName: 'createArchContextMap', problem: 'One Product class serves catalog, warehouse, and invoices, so a warehouse rename breaks invoices.', caseId: 'ecs-arch-bounded-context-hypothetical', skill: 'Context mapping', category: 'Backend engineering', lessons: ['LES-132', 'LES-131'], phaseFocus: ['Context contract', 'Language rule', 'Published id rule', 'Core implementation', 'Shared class reject', 'Review and report'] },
  { id: 'stu-arch-domain-events', title: 'Implement a Domain Event System', shortDescription: 'Publish teaching domain events and let consumers react without blocking checkout.', difficulty: 'Intermediate', hours: 16, folder: 'arch-domain-events', exportName: 'createArchDomainEvents', problem: 'Checkout waits for mail, inventory, and billing in one request. Mail downtime loses the order.', caseId: 'ecs-arch-event-workflow-hypothetical', skill: 'Domain events', category: 'Backend engineering', lessons: ['LES-120', 'LES-132'], phaseFocus: ['Event contract', 'Publish rule', 'Consumer rule', 'Core implementation', 'Duplicate event reject', 'Review and report'] },
  { id: 'stu-arch-cqrs-demo', title: 'Build a CQRS Demonstration', shortDescription: 'Separate teaching write commands from a rebuildable order history projection.', difficulty: 'Advanced', hours: 18, folder: 'arch-cqrs-demo', exportName: 'createArchCqrsDemo', problem: 'The history page joins write tables on every request and still lacks the needed shape.', caseId: 'ecs-arch-cqrs-hypothetical', skill: 'CQRS', category: 'Backend engineering', lessons: ['LES-050', 'LES-120'], phaseFocus: ['Command contract', 'Write model rule', 'Read model rule', 'Core implementation', 'Stale write join reject', 'Review and report'] },
  { id: 'stu-arch-event-sourced', title: 'Create an Event-Sourced Application', shortDescription: 'Store teaching account events and rebuild a balance from the stream.', difficulty: 'Advanced', hours: 18, folder: 'arch-event-sourced', exportName: 'createArchEventSourced', problem: 'The ledger overwrites the current balance, so support cannot explain a disputed debit.', caseId: 'ecs-arch-event-sourcing-hypothetical', skill: 'Event sourcing', category: 'Backend engineering', lessons: ['LES-050', 'LES-120'], phaseFocus: ['Stream contract', 'Append rule', 'Replay rule', 'Core implementation', 'Missing event reject', 'Review and report'] },
  { id: 'stu-arch-dep-analyzer', title: 'Build an Architecture Dependency Analyzer', shortDescription: 'Build a teaching analyzer that reports cycles and forbidden module edges.', difficulty: 'Intermediate', hours: 16, folder: 'arch-dep-analyzer', exportName: 'createArchDepAnalyzer', problem: 'Orders imports billing and billing imports orders. Neither module can be tested alone.', caseId: 'ecs-arch-cycle-hypothetical', skill: 'Dependency analysis', category: 'Backend engineering', lessons: ['LES-046', 'LES-131'], phaseFocus: ['Graph contract', 'Edge rule', 'Cycle rule', 'Core implementation', 'Unknown module reject', 'Review and report'] },
  { id: 'stu-arch-docs-package', title: 'Create an Architecture Documentation Package', shortDescription: 'Write a teaching documentation pack with a C4-style view and an ADR.', difficulty: 'Beginner', hours: 14, folder: 'arch-docs-package', exportName: 'createArchDocsPackage', problem: 'A diagram exists with no decision, no rejected alternative, and no quality goal.', caseId: 'ecs-arch-modular-monolith-hypothetical', skill: 'Architecture documentation', category: 'Backend engineering', lessons: ['LES-158', 'LES-099'], phaseFocus: ['Document contract', 'Context view rule', 'ADR rule', 'Core implementation', 'Thin ADR reject', 'Review and report'] },
  { id: 'stu-arch-strangler', title: 'Refactor a Legacy Application Using the Strangler Pattern', shortDescription: 'Move one teaching invoice path behind a router while the legacy path stays live.', difficulty: 'Advanced', hours: 20, folder: 'arch-strangler', exportName: 'createArchStrangler', problem: 'A planned rewrite would drop an undocumented tax rule that finance still uses.', caseId: 'ecs-arch-strangler-hypothetical', skill: 'Strangler migration', category: 'Backend engineering', lessons: ['LES-132', 'LES-047'], phaseFocus: ['Legacy contract', 'Characterization rule', 'Router rule', 'Core implementation', 'Dual write reject', 'Review and report'] },
  { id: 'stu-arch-fitness-fn', title: 'Build an Architecture Fitness Function', shortDescription: 'Fail a teaching build when a module imports another module internals.', difficulty: 'Intermediate', hours: 16, folder: 'arch-fitness-fn', exportName: 'createArchFitnessFn', problem: 'A documented facade is bypassed by a private import and reviews miss the shortcut.', caseId: 'ecs-arch-fitness-hypothetical', skill: 'Fitness functions', category: 'Backend engineering', lessons: ['LES-131', 'LES-047'], phaseFocus: ['Fitness contract', 'Facade rule', 'Exception rule', 'Core implementation', 'Private import reject', 'Review and report'] },
  { id: 'stu-arch-multitenant', title: 'Design a Multi-Tenant Application Architecture', shortDescription: 'Keep teaching tenant data behind an explicit tenant boundary.', difficulty: 'Advanced', hours: 20, folder: 'arch-multitenant', exportName: 'createArchMultitenant', problem: 'A query omits the tenant id and returns another customer record.', caseId: 'ecs-arch-testability-hypothetical', skill: 'Multi-tenant architecture', category: 'Backend engineering', lessons: ['LES-131', 'LES-046'], phaseFocus: ['Tenant contract', 'Isolation rule', 'Query rule', 'Core implementation', 'Cross-tenant reject', 'Review and report'] },
  { id: 'stu-arch-review', title: 'Complete an End-to-End Software Architecture Review', shortDescription: 'Review a teaching architecture proposal, record risks, and write the recommended ADR.', difficulty: 'Expert', hours: 28, folder: 'arch-review', exportName: 'createArchReview', problem: 'A proposal splits a small app into many services and never names constraints, trade-offs, or a rejected alternative.', caseId: 'ecs-arch-microservices-cost-hypothetical', skill: 'Architecture review', category: 'System design implementation', lessons: ['LES-131', 'LES-158', 'LES-132'], phaseFocus: ['Review contract', 'Risk rule', 'Trade-off rule', 'Core implementation', 'Fashion split reject', 'Review and report'] },
];

export const STUDIO_SOFTWARE_ARCHITECTURE_PROJECTS: StudioProject[] = SPECS.map(buildProject);
