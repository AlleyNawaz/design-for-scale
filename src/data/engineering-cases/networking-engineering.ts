import type { EngineeringCaseStudy } from '@/domain/engineering-case';

const ACCESSED = '2026-12-27';

function hypotheticalCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: EngineeringCaseStudy['difficulty'];
  domain: EngineeringCaseStudy['domain'];
  architectureType: string;
  problem: string;
  components: Array<{ name: string; responsibility: string }>;
  decisionTitle: string;
  followUp: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: input.domain,
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical design from any named company architecture.',
      'Trace the packet, name, or route decision that the design must get right.',
      'Name remaining failure modes after the chosen control is applied.',
    ],
    prerequisites: ['LES-067', 'LES-068'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Routing', 'Addressing', 'Failure isolation', 'Observability'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-068', 'LES-069', 'LES-075'],
    relatedPathIds: ['path-networking-engineering', 'path-cloud'],
    glossaryTerms: ['Latency', 'Availability', 'Observability', 'Fault tolerance'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      'Read LES-067 and LES-068.',
      'Study this hypothetical design.',
      'Complete the networking challenge.',
      'Open the networking engineering labs and trace the related path.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Network engineers, application developers, and on-call operators.',
      problem: input.problem,
      whyInteresting: 'Addressing, routing, and operations pull the design toward both simplicity and isolation.',
    },
    requirements: {
      functional: ['Deliver the intended traffic.', 'Reject or drop traffic that has no valid path.', 'Record enough evidence to debug a failure.'],
      nonFunctional: ['Keep failure domains explicit.', 'Label educational assumptions separately from measurements.'],
      performance: ['Educational target: name the delay sources. Do not treat this case as a measured SLA.'],
      availability: ['A missing route, failed health check, or bad DNS answer should fail visibly.'],
      security: ['Do not expose private services just to make debugging easier.'],
      data: ['Address plans and route tables stay consistent with the documented design.'],
      operational: ['Troubleshooting uses controlled checks. This case does not probe external hosts.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A working happy path does not prove that failover, DNS, or return traffic will work.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and timings in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['A client or service starts a request.', 'Name resolution or a local route selects the next hop.', 'A policy or health check admits or rejects the path.', 'The destination answers or the failure is recorded.'],
      communication: ['Packet forwarding on the documented path.', 'Control messages such as DNS or health checks.'],
      storage: ['Route tables, DNS records, and health state for the teaching design.'],
      externalDependencies: ['A real system would use provider networks and resolvers. This case does not connect them.'],
      failureBoundaries: ['A missing route drops the packet.', 'A failed health check removes a destination from the pool.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical networking flow for teaching.',
        explanation: 'The request is named, routed, filtered, and answered. Each step is an explicit network decision.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:path-choice`,
        title: input.decisionTitle,
        context: 'Teams want a short path and also need isolation, observability, and a tested failure mode.',
        problem: 'A flat or undocumented path is easy to draw and hard to debug when one hop fails.',
        constraints: ['Keep private traffic private.', 'Record the chosen route or name answer.'],
        alternatives: [
          { name: 'Use one flat network', summary: 'Simple to start and weak when a failure or tenant boundary appears.' },
          { name: 'Document prefixes, routes, and health checks', summary: 'More work and a path that can be tested.' },
        ],
        chosenApproach: 'Document the path, the route or DNS choice, and the failure response.',
        reasoning: 'Operators cannot repair a path they cannot name.',
        tradeoffs: ['More records to maintain.', 'Faster diagnosis when a hop fails.'],
        risks: ['A secondary path such as a backup resolver can still be forgotten.'],
        consequences: ['Reviewers test the failure path, not only the happy path.'],
        reconsiderWhen: ['The system is a single local process with no network boundary.'],
      },
    ],
    scalingChallenges: ['Route and DNS changes must stay consistent.', 'Health checks can flap.', 'Shared caches can serve stale answers until TTL expires.'],
    failureScenarios: [
      { title: 'Missing route', whatHappens: 'A destination prefix has no matching route.', architectureResponse: 'The router drops the packet and the operator inspects the table.', remainingVulnerability: 'A default route can hide a more specific mistake.' },
      { title: 'Stale DNS', whatHappens: 'A client keeps a cached address after the service moves.', architectureResponse: 'TTL and health-aware steering limit how long the stale answer survives.', remainingVulnerability: 'Clients with a long remaining TTL still use the old answer.' },
    ],
    lessons: {
      important: ['Name the path.', 'Test the failure case.', 'Separate cache behavior from authoritative data.'],
      misconceptions: ['A successful ping does not prove the application port works.', 'A load balancer does not repair a missing route.'],
      tradeoffs: ['Shorter TTLs speed failover and increase query load.'],
      recommendations: ['Keep an address plan.', 'Label simulations.', 'Keep this case hypothetical.'],
      relatedConcepts: ['Routing', 'DNS', 'Health checks'],
      furtherQuestions: ['Which hop has no documented owner?', 'What happens when the primary path fails?'],
    },
    challenges: [
      {
        id: `${input.id}:path-review`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose how this hypothetical system should expose and recover its network path.',
        requirements: ['Name the route or DNS choice.', 'Name a failure test.', 'State remaining risk.'],
        alternatives: ['Leave the path undocumented.', 'Document prefixes, health checks, and failover.'],
        evaluationCriteria: ['The answer names a testable path.', 'The answer includes a failure case.'],
        referenceDiscussion: 'Document the path and test the failure. This is a hypothetical teaching design.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What should a reviewer inspect first when the happy path works and failover does not?', options: ['Only the application CSS', 'The route, DNS, or health-check state for the failed path'], correctIndex: 1, explanation: 'Failover depends on the network and naming path, not on page styling.' },
      { id: `${input.id}:q2`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential provider design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named company infrastructure.' },
    ],
    sources: [],
  };
}

function documentedNetworkingCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  domain: EngineeringCaseStudy['domain'];
  organization: string;
  architectureType: string;
  problem: string;
  sourceId: string;
  sourceTitle: string;
  sourcePublisher: string;
  sourceUrl: string;
  publicationDate: string;
  facts: string[];
  followUp: string;
  relatedLessonIds: string[];
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: input.domain,
    difficulty: 'advanced',
    learningObjectives: [
      'Separate published incident facts from later engineering interpretation.',
      'Explain the naming or routing dependency that made the service unreachable.',
      'Describe monitoring and recovery lessons without inventing unpublished architecture.',
    ],
    prerequisites: ['LES-068', 'LES-069'],
    estimatedReadingMinutes: 20,
    technicalConcepts: ['BGP', 'DNS', 'Reachability', 'Incident response', 'Blast radius'],
    architectureComponents: ['Public service edge', 'Naming or routing control', 'Dependent applications', 'Incident communication'],
    relatedLessonIds: input.relatedLessonIds,
    relatedPathIds: ['path-networking-engineering', 'path-reliability'],
    glossaryTerms: ['Availability', 'Observability', 'Latency', 'Fault tolerance'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'documented_incident',
    organization: input.organization,
    architectureType: input.architectureType,
    studySequence: [
      'Read the related published networking lessons.',
      'Study the public incident write-up.',
      'Complete the recovery challenge.',
      'Compare the incident with a hypothetical failover case.',
    ],
    problemBackground: {
      system: `${input.organization} public services, as described in the cited public write-up.`,
      purpose: 'Keep public applications reachable.',
      users: 'Users of the affected public services and operators who depended on those services.',
      problem: input.problem,
      whyInteresting: 'The application can be healthy while naming or routing makes it unreachable.',
    },
    requirements: {
      functional: ['Keep the public service reachable.', 'Restore naming or routing after the failure.'],
      nonFunctional: ['Limit blast radius.', 'Keep recovery communication usable.'],
      performance: ['The public write-up describes user impact. This case does not invent extra latency numbers.'],
      availability: ['The cited write-up is the source for outage timing and restoration statements.'],
      security: ['The public write-up used here describes availability and configuration failure, not a confidentiality breach.'],
      data: ['The public write-up does not publish a customer data-loss total for this teaching case.'],
      operational: ['Recovery required restoring the failed naming or routing path and communicating status.'],
    },
    claims: [
      { statement: input.facts[0], kind: 'verified_public_fact', sourceIds: [input.sourceId] },
      { statement: input.facts[1], kind: 'verified_public_fact', sourceIds: [input.sourceId] },
      { statement: 'A healthy application process does not help users if DNS or routing cannot deliver traffic to it.', kind: 'engineering_interpretation', sourceIds: [input.sourceId] },
      { statement: 'This case does not reconstruct unpublished internal network diagrams.', kind: 'educational_assumption', sourceIds: [input.sourceId] },
    ],
    architecture: {
      components: [
        { name: 'Public clients', responsibility: 'Resolve the service name and connect to the published edge.' },
        { name: 'Naming or routing control', responsibility: 'Advertise how clients and networks reach the service.' },
        { name: 'Application edge', responsibility: 'Serve requests when the path is available.' },
        { name: 'Incident response', responsibility: 'Restore the path and publish status.' },
      ],
      dataFlow: ['Clients resolve a name.', 'Networks forward packets to the advertised edge.', 'A naming or routing failure stops new successful connections.', 'Operators restore the control path and service returns.'],
      communication: ['DNS lookups.', 'BGP or edge request forwarding, as described by the public write-up.'],
      storage: ['Public status and engineering write-ups used as sources.'],
      externalDependencies: ['Client resolvers and internet routing outside the operator.'],
      failureBoundaries: ['If the control path fails, the data path can become unreachable.', 'Recovery tools themselves may depend on the same path.'],
    },
    diagrams: [
      {
        id: `${input.id}-reachability`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Teaching diagram of public reachability dependencies.',
        explanation: 'Clients need a working name and a working route before the application edge can answer.',
        items: [
          { label: 'Client', detail: 'Needs DNS and a route', tone: 'default' },
          { label: 'Control path', detail: 'DNS or BGP advertisement', tone: 'warn' },
          { label: 'Service edge', detail: 'Answers only if reachable', tone: 'default' },
        ],
      },
    ],
    decisions: [
      {
        id: `${input.id}:control-path`,
        title: 'Protect the naming and routing control path',
        context: 'Large services depend on DNS and routing advertisements as well as application health.',
        problem: 'A control-path failure can remove reachability even when application hosts are running.',
        constraints: ['Use only public incident facts.', 'Do not invent unpublished topology.'],
        alternatives: [
          { name: 'Monitor only application process health', summary: 'Misses DNS and routing failures.' },
          { name: 'Monitor reachability, DNS, and routing together', summary: 'More signals and a clearer outage picture.' },
        ],
        chosenApproach: 'Treat naming and routing as part of service availability.',
        reasoning: 'Users cannot reach a healthy process that the network cannot find.',
        tradeoffs: ['More monitors.', 'Faster distinction between app failure and path failure.'],
        risks: ['Recovery access can fail if it depends on the same control path.'],
        consequences: ['Incident reviews include DNS and routing evidence.'],
        reconsiderWhen: ['The system has no network dependency.'],
      },
    ],
    scalingChallenges: ['Global clients cache DNS differently.', 'Routing changes propagate at different speeds.', 'Status communication can fail if the same path is down.'],
    failureScenarios: [
      { title: 'Control path withdrawal', whatHappens: 'The public write-up describes a naming or routing failure that made services unreachable.', architectureResponse: 'Operators restored the control path and published status.', remainingVulnerability: 'Clients and resolvers can retain stale state until caches or sessions recover.' },
      { title: 'Recovery dependency', whatHappens: 'Operators need a way to reach systems while the public path is broken.', architectureResponse: 'The public write-up describes restoration work. This case does not invent unpublished out-of-band tools.', remainingVulnerability: 'Any recovery channel that shares the failed path can slow restoration.' },
    ],
    lessons: {
      important: ['Monitor reachability, not only process health.', 'Separate confirmed facts from interpretation.', 'Plan recovery that does not depend only on the failed path.'],
      misconceptions: ['An application deploy is the only possible cause of a global outage.', 'DNS failure always means the authoritative zone was deleted.'],
      tradeoffs: ['Aggressive automation can restore quickly and can also spread a bad change quickly.'],
      recommendations: ['Read the public write-up.', 'Keep unpublished topology out of the case.', 'Practice the failure in the networking labs.'],
      relatedConcepts: ['BGP', 'DNS', 'Blast radius'],
      furtherQuestions: ['Which client caches would delay recovery?', 'Which monitors would have shown a path failure?'],
    },
    challenges: [
      {
        id: `${input.id}:reachability`,
        title: 'Separate application health from reachability',
        kind: 'architecture_decision',
        prompt: 'Design monitors that distinguish a healthy but unreachable service from an unhealthy application.',
        requirements: ['Include DNS or routing evidence.', 'Include application evidence.', 'State a recovery communication risk.'],
        alternatives: ['Alert only on process restarts.', 'Alert on DNS, route, TLS, and application health together.'],
        evaluationCriteria: ['The answer includes a path signal.', 'The answer does not invent unpublished topology.'],
        referenceDiscussion: 'Monitor naming or routing and application health together, and keep recovery communication independent where possible.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'Why can a service become unreachable even if application processes are still running?', options: ['Because CSS failed to load', 'Because DNS or routing no longer delivers clients to the service'], correctIndex: 1, explanation: 'Reachability depends on naming and routing as well as process health.' },
      { id: `${input.id}:q2`, question: 'What must a documented case keep separate?', options: ['Published facts and later interpretation', 'Only marketing slogans'], correctIndex: 0, explanation: 'The case cites public sources and labels interpretation separately.' },
    ],
    sources: [
      {
        id: input.sourceId,
        title: input.sourceTitle,
        publisher: input.sourcePublisher,
        url: input.sourceUrl,
        publicationDate: input.publicationDate,
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: input.facts,
        limitation: 'The public write-up is an incident summary. It is not a complete internal network design document.',
      },
    ],
  };
}

