import type { EngineeringCaseStudy } from '@/domain/engineering-case';

const ACCESSED = '2026-12-27';

function standardsCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  domain: EngineeringCaseStudy['domain'];
  architectureType: string;
  problem: string;
  sourceId: string;
  sourceTitle: string;
  url: string;
  publicationDate: string;
  fact: string;
  secondFact: string;
  interpretation: string;
  lessons: string[];
  followUp: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: input.domain,
    difficulty: 'advanced',
    learningObjectives: [
      'Separate the cited RFC facts from later engineering interpretation.',
      'Explain the protocol rule without claiming a teaching lab is a standards-compliant stack.',
      'Name one operational limit that follows from the specification.',
    ],
    prerequisites: input.lessons.slice(0, 2),
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Protocol specification', 'Interoperability', 'Failure behavior'],
    architectureComponents: ['Client', 'Protocol endpoint', 'Network path'],
    relatedLessonIds: input.lessons,
    relatedPathIds: ['path-networking-engineering', 'path-network-protocol-engineering'],
    glossaryTerms: ['Latency', 'Availability', 'Observability'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'documented_product_docs',
    organization: 'IETF',
    architectureType: input.architectureType,
    studySequence: [
      'Read the related published lesson.',
      'Open the cited RFC.',
      'Separate verified facts from interpretation.',
      'Practice the related network laboratory.',
    ],
    problemBackground: {
      system: input.sourceTitle,
      purpose: 'Give implementers and operators a shared protocol rule.',
      users: 'Engineers who design or operate internet protocols.',
      problem: input.problem,
      whyInteresting: 'The RFC states the protocol rule. This case does not invent vendor internals or private performance numbers.',
    },
    requirements: {
      functional: ['Follow the cited protocol rule.', 'Keep teaching claims inside the RFC.'],
      nonFunctional: ['Do not invent benchmarks or private architecture.'],
      performance: ['This case does not publish a measured latency or throughput number.'],
      availability: ['A protocol failure should be diagnosed from the specified behavior.'],
      security: ['Do not include credentials, private keys, or live packet captures.'],
      data: ['Protocol fields follow the cited specification.'],
      operational: ['Operators must still read the RFC and the implementation documentation they run.'],
    },
    claims: [
      { statement: input.fact, kind: 'verified_public_fact', sourceIds: [input.sourceId] },
      { statement: input.secondFact, kind: 'verified_public_fact', sourceIds: [input.sourceId] },
      { statement: input.interpretation, kind: 'engineering_interpretation', sourceIds: [input.sourceId] },
      { statement: `This case follows the RFC text accessed on ${ACCESSED}. Later documents may update operational advice.`, kind: 'educational_assumption', sourceIds: [input.sourceId] },
    ],
    architecture: {
      components: [
        { name: 'Client', responsibility: 'Start the protocol exchange.' },
        { name: 'Protocol endpoint', responsibility: 'Apply the cited protocol rule.' },
        { name: 'Network path', responsibility: 'Carry packets without changing the protocol meaning.' },
      ],
      dataFlow: ['A client starts the exchange.', 'The endpoint applies the cited rule.', 'A failure is interpreted from that rule.'],
      communication: ['The protocol messages named by the RFC.'],
      storage: ['Connection, handshake, or address state required by the protocol.'],
      externalDependencies: ['The implementation and the network path.'],
      failureBoundaries: ['A later RFC or implementation option can change details outside the cited facts.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Based on the cited RFC, not a vendor deployment.',
        explanation: 'The diagram follows the cited specification and does not add unpublished internal components.',
        items: [
          { label: 'Client', detail: 'Starts the protocol exchange.', tone: 'default' as const },
          { label: 'Endpoint', detail: 'Applies the cited rule.', tone: 'default' as const },
        ],
      },
    ],
    decisions: [
      {
        id: `${input.id}:rfc-choice`,
        title: 'Use the cited specification rather than a guessed implementation story',
        context: 'Teams often generalize one stack behavior to every implementation.',
        problem: 'A design copied from a blog summary can miss a required protocol rule.',
        constraints: ['Stay inside the cited RFC.', 'Do not invent private metrics.'],
        alternatives: [
          { name: 'Assume every implementation behaves the same way', summary: 'Simple and often incomplete.' },
          { name: 'Follow the cited RFC and label interpretation', summary: 'More reading and a claim that can be checked.' },
        ],
        chosenApproach: 'Cite the RFC and keep interpretation separate.',
        reasoning: 'Operators need the protocol rule, not a blended myth.',
        tradeoffs: ['Less dramatic storytelling.', 'Claims that a reader can verify.'],
        risks: ['An implementation option can still differ from a teaching model.'],
        consequences: ['The case stays checkable.'],
        reconsiderWhen: ['A later RFC updates the cited rule.'],
      },
    ],
    scalingChallenges: ['Implementations can add optional behavior.', 'A teaching lab is not a conformance test.'],
    failureScenarios: [
      { title: 'Protocol rule ignored', whatHappens: 'An implementation or operator ignores a cited requirement.', architectureResponse: 'Return to the RFC and the implementation notes.', remainingVulnerability: 'Optional features can still differ across stacks.' },
    ],
    lessons: {
      important: ['Cite the RFC.', 'Separate interpretation.', 'Do not treat a lab as a conformance suite.'],
      misconceptions: ['A teaching simulator is a full protocol stack.', 'One vendor default is the specification.'],
      tradeoffs: ['A stricter reading of the RFC can reject a convenient shortcut.'],
      recommendations: ['Read the cited RFC.', 'Label educational simplifications.'],
      relatedConcepts: ['TCP', 'TLS', 'HTTP/3', 'IPv6'],
      furtherQuestions: ['Which cited requirement changes the operational check?'],
    },
    challenges: [
      {
        id: `${input.id}:rfc-review`,
        title: 'Apply the cited protocol rule',
        kind: 'architecture_decision',
        prompt: 'State the cited protocol fact and one operational consequence.',
        requirements: ['Cite the public fact.', 'Name one limit.', 'Do not invent a benchmark.'],
        alternatives: ['Guess the implementation.', 'Use the cited RFC.'],
        evaluationCriteria: ['The answer stays inside the cited facts.', 'The answer does not invent metrics.'],
        referenceDiscussion: 'Use the cited RFC and keep the teaching model labeled as an educational simplification.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'What must this case avoid?', options: ['Citing the RFC', 'Inventing unpublished internals or benchmarks'], correctIndex: 1, explanation: 'Documented cases stay inside public sources.' },
      { id: `${input.id}:q2`, question: 'Why is a teaching lab not enough by itself?', options: ['Labs replace RFCs', 'A lab is an educational model, not a conformance test'], correctIndex: 1, explanation: 'The case separates the specification from the teaching model.' },
    ],
    sources: [
      {
        id: input.sourceId,
        title: input.sourceTitle,
        publisher: 'RFC Editor',
        url: input.url,
        publicationDate: input.publicationDate,
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [input.fact, input.secondFact],
        limitation: 'The RFC specifies the protocol. It is not a description of any private deployment.',
      },
    ],
  };
}

function hypotheticalProtocolCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  problem: string;
  followUp: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: 'Performance engineering',
    difficulty: 'intermediate',
    learningObjectives: [
      'Separate this hypothetical design from any named company architecture.',
      'Trace the protocol or path decision that the design must get right.',
      'Name remaining failure modes after the chosen control is applied.',
    ],
    prerequisites: ['LES-070', 'LES-075'],
    estimatedReadingMinutes: 16,
    technicalConcepts: ['Transport', 'Failure isolation', 'Observability'],
    architectureComponents: ['Client', 'Network path', 'Service'],
    relatedLessonIds: ['LES-070', 'LES-074', 'LES-075'],
    relatedPathIds: ['path-network-performance-troubleshooting', 'path-tcp-ip-engineering'],
    glossaryTerms: ['Latency', 'Availability', 'Fault tolerance'],
    practiceLabIds: [],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: 'Hypothetical network path',
    studySequence: [
      'Read the related published lesson.',
      'Study this hypothetical design.',
      'Practice the related network laboratory.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Engineers diagnosing a network path.',
      problem: input.problem,
      whyInteresting: 'Protocol failures look like application bugs until the path evidence is checked.',
    },
    requirements: {
      functional: ['Keep the declared path rule.', 'Reject an invalid assumption.', 'Record enough evidence to debug a failure.'],
      nonFunctional: ['Label educational assumptions separately from measurements.'],
      performance: ['Educational target: name the delay sources. Do not treat this case as a measured SLA.'],
      availability: ['A timeout, refusal, or certificate failure should be distinguishable.'],
      security: ['Do not scan external networks to make the case feel realistic.'],
      data: ['Teaching identifiers stay synthetic.'],
      operational: ['Troubleshooting uses controlled checks.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A successful small request does not prove that large packets, TLS, or failover will work.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and timings in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: [
        { name: 'Client', responsibility: 'Start the request and record the failure.' },
        { name: 'Network path', responsibility: 'Carry or drop the teaching packets.' },
        { name: 'Service', responsibility: 'Accept, refuse, or answer the request.' },
      ],
      dataFlow: ['The client starts a request.', 'The path or service applies a rule.', 'The failure is classified from evidence.'],
      communication: ['Teaching DNS, TCP, TLS, or HTTP messages.'],
      storage: ['Synthetic traces and health state.'],
      externalDependencies: ['A real system would use live resolvers and hosts. This case does not connect them.'],
      failureBoundaries: ['A timeout is not the same as a refusal.', 'A teaching trace is not a packet capture.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical networking flow for teaching.',
        explanation: 'The request crosses a path and a service. Each failure class needs its own evidence.',
        items: [
          { label: 'Client', detail: 'Starts the request.', tone: 'default' as const },
          { label: 'Path', detail: 'May drop, delay, or deliver.', tone: 'default' as const },
          { label: 'Service', detail: 'May refuse or answer.', tone: 'default' as const },
        ],
      },
    ],
    decisions: [
      {
        id: `${input.id}:evidence-choice`,
        title: 'Classify the failure from evidence',
        context: 'Teams want a fast fix and also need the correct layer.',
        problem: 'Treating every failure as DNS or application logic hides the real path fault.',
        constraints: ['Use controlled evidence.', 'Do not probe unauthorized hosts.'],
        alternatives: [
          { name: 'Restart the application first', summary: 'Fast and often aimed at the wrong layer.' },
          { name: 'Separate name, path, port, TLS, and size failures', summary: 'More checks and a diagnosis that can be tested.' },
        ],
        chosenApproach: 'Classify the failure from the matching evidence.',
        reasoning: 'Operators cannot repair a layer they have not identified.',
        tradeoffs: ['More checks.', 'Fewer wrong changes.'],
        risks: ['A second hidden fault can remain after the first fix.'],
        consequences: ['Reviewers ask for the evidence, not only the symptom.'],
        reconsiderWhen: ['The failure is purely local and has no network boundary.'],
      },
    ],
    scalingChallenges: ['Retries can amplify a path failure.', 'Caches can hide a change until TTL expires.'],
    failureScenarios: [
      { title: 'Misclassified failure', whatHappens: 'A timeout is treated as an application bug.', architectureResponse: 'Collect path evidence before changing application code.', remainingVulnerability: 'A second fault can still exist after the first classification.' },
    ],
    lessons: {
      important: ['Name the failure class.', 'Keep traces labeled.', 'Stay hypothetical.'],
      misconceptions: ['Every hang is a DNS failure.', 'Ping success proves the application port works.'],
      tradeoffs: ['More diagnostic steps take time and prevent the wrong fix.'],
      recommendations: ['Use the troubleshooting lab.', 'Do not invent measurements.'],
      relatedConcepts: ['Timeout', 'MTU', 'TLS'],
      furtherQuestions: ['Which evidence would change the classification?'],
    },
    challenges: [
      {
        id: `${input.id}:classify`,
        title: 'Classify the hypothetical failure',
        kind: 'architecture_decision',
        prompt: 'Choose the failure class and the next safe check.',
        requirements: ['Name the evidence.', 'Name the failure class.', 'State one remaining risk.'],
        alternatives: ['Change the application immediately.', 'Classify the path failure first.'],
        evaluationCriteria: ['The answer uses the evidence.', 'The answer stays hypothetical.'],
        referenceDiscussion: 'Classify the failure from controlled evidence and keep this case separate from any named company incident.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'Why is this case labeled hypothetical?', options: ['It copies a confidential provider design', 'It is a teaching scenario and not a documented company architecture'], correctIndex: 1, explanation: 'The case must stay separate from named company infrastructure.' },
      { id: `${input.id}:q2`, question: 'What should a reviewer inspect first?', options: ['Only the page styling', 'The evidence that separates the failure classes'], correctIndex: 1, explanation: 'The failure class depends on path evidence.' },
    ],
    sources: [],
  };
}

