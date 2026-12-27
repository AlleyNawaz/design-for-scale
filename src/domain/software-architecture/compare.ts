export type ArchitectureStyle =
  | 'layered'
  | 'hexagonal'
  | 'clean'
  | 'modular-monolith'
  | 'microservices'
  | 'event-driven';

export interface StyleComparison {
  id: ArchitectureStyle;
  name: string;
  maintainability: string;
  complexity: string;
  deployment: string;
  testing: string;
  operations: string;
  useWhen: string;
  avoidWhen: string;
}

export const ARCHITECTURE_STYLES: StyleComparison[] = [
  { id: 'layered', name: 'Layered architecture', maintainability: 'Clear UI, domain, and data layers when the rules stay modest.', complexity: 'Low at the start. Layer leaks appear as the product grows.', deployment: 'Usually one deployable.', testing: 'Domain tests stay easy if the domain does not import the UI.', operations: 'One process to run and observe.', useWhen: 'A small or medium application with a simple request path.', avoidWhen: 'The domain is pulled into controllers and SQL.' },
  { id: 'hexagonal', name: 'Hexagonal architecture', maintainability: 'Ports keep the application independent of vendors.', complexity: 'More interfaces than a layered CRUD app.', deployment: 'Usually one deployable with adapters.', testing: 'Ports can be replaced with fakes.', operations: 'Adapters own I/O. The core stays small.', useWhen: 'Business rules must survive a change of database or vendor.', avoidWhen: 'A script or a one-table tool has no second adapter.' },
  { id: 'clean', name: 'Clean Architecture', maintainability: 'Dependency arrows point inward toward policy.', complexity: 'Layer names and boundaries need discipline.', deployment: 'Usually one deployable.', testing: 'Use cases can run without the web framework.', operations: 'Infrastructure stays at the edge.', useWhen: 'The team needs an explicit inward dependency rule.', avoidWhen: 'The extra layers add files and no new rule.' },
  { id: 'modular-monolith', name: 'Modular monolith', maintainability: 'Modules own their data and public API.', complexity: 'Boundaries must be enforced in one codebase.', deployment: 'One deployable. Modules ship together.', testing: 'Module tests can stay local if facades are respected.', operations: 'One process. Local transactions remain available.', useWhen: 'The team needs boundaries before it needs independent deploys.', avoidWhen: 'A module already needs a separate scale or release cadence and the team can operate that split.' },
  { id: 'microservices', name: 'Microservices', maintainability: 'A service can change behind a contract.', complexity: 'Network, versioning, and data ownership raise cost.', deployment: 'Many deployables.', testing: 'Contract tests and failure tests become necessary.', operations: 'Each service needs logs, deploys, and ownership.', useWhen: 'Independent scale, ownership, or release is a real constraint.', avoidWhen: 'The split is chosen because it is popular. A modular monolith is often enough.' },
  { id: 'event-driven', name: 'Event-driven architecture', maintainability: 'Producers do not need to know every consumer.', complexity: 'Ordering, duplicates, and schema change add work.', deployment: 'A broker or log is an extra runtime.', testing: 'Consumers need idempotency tests.', operations: 'Lag, retries, and poison messages need owners.', useWhen: 'Several workflows react to the same business fact.', avoidWhen: 'A local function call already keeps the rule consistent.' },
];

export function compareArchitectureStyles(ids: ArchitectureStyle[]): StyleComparison[] {
  return ARCHITECTURE_STYLES.filter((item) => ids.includes(item.id));
}