export const NETWORKING_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  documentedNetworkingCase({
    id: 'ecs-meta-2021-bgp',
    title: 'Meta backbone and DNS outage after a BGP withdrawal, 2021',
    shortDescription: 'A public Meta engineering write-up of the October 4, 2021 outage, when backbone connectivity failed and DNS became unreachable.',
    domain: 'Large-scale web systems',
    organization: 'Meta',
    architectureType: 'Global backbone and authoritative DNS',
    problem: 'Meta reported that a command intended to assess backbone capacity unintentionally took down all backbone connections and disconnected data centers. DNS servers then became unreachable because they withdraw BGP routes when they cannot reach the data centers.',
    sourceId: 'meta-outage-2021',
    sourceTitle: 'More details about the October 4 outage',
    sourcePublisher: 'Meta Engineering',
    sourceUrl: 'https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/',
    publicationDate: '2021-10-05',
    facts: [
      'Meta reported that on October 4, 2021 its services became unavailable after backbone connectivity failed.',
      'Meta reported that DNS servers became unreachable and that the outage also affected tools used by the teams responding to it.',
    ],
    followUp: 'ecs-fastly-2021-cdn',
    relatedLessonIds: ['LES-068', 'LES-069', 'LES-075'],
  }),
  documentedNetworkingCase({
    id: 'ecs-fastly-2021-cdn',
    title: 'Fastly global CDN outage after a configuration-triggered bug, 2021',
    shortDescription: 'A public Fastly summary of the June 8, 2021 outage, when a valid customer configuration change triggered a software bug.',
    domain: 'Performance engineering',
    organization: 'Fastly',
    architectureType: 'Global content delivery edge',
    problem: 'Fastly reported that on June 8, 2021 it experienced a global outage. A valid customer configuration change triggered a previously undiscovered software bug, and a large share of the network returned errors until the configuration was disabled and the network recovered.',
    sourceId: 'fastly-june-8-2021',
    sourceTitle: 'Summary of June 8 outage',
    sourcePublisher: 'Fastly',
    sourceUrl: 'https://www.fastly.com/blog/summary-of-june-8-outage',
    publicationDate: '2021-06-08',
    facts: [
      'Fastly reported a global outage on June 8, 2021.',
      'Fastly reported that a valid customer configuration change triggered a software bug and that 85 percent of its network returned errors.',
    ],
    followUp: 'ecs-campus-vlan-hypothetical',
    relatedLessonIds: ['LES-074', 'LES-075', 'LES-072'],
  }),
  hypotheticalCase({
    id: 'ecs-campus-vlan-hypothetical',
    title: 'Hypothetical campus VLAN and inter-VLAN routing design',
    shortDescription: 'An educational campus network with department VLANs, a routed core, and a guest isolation rule. This is not a documented company architecture.',
    difficulty: 'intermediate',
    domain: 'Cloud infrastructure',
    architectureType: 'Campus VLAN fabric',
    problem: 'Departments share one flat LAN, so broadcast traffic and a guest device can reach staff systems.',
    components: [
      { name: 'Access switches', responsibility: 'Place staff, voice, and guest ports into separate VLANs.' },
      { name: 'Distribution router', responsibility: 'Route between VLANs and apply policy.' },
      { name: 'Guest network', responsibility: 'Reach the internet without reaching staff prefixes.' },
      { name: 'Management plane', responsibility: 'Administer switches on a restricted path.' },
    ],
    decisionTitle: 'Route between VLANs and isolate guests',
    followUp: 'ecs-nat-timeout-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-nat-timeout-hypothetical',
    title: 'Hypothetical PAT timeout and inbound service design',
    shortDescription: 'An educational home or branch gateway that shares one public address and publishes one inbound service. This is not a documented company architecture.',
    difficulty: 'beginner',
    domain: 'Cloud infrastructure',
    architectureType: 'Branch PAT gateway',
    problem: 'Inside clients can browse out, but an inbound application fails because no destination mapping exists.',
    components: [
      { name: 'Inside clients', responsibility: 'Open outbound connections from private addresses.' },
      { name: 'PAT gateway', responsibility: 'Rewrite source tuples and keep return mappings.' },
      { name: 'Published service', responsibility: 'Receive inbound traffic through an explicit destination mapping.' },
      { name: 'Operator log', responsibility: 'Record mapping failures without storing secrets.' },
    ],
    decisionTitle: 'Publish only the intended inbound mapping',
    followUp: 'ecs-mtu-blackhole-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-mtu-blackhole-hypothetical',
    title: 'Hypothetical MTU black hole on a tunneled path',
    shortDescription: 'An educational path where small requests work and large packets disappear because MTU and ICMP handling disagree. This is not a documented company architecture.',
    difficulty: 'intermediate',
    domain: 'Reliability engineering',
    architectureType: 'Tunneled WAN path',
    problem: 'A tunnel lowers the path MTU, large packets set DF, and ICMP fragmentation-needed messages are filtered.',
    components: [
      { name: 'Client', responsibility: 'Send packets that fit the assumed MTU.' },
      { name: 'Tunnel endpoint', responsibility: 'Encapsulate packets and reduce available payload size.' },
      { name: 'Filter', responsibility: 'Drop selected ICMP messages.' },
      { name: 'Server', responsibility: 'Receive only packets that survive the path.' },
    ],
    decisionTitle: 'Clamp MSS or restore path MTU discovery',
    followUp: 'ecs-k8s-dns-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-k8s-dns-hypothetical',
    title: 'Hypothetical Kubernetes Service DNS failure',
    shortDescription: 'An educational cluster where a Service name fails to resolve or has no ready endpoints. This is not a documented company architecture.',
    difficulty: 'intermediate',
    domain: 'Cloud infrastructure',
    architectureType: 'Cluster service discovery',
    problem: 'An application pod cannot call another service because DNS, endpoints, or NetworkPolicy is wrong.',
    components: [
      { name: 'Client pod', responsibility: 'Resolve the Service name and connect.' },
      { name: 'Cluster DNS', responsibility: 'Return the ClusterIP for the Service.' },
      { name: 'Service dataplane', responsibility: 'Forward the ClusterIP to a ready pod.' },
      { name: 'NetworkPolicy', responsibility: 'Allow or deny the pod path.' },
    ],
    decisionTitle: 'Debug DNS, endpoints, and policy separately',
    followUp: 'ecs-cdn-cache-key-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-cdn-cache-key-hypothetical',
    title: 'Hypothetical CDN cache key and origin shield design',
    shortDescription: 'An educational CDN design for public documents and private account pages. This is not a documented company architecture.',
    difficulty: 'advanced',
    domain: 'Performance engineering',
    architectureType: 'CDN and origin shield',
    problem: 'A shared cache key can leak a private page, while an overly specific key destroys the hit ratio.',
    components: [
      { name: 'CDN edge', responsibility: 'Cache public responses near users.' },
      { name: 'Cache key policy', responsibility: 'Include host and path, and exclude private cookies from public keys.' },
      { name: 'Origin shield', responsibility: 'Reduce repeated origin fetches.' },
      { name: 'Origin', responsibility: 'Serve uncached or private responses.' },
    ],
    decisionTitle: 'Separate public and private cache keys',
    followUp: 'ecs-multiregion-route-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-multiregion-route-hypothetical',
    title: 'Hypothetical multi-region traffic steering design',
    shortDescription: 'An educational multi-region application with DNS steering, regional entry, and a failed-region withdrawal. This is not a documented company architecture.',
    difficulty: 'advanced',
    domain: 'Large-scale web systems',
    architectureType: 'Multi-region public entry',
    problem: 'One region fails health checks, but some clients keep a cached DNS answer for the failed region.',
    components: [
      { name: 'Authoritative DNS', responsibility: 'Return healthy regional entry points.' },
      { name: 'Regional load balancer', responsibility: 'Spread traffic across healthy zones.' },
      { name: 'Private services', responsibility: 'Keep east-west traffic off the public internet.' },
      { name: 'Health checker', responsibility: 'Remove a failed region from steering.' },
    ],
    decisionTitle: 'Steer by health and plan for DNS TTL',
    followUp: 'ecs-meta-2021-bgp',
  }),
];
