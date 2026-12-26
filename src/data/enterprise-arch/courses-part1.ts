import type { EaCourse, EaLesson } from './types';

function mkL(
  id: string,
  title: string,
  minutes: number,
  summary: string,
  whyItMatters: string,
  explanation: string[],
  misconception: string,
  tradeoff: string,
  exPrompt: string,
  exSol: string,
  refTitle: string,
  refUrl: string,
): EaLesson {
  return {
    id,
    title,
    minutes,
    summary,
    whyItMatters,
    objectives: [`Explain ${title} clearly with tradeoffs.`, 'Connect organizational context to technical choices.'],
    explanation,
    misconception,
    tradeoff,
    exercise: { prompt: exPrompt, solution: exSol },
    quiz: {
      question: `Which statement best describes ${title}?`,
      options: [explanation[0], 'Pick trendy patterns blindly', 'Ignore operational costs', 'Skip stakeholder alignment'],
      correctIndex: 0,
      explanation: explanation[0],
    },
    interviewPrompt: `How do you apply ${title} and what failure mode do you watch for?`,
    references: [{ title: refTitle, url: refUrl }],
  };
}

function mkC(
  n: number,
  levelGroup: string,
  title: string,
  level: EaCourse['level'],
  hours: number,
  summary: string,
  prereqs: string[],
  core: string[],
  standards: string[],
  dedup: string,
  lessons: EaLesson[],
): EaCourse {
  return {
    id: `EA-${String(n).padStart(2, '0')}`,
    number: n,
    levelGroup,
    title,
    level,
    estimatedHours: hours,
    summary,
    prerequisites: prereqs,
    pairedCoreLessons: core,
    standardsReferenced: standards,
    dedupNote: dedup,
    lessons,
  };
}