export const NETWORKING_PROTOCOL_CASES: EngineeringCaseStudy[] = [
  standardsCase({
    id: 'ecs-rfc9293-tcp',
    title: 'RFC 9293 TCP reliability and window rules',
    shortDescription: 'The August 2022 TCP specification, used here as a protocol source rather than a vendor incident.',
    domain: 'Large-scale web systems',
    architectureType: 'TCP transport',
    problem: 'Operators need the current TCP rules for reliability, checksums, and window handling.',
    sourceId: 'rfc-9293',
    sourceTitle: 'RFC 9293 Transmission Control Protocol (TCP)',
    url: 'https://www.rfc-editor.org/rfc/rfc9293.html',
    publicationDate: '2022-08-01',
    fact: 'RFC 9293 specifies TCP as a transport-layer protocol and obsoletes RFC 793.',
    secondFact: 'RFC 9293 says the window size MUST be treated as an unsigned number and that the TCP checksum is never optional.',
    interpretation: 'A teaching TCP lab can show sequence numbers and retransmission, but it is not a conformance test of RFC 9293.',
    lessons: ['LES-070', 'LES-071', 'LES-075'],
    followUp: 'ecs-rfc8446-tls13',
  }),
  standardsCase({
    id: 'ecs-rfc8446-tls13',
    title: 'RFC 8446 TLS 1.3 protection goals',
    shortDescription: 'The August 2018 TLS 1.3 specification, including its stated protection goals and 0-RTT.',
    domain: 'Security engineering',
    architectureType: 'TLS 1.3 handshake',
    problem: 'HTTPS operators need the TLS 1.3 goals and the difference between a specification and a teaching handshake.',
    sourceId: 'rfc-8446',
    sourceTitle: 'RFC 8446 The Transport Layer Security (TLS) Protocol Version 1.3',
    url: 'https://www.rfc-editor.org/rfc/rfc8446.html',
    publicationDate: '2018-08-01',
    fact: 'RFC 8446 specifies TLS 1.3 and says the protocol is designed to prevent eavesdropping, tampering, and message forgery.',
    secondFact: 'RFC 8446 obsoletes RFCs 5077, 5246, and 6961 and defines 0-RTT data.',
    interpretation: 'A handshake explorer can show certificate checks, but it must not expose private keys or claim a real handshake.',
    lessons: ['LES-072', 'LES-070', 'LES-075'],
    followUp: 'ecs-rfc9114-http3',
  }),
  standardsCase({
    id: 'ecs-rfc9114-http3',
    title: 'RFC 9114 HTTP/3 over QUIC',
    shortDescription: 'The June 2022 HTTP/3 specification, including stream independence and QPACK.',
    domain: 'Large-scale web systems',
    architectureType: 'HTTP/3 over QUIC',
    problem: 'Application engineers need the HTTP/3 mapping without treating it as a faster TCP flag.',
    sourceId: 'rfc-9114',
    sourceTitle: 'RFC 9114 HTTP/3',
    url: 'https://www.rfc-editor.org/rfc/rfc9114.html',
    publicationDate: '2022-06-01',
    fact: 'RFC 9114 maps HTTP semantics over QUIC and notes that HTTP/1.1 and HTTP/2 have commonly used TLS over TCP.',
    secondFact: 'RFC 9114 says streams are independent, so one blocked stream does not prevent progress on other streams, and HTTP/3 uses QPACK instead of HPACK.',
    interpretation: 'HTTP/3 is a different transport mapping. A teaching message renderer is not a QUIC stack.',
    lessons: ['LES-071', 'LES-072', 'LES-075'],
    followUp: 'ecs-rfc8200-ipv6',
  }),
  standardsCase({
    id: 'ecs-rfc8200-ipv6',
    title: 'RFC 8200 IPv6 address size and link MTU',
    shortDescription: 'The July 2017 IPv6 specification, including 128-bit addresses, Hop Limit, and the 1280-octet link MTU.',
    domain: 'Cloud infrastructure',
    architectureType: 'IPv6 network layer',
    problem: 'Address planners need the IPv6 rules that differ from IPv4 broadcast and fragmentation habits.',
    sourceId: 'rfc-8200',
    sourceTitle: 'RFC 8200 Internet Protocol, Version 6 (IPv6) Specification',
    url: 'https://www.rfc-editor.org/rfc/rfc8200.html',
    publicationDate: '2017-07-01',
    fact: 'RFC 8200 increases the IP address size from 32 bits to 128 bits and says Hop Limit is decremented by 1.',
    secondFact: 'RFC 8200 requires that every link in the Internet have an MTU of 1280 octets or greater.',
    interpretation: 'An IPv6 prefix planner can show prefix bounds, but it does not run Neighbor Discovery or claim to be a full IPv6 stack.',
    lessons: ['LES-068', 'LES-067', 'LES-075'],
    followUp: 'ecs-retry-storm-network-hypothetical',
  }),
  hypotheticalProtocolCase({
    id: 'ecs-retry-storm-network-hypothetical',
    title: 'Hypothetical retry storm after a network timeout',
    shortDescription: 'An educational service retries timed-out calls immediately and amplifies a path failure. This is not a documented company incident.',
    problem: 'A dependency times out, and every caller retries at once with no backoff or budget.',
    followUp: 'ecs-zero-trust-segment-hypothetical',
  }),
  hypotheticalProtocolCase({
    id: 'ecs-zero-trust-segment-hypothetical',
    title: 'Hypothetical zero-trust segmentation plan',
    shortDescription: 'An educational network that replaces a flat LAN with identity-aware segments. This is not a documented company architecture.',
    problem: 'Internal services accept traffic from any source because the network is treated as trusted.',
    followUp: 'ecs-rfc9293-tcp',
  }),
];