export const EA_COURSES_PART1: EaCourse[] = [
  mkC(1, 'Level 1: Foundations', 'Enterprise Software Architecture Foundations', 'Intermediate', 5, 'Architecture vs design vs implementation, application/domain/platform/portfolio levels, quality attributes, principles, and evolving systems.', ['CRS-36'], ['LES-131', 'LES-158'], ['ISO/IEC 25010'], 'Connects code-level patterns from Step 06 up to enterprise portfolios.', [
    mkL('ea-01-01', 'Architecture Levels and Evolving Tradeoffs', 40, 'Separate application, domain, platform, and enterprise portfolio decisions cleanly.', 'Confusing local design tweaks with irreversible enterprise boundaries stalls growth.', ['Architecture captures hard-to-reverse decisions shaping quality attributes, coupling, and team velocity.', 'Good architecture evolves iteratively alongside changing business constraints and scale.'], 'Believing architects only draw static boxes in slide decks.', 'Strong standards boost consistency while risking rigidity if over-prescribed.', 'Classify choosing a DB engine vs naming a private helper function.', 'DB engine is an architectural commitment; helper naming is local code design.', 'Fundamentals of Software Architecture', 'https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/'),
  ]),
  mkC(2, 'Level 1: Foundations', 'Architecture Thinking and Systems Reasoning', 'Intermediate', 5, 'Systems thinking, feedback loops, emergent behavior, socio-technical systems, reversible vs irreversible doors, second-order effects, and uncertainty.', ['EA-01'], ['LES-158'], ['Systems Thinking'], 'Develops trade-off reasoning over memorizing buzzwords.', [
    mkL('ea-02-01', 'Reversible Doors and Second-Order Effects', 40, 'Invest deep analysis in irreversible decisions; decide reversible ones quickly with experiments.', 'Treating every choice like a permanent decree paralyzes delivery.', ['Two-way doors (reversible) reward fast pilots; one-way doors (public APIs, core data ownership) warrant rigorous RFCs.', 'Local team optimizations frequently create global latency, cost, or coupling bottlenecks.'], 'Searching for one universally "best" architecture without context.', 'More upfront analysis trims huge risks while delaying learning on uncertain unknowns.', 'Classify a button color vs removing a public v1 API field.', 'Button color is two-way reversible; breaking a public API is high-cost one-way.', 'Software Architecture: The Hard Parts', 'https://www.oreilly.com/library/view/software-architecture-the/9781492086888/'),
  ]),
  mkC(3, 'Level 1: Foundations', 'Enterprise Architecture Frameworks and Practice', 'Intermediate', 5, 'Business, application, data, and technology layers; TOGAF, Zachman Framework, and FEAF contrasted precisely without conflating frameworks, methods, and languages.', ['EA-01'], ['LES-158'], ['TOGAF', 'Zachman', 'FEAF'], 'Prevents turning frameworks into bureaucratic box-checking.', [
    mkL('ea-03-01', 'TOGAF vs Zachman vs FEAF', 40, 'Separate iterative architecture methods (TOGAF ADM) from classification ontologies (Zachman).', 'Heavy governance rituals stall fast product organizations if copied blindly.', ['TOGAF defines a repeatable method (ADM) for planning and governing enterprise change.', 'Zachman is a 6x6 taxonomy matrix ensuring stakeholder perspectives stay covered, NOT a step-by-step process.', 'ArchiMate and UML are modeling languages; frameworks organize scope and governance.'], 'Presenting TOGAF and Zachman as interchangeable drawing tools.', 'Structured frameworks aid regulated multi-division portfolios while adding overhead for small startups.', 'When should a 12-person startup avoid full TOGAF?', 'Lightweight ADRs, C4 diagrams, and clear ownership deliver faster value without ceremony.', 'The Open Group TOGAF', 'https://www.opengroup.org/togaf'),
  ]),
  mkC(4, 'Level 1: Foundations', 'Business Architecture and Capability Mapping', 'Intermediate', 5, 'Value streams, business capabilities, functions, processes, operating models, spotting duplicate systems, and linking strategy to roadmaps.', ['EA-03'], ['LES-159'], ['Business Capability Maps'], 'Translates company strategy into concrete technology investments.', [
    mkL('ea-04-01', 'Mapping E-Commerce Capabilities to Owning Systems', 40, 'Anchor stable business capabilities (Payments, Inventory, Fulfillment) independent of org charts.', 'Org charts shift yearly; core business capabilities stay remarkably stable.', ['Capability maps expose three separate teams rebuilding notification or billing systems simultaneously.', 'Value streams highlight cross-team wait times dwarfing actual engineering build time.'], 'Drawing capability maps mirroring current temporary department names.', 'Capability clarity reveals smart consolidations while requiring executive sponsorship.', 'Name 5 core capabilities of an e-commerce platform.', 'Catalog, Inventory, Checkout/Payments, Fulfillment/Logistics, and Customer Support.', 'BIZBOK Guide Overview', 'https://www.businessarchitectureguild.org/'),
  ]),
  mkC(5, 'Level 2: DDD', 'Advanced Domain-Driven Design', 'Advanced', 7, 'Core/supporting/generic subdomains, bounded contexts, ubiquitous language, small aggregates, invariants, domain events, specifications, and context map patterns.', ['CRS-36', 'EA-02'], ['LES-131'], ['Strategic & Tactical DDD'], 'Deepens LES-131 intro into hard transactional and invariant design.', [
    mkL('ea-05-01', 'Designing Small Aggregates and Protecting Invariants', 45, 'Scope strong transactional consistency strictly around true business invariants.', 'Oversized aggregates (e.g., Customer holding all 10,000 Orders) destroy DB concurrency.', ['Core domains deserve custom craft; supporting domains stay simple; generic domains (auth, email) should be bought.', 'Reference external aggregates by ID only and reconcile cross-aggregate side effects via domain events.'], 'Modeling one giant shared enterprise `User` object across Billing, Shipping, and Support.', 'Smaller aggregates maximize throughput while accepting eventual consistency across boundaries.', 'Why separate Billing Account from Auth User?', 'Different change rates, invariants, security scopes, and ubiquitous language.', 'Domain-Driven Design Reference', 'https://www.domainlanguage.com/ddd/reference/'),
  ]),
  mkC(6, 'Level 2: DDD', 'Domain Modeling and Collaborative Discovery', 'Intermediate', 5, 'Big-picture, process, and design-level Event Storming, Domain Storytelling, Example Mapping, commands/events/policies/hotspots, stakeholder alignment.', ['EA-05'], ['LES-131'], ['Event Storming'], 'Models business behavior before choosing databases or brokers.', [
    mkL('ea-06-01', 'Event Storming From Business Chaos to Bounded Contexts', 40, 'Map orange Domain Events chronologically, spot red Hotspots, and group natural context seams.', 'Jumping straight to SQL schemas locks in misunderstandings before domain experts agree.', ['Timeline events surface edge cases ("What if payment expires after shipping starts?") immediately.', 'Disagreements over the same noun usually reveal two separate bounded contexts.'], 'Letting database table joins dictate domain boundaries.', 'Collaborative workshops align business + devs rapidly while needing skilled facilitation.', 'Order these artifacts: Event, Command, Policy.', 'Command triggers -> Domain Event happens -> Policy reacts with next Command.', 'Event Storming Guide', 'https://www.eventstorming.com/'),
  ]),
  mkC(7, 'Level 2: DDD', 'Enterprise Domain Architecture and Context Mapping', 'Advanced', 5, 'Context maps across banking, insurance, e-commerce, logistics, and subscriptions; ACL, OHS, Published Language, Shared Kernel, Conformist.', ['EA-05', 'EA-06'], ['LES-131'], ['Context Mapping'], 'Governs cross-domain evolution and ownership cleanly.', [
    mkL('ea-07-01', 'Choosing ACL vs OHS vs Shared Kernel', 40, 'Match integration pattern strictly to upstream/downstream power dynamics and coupling tolerance.', 'Using Shared Kernel casually couples two teams into lockstep deployments.', ['Anti-Corruption Layers (ACL) translate messy legacy terms so core domain models stay clean.', 'Open Host Service + Published Language expose stable schemas serving dozens of downstream consumers.'], 'Copying a vendor CRM JSON model straight into every internal microservice.', 'ACL protects core purity at moderate translation-layer maintenance cost.', 'Which pattern protects a modern checkout from a legacy ERP?', 'An Anti-Corruption Layer translating ERP codes into clean domain types.', 'Learning DDD (Khononov)', 'https://www.oreilly.com/library/view/learning-domain-driven-design/9781098100124/'),
  ]),
  mkC(8, 'Level 3: Styles & Services', 'Modular Monolith Architecture at Enterprise Scale', 'Advanced', 6, 'Strict module facades, schema boundaries inside one DB, build-time boundary enforcement, transaction simplicity, scaling limits, and clean extraction seams.', ['EA-05', 'CRS-36'], ['LES-131'], ['Modular Monolith'], 'Treats modular monolith as a first-class enterprise architecture, not a fallback.', [
    mkL('ea-08-01', 'Strict Boundaries Without Distributed Tax', 45, 'Combine single-deploy velocity with logical schema isolation and CI dependency checks.', 'Splitting too early creates a slow fragile distributed monolith.', ['Modules communicate strictly via exported facade interfaces or internal in-process domain events.', 'Assign distinct database schemas per module so cross-module direct SQL joins stay forbidden.'], 'Assuming a modular monolith cannot scale to high traffic.', 'Fast local refactors and ACID joins vs coordinated deploy window across modules.', 'How do you enforce module boundaries automatically?', 'Add CI architecture fitness tests blocking imports into another module internal folder.', 'Modular Monolith Primer', 'https://www.kamilgrzybek.com/'),
  ]),
  mkC(9, 'Level 3: Styles & Services', 'Microservices Architecture and Service Boundaries', 'Advanced', 6, 'DB-per-service, contracts, discovery, gateways, mesh concepts, distributed transactions, failure isolation, operational readiness, avoiding distributed monoliths.', ['EA-08', 'CRS-21'], ['LES-089', 'LES-131'], ['Microservices'], 'Links directly to Step 10 distributed systems without duplicating CAP/Raft.', [
    mkL('ea-09-01', 'Avoiding Distributed Monoliths and Knowing When Not to Split', 45, 'Verify deploy independence, DB ownership, and ops maturity before extracting services.', 'Microservices never automatically raise scalability or developer velocity.', ['Shared DB tables plus synchronized deploys combine monolith rigidity with network failure complexity.', 'Extract services along stable bounded contexts needing distinct scaling, security, or team cadence.'], 'Splitting every CRUD entity into its own microservice on day one.', 'Independent deploy and fault blast containment vs high tracing, contract, and network cost.', 'Name 3 unmistakable signs of a distributed monolith.', 'Shared database, lockstep release trains, and deep synchronous HTTP call chains.', 'Sam Newman Microservices', 'https://samnewman.io/'),
  ]),
  mkC(10, 'Level 3: Styles & Services', 'Service-Oriented Architecture and Integration Styles', 'Intermediate', 4, 'SOA principles, ESB history, canonical models, orchestration vs choreography, API-led connectivity, SOA vs microservices honestly contrasted.', ['EA-09'], ['LES-131'], ['EIP / SOA'], 'Puts ESB and historical integration in accurate modern context.', [
    mkL('ea-10-01', 'Smart Endpoints vs Centralized ESBs', 35, 'Avoid packing business rules into heavy central integration buses.', 'Central ESBs routinely became organizational deployment bottlenecks.', ['Classic SOA favored heavyweight centralized governance, WS-* protocols, and ESB routing.', 'Modern integration keeps pipes lightweight (Kafka/HTTP/gRPC) and logic inside owning domain services.'], 'Claiming SOA and microservices have zero shared heritage.', 'Central canonical models cut point-to-point count while increasing cross-team change friction.', 'Compare orchestration vs choreography.', 'Orchestration uses a central coordinator tracking steps; choreography lets services react to events independently.', 'Enterprise Integration Patterns', 'https://www.enterpriseintegrationpatterns.com/'),
  ]),
  mkC(11, 'Level 3: Styles & Services', 'Advanced Application Architecture Styles', 'Advanced', 5, 'Layered, Hexagonal/Ports & Adapters, Clean, Onion, Vertical Slice, package-by-feature vs layer, composition roots, and enforcing dependency rules.', ['CRS-36'], ['LES-131'], ['Clean / Hex / Vertical Slice'], 'Deepens LES-131 with comparative axis analysis.', [
    mkL('ea-11-01', 'Hexagonal vs Vertical Slice Trade-Offs', 40, 'Organize code around the dominant axis of change inside each bounded context.', 'Over-abstracting trivial CRUD handlers through 6 indirection layers hurts readability.', ['Hexagonal keeps business logic pure and testable behind ports/adapters.', 'Vertical Slice groups endpoint, handler, SQL, and tests per feature minimizing cross-folder hop edits.'], 'Forcing identical 5-layer Clean Architecture boilerplate onto simple reporting endpoints.', 'Pure isolation vs boilerplate indirection cost.', 'When pick Vertical Slice over Hexagonal?', 'When features vary sharply independently and share limited complex domain rules.', 'Alistair Cockburn Hexagonal', 'https://alistair.cockburn.us/hexagonal-architecture/'),
  ]),
  mkC(12, 'Level 3: Styles & Services', 'Component-Based and Plugin Architectures', 'Advanced', 5, 'Microkernel core, extension points, plugin lifecycle, version compat, dynamic loading, isolation/sandboxing, extensible SaaS platforms.', ['EA-11'], ['LES-131'], ['Microkernel / Plugins'], 'Concrete extensible CMS, payment PSP, and developer tool blueprints.', [
    mkL('ea-12-01', 'Safe Extension Points and Plugin Isolation', 40, 'Keep core engine tiny and stable while pushing volatile integrations into versioned plugins.', 'Running untrusted third-party plugins in-process risks crashing or breaching the host.', ['Define strict versioned capability contracts plus backward-compatibility deprecation rules.', 'Sandbox untrusted extensions (separate process, Wasm, or scoped container) with resource quotas.'], 'Exposing internal mutable core objects straight to plugin authors.', 'Rich ecosystem extensibility vs API compatibility and security sandboxing complexity.', 'How do you isolate a faulty payment connector plugin?', 'Run behind an interface timeout + circuit breaker (or out-of-process worker) with scoped secrets.', 'Richards & Ford Microkernel', 'https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/'),
  ]),
  mkC(13, 'Level 4: Events & Data', 'Event-Driven Enterprise Architecture', 'Advanced', 5, 'Domain vs integration events, notification vs ECST, contracts, schemas, outbox/inbox, idempotency, replay, governance, avoiding event spaghetti.', ['CRS-31', 'EA-07'], ['LES-120', 'LES-121'], ['CloudEvents'], 'Extends Step 11 Kafka/messaging into enterprise governance.', [
    mkL('ea-13-01', 'Event Governance and Avoiding Event Spaghetti', 40, 'Distinguish private internal domain events from stable published integration events.', 'Emitting undocumented internal DB mutations creates fragile invisible coupling.', ['Event notification sends small IDs forcing callback reads; ECST carries needed snapshot fields.', 'Catalog producers, schemas, owners, and compatibility rules centrally inside a schema registry.'], 'Calling every Kafka message an event-sourced architecture.', 'Loose async coupling vs harder end-to-end flow debugging and eventual consistency.', 'How do you avoid event spaghetti across 30 teams?', 'Use explicit orchestration for complex business workflows and keep integration events versioned and cataloged.', 'Fowler EDA Meanings', 'https://martinfowler.com/articles/201701-event-driven.html'),
  ]),
  mkC(14, 'Level 4: Events & Data', 'CQRS and Event Sourcing at Enterprise Scale', 'Expert', 6, 'Separate write/read models, event stores, snapshots, projection rebuilds, schema evolution, temporal audit trails, compensating corrections, CQRS without ES.', ['EA-13', 'CRS-31'], ['LES-120'], ['CQRS / Event Sourcing'], 'Clearly warns when plain relational modeling beats event sourcing.', [
    mkL('ea-14-01', 'When CQRS Works Alone and When Event Sourcing Pays Off', 45, 'Adopt CQRS independently of event sourcing when read and write shapes diverge heavily.', 'Event sourcing adds schema-upcasting, snapshot, and eventual-consistency burden forever.', ['Event sourcing shines for regulated financial ledgers, legal audits, and temporal "as-of" queries.', 'Fix historical event mistakes strictly with new compensating events, never mutating past history.'], 'Applying event sourcing to ordinary blog/admin CRUD apps.', 'Full immutable audit + flexible read projections vs steep migration and debug complexity.', 'Can you use CQRS without Event Sourcing?', 'Yes! Write to normalized Postgres tables and project read views to Redis or OpenSearch.', 'Greg Young CQRS Guide', 'https://martinfowler.com/bliki/CQRS.html'),
  ]),
  mkC(15, 'Level 4: Events & Data', 'Enterprise API and Integration Architecture', 'Advanced', 5, 'API product thinking, governance, lifecycle, versioning, REST/GraphQL/gRPC/AsyncAPI, gateways, portals, federation, deprecation.', ['CRS-20', 'EA-07'], ['LES-084', 'LES-085'], ['OpenAPI', 'AsyncAPI'], 'Elevates Step 8 API design to company-wide API portfolios.', [
    mkL('ea-15-01', 'API Product Governance and Safe Deprecation', 40, 'Prefer additive backward-compatible evolution over disruptive breaking major versions.', 'Surprise breaking API changes shatter partner trust immediately.', ['Combine centralized design linters, consumer-driven contract checks, and live usage telemetry before retiring old routes.', 'Separate internal domain APIs from stable coarse-grained external partner gateways.'], 'Forcing 40 teams to wait weeks for a manual API review committee.', 'Self-service linting + clear SLAs preserve consistency without slowing teams down.', 'How do you retire an old v1 endpoint safely?', 'Measure active callers, notify consumers with sunset date headers, provide migration guides, monitor down to 0 calls.', 'OpenAPI Initiative', 'https://www.openapis.org/'),
  ]),
  mkC(16, 'Level 4: Events & Data', 'Data Architecture and Data Ownership in Enterprises', 'Advanced', 5, 'Operational vs analytical data, data contracts, MDM, domain-owned data, Data Mesh vs Data Fabric vs centralized platforms.', ['CRS-32', 'EA-07'], ['LES-122', 'LES-123'], ['Data Contracts', 'Data Mesh'], 'Eliminates cross-team direct database table coupling.', [
    mkL('ea-16-01', 'Preventing Direct Cross-Team Database Reads', 40, 'Expose operational data strictly through versioned APIs or published analytical contracts.', 'Reading another team internal table blocks them from ever refactoring their schema.', ['Centralized warehouses suit lean teams; domain-oriented data products help huge multi-domain enterprises.', 'Data contracts define freshness, schema, nullability, and owning Slack/team SLA explicitly.'], 'Assuming Data Mesh eliminates the need for central platform standards.', 'Domain ownership boosts domain accuracy while demanding self-service platform tooling.', 'How should Analytics read Checkout data safely?', 'Consume versioned CDC/data-product tables with quality contracts, never raw OLTP checkout tables.', 'Martin Fowler Data Mesh', 'https://martinfowler.com/articles/data-mesh-principles.html'),
  ]),
  mkC(17, 'Level 5: Platforms & Global', 'Multi-Tenant SaaS Architecture', 'Advanced', 6, 'Silo vs Pool vs Bridge tenancy, RLS, encryption, tenant-aware caches/queues/rate-limits, noisy neighbors, migrations, regional residency, billing.', ['CRS-14', 'EA-09'], ['LES-063', 'LES-116'], ['Silo / Pool / Bridge'], 'Complete enterprise SaaS isolation blueprint.', [
    mkL('ea-17-01', 'Silo vs Pool vs Bridge Isolation Trade-Offs', 45, 'Balance regulatory isolation, idle infra cost, and noisy-neighbor blast radius.', 'Unprefixed caches and queues leak cross-tenant data faster than SQL misses.', ['Pool shares compute/DB cheaply via mandatory RLS + tenant_id; Silo dedicates DBs to regulated whales.', 'Bridge mixes both: pool SMB tiers while isolating regulated enterprise tenants automatically.'], 'Picking Silo for 10,000 tiny $10/month free-tier customers.', 'Silo cuts blast radius & noisy neighbors at steep migration and idle-cost overhead.', 'How do you stop one whale tenant saturating a pooled queue?', 'Use per-tenant rate limits, separate priority queues, or weighted fair scheduling.', 'AWS SaaS Lens (Conceptual)', 'https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/'),
  ]),
  mkC(18, 'Level 5: Platforms & Global', 'Platform Architecture and Internal Developer Platforms', 'Advanced', 5, 'IDPs, golden paths, self-service templates, catalogs, cognitive load, Team Topologies, platform-as-a-product, adoption KPIs.', ['CRS-27', 'EA-02'], ['LES-109'], ['Team Topologies', 'IDP'], 'Connects Step 13 platform engineering to organizational design.', [
    mkL('ea-18-01', 'Platform-as-a-Product and Golden Paths', 40, 'Make the secure, reliable path the easiest path without locking teams out of escape hatches.', 'Mandatory rigid platforms built without developer research breed shadow IT.', ['Platform teams serve stream-aligned teams by reducing deployment, observability, and security cognitive load.', 'Measure platform success via adoption rate, lead time to prod, and developer satisfaction surveys.'], 'Forcing every squad through ticket queues instead of self-service APIs.', 'Strong paved roads raise baseline security while allowing justified exceptions.', 'Define cognitive load in platform engineering.', 'Total mental effort required for a stream-aligned team to build, ship, and operate its service.', 'Team Topologies', 'https://teamtopologies.com/'),
  ]),
];
