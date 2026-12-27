import type { StudioDifficulty, StudioProject } from '@/domain/studio-project';
import { STUDIO_CORE_RUBRIC, phase, starter } from './helpers';

interface NetworkingStudioSpec {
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
  category: StudioProject['category'];
  phaseFocus: string[];
}

function buildProject(spec: NetworkingStudioSpec): StudioProject {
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
      `Turn the ${spec.title.toLowerCase()} brief into an address, route, and protocol plan.`,
      'Keep packet, DNS, and cloud results labeled as local educational models.',
      'Reject invalid addressing or routing input without inventing a path.',
      'State that the starter does not probe external hosts or run a live network.',
    ],
    prerequisites: ['LES-067', 'LES-068'],
    requiredSkills: [spec.skill, 'Deterministic validation', 'Node tests'],
    technologies: ['Node.js', 'JavaScript', 'node:test'],
    problem: spec.problem,
    whyItMatters: 'A network design that cannot reject a bad prefix, missing route, or unsafe exposure will look complete while traffic already fails.',
    educationalShortcuts: [
      'The starter keeps records in process memory. It does not send packets, query live DNS, or configure a real device.',
      'The web app does not execute this project code.',
    ],
    requirements: {
      functional: [
        'Accept a bounded set of synthetic network inputs.',
        'Reject invalid addressing or routing without inventing a result.',
        'Publish a deterministic result for the same input.',
        'Keep a decision trace for the published result.',
      ],
      nonFunctional: [
        'The same input always produces the same output.',
        'The module needs no network access.',
        'Failure output names the rejected check.',
      ],
      constraints: [
        'Use the Node.js standard library only.',
        'Do not claim the starter runs production routers or cloud networks.',
      ],
      acceptance: [
        { id: 'acc-publish', statement: 'Valid input publishes a deterministic result.', howToVerify: 'Run the acceptance test named publishes valid input.' },
        { id: 'acc-reject', statement: 'Invalid input is rejected.', howToVerify: 'Run the acceptance test named rejects invalid input.' },
        { id: 'acc-trace', statement: 'The published result includes a decision trace.', howToVerify: 'Run the acceptance test named keeps a trace.' },
      ],
    },
    architecture: {
      overview: `A local ${spec.phaseFocus[0]} receives synthetic input, validates addressing or routing, and publishes a small result with a trace.`,
      whyThisShape: 'An in-memory model is enough to teach addressing and path decisions without pretending a router or cloud account is running.',
      alternatives: [
        { name: 'Accept every prefix', limitation: 'Invalid addressing is published as if it were valid.' },
        { name: 'Probe live hosts from the starter', limitation: 'The course would send traffic to systems the learner may not be allowed to test.' },
      ],
      dataFlow: ['Validate the input.', 'Apply the addressing or routing rule.', 'Publish a deterministic result.', 'Attach a decision trace.'],
      apiDesign: [`${spec.exportName}() returns run and inspect helpers.`],
      dataDesign: ['Inputs carry synthetic prefixes, routes, or service names.', 'Published rows keep the checks used.'],
      failureBoundaries: ['Invalid input is rejected.', 'A failed check leaves the previous published result unchanged.'],
      security: ['Use synthetic identifiers only.', 'Do not scan hosts or store real credentials.', 'Do not execute host network commands.'],
      scaling: ['This model is single-process.', 'A real system adds devices, controllers, and telemetry.'],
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
          `Record one invalid prefix, route, or exposure that ${focus.toLowerCase()} must reject.`,
        ],
        `A ${focus.toLowerCase()} note or implementation for ${spec.title}.`,
        index === 3 ? [`${path}/starter.mjs`] : [`docs/${spec.folder}-${index + 1}.md`],
        [`The ${focus.toLowerCase()} step has a named success and failure result.`],
        [`Skipping validation or evidence in ${spec.folder}.`],
        [`A reviewer can explain the ${focus.toLowerCase()} decision.`],
      ),
    ),
    starter: starter(path, 'smoke.test.mjs', 'acceptance.test.mjs', `The starter exports ${spec.exportName}. You implement validation, a deterministic result, and a trace. This does not probe hosts or run a live network.`),
    validation: [
      { id: 'val-smoke', kind: 'unit', command: `node --test ${path}/smoke.test.mjs`, proves: 'The starter factory exists and smoke tests pass.' },
      { id: 'val-accept', kind: 'integration', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Publish, reject, and trace cases match the contract.' },
      { id: 'val-fail', kind: 'failure', command: `node --test ${path}/acceptance.test.mjs`, proves: 'Invalid input stays out of the published result.' },
    ],
    qualityChecklist: [
      'Invalid addressing or routing is rejected without inventing a result.',
      'The published result includes a decision trace.',
      'The same input produces the same output.',
      'The README says the model is not a live network.',
      'Tests use synthetic identifiers only.',
    ],
    extensions: [
      { id: 'ext-failure', title: 'Add a second failure case', whenUseful: 'The design needs a negative path.', operationalCost: 'The extra fixture must stay synthetic.', instructions: 'Add one invalid example and prove the checker reports it.' },
    ],
    rubric: STUDIO_CORE_RUBRIC,
    reportPrompts: ['What evidence is required before publish?', 'How does invalid input fail closed?', 'What does this starter not run?', 'Which check blocks a missing route?'],
    relatedLessonIds: ['LES-067', 'LES-068', 'LES-075'],
    relatedCaseIds: [spec.caseId],
    relatedExerciseIds: ['rwe-lab-04'],
    publicationStatus: 'published',
  };
}

const SPECS: NetworkingStudioSpec[] = [
  { id: 'stu-campus-network', title: 'Design a Network for a University Campus', shortDescription: 'Build a local campus model with department prefixes, VLAN separation, and a routed core.', difficulty: 'Intermediate', hours: 18, folder: 'campus-network', exportName: 'createCampusNetwork', problem: 'A campus uses one flat LAN for staff, students, and guests.', caseId: 'ecs-campus-vlan-hypothetical', skill: 'Campus addressing', category: 'Infrastructure engineering', phaseFocus: ['Department plan', 'VLAN map', 'Core route', 'Core implementation', 'Guest isolation', 'Review and report'] },
  { id: 'stu-enterprise-wan', title: 'Design a Multi-Branch Enterprise Network', shortDescription: 'Build a local branch and headquarters model with WAN prefixes and a documented default route.', difficulty: 'Advanced', hours: 20, folder: 'enterprise-wan', exportName: 'createEnterpriseWan', problem: 'Branches reuse overlapping prefixes and have no documented headquarters route.', caseId: 'ecs-nat-timeout-hypothetical', skill: 'WAN planning', category: 'Infrastructure engineering', phaseFocus: ['Branch inventory', 'Prefix plan', 'WAN route', 'Core implementation', 'Failover note', 'Review and report'] },
  { id: 'stu-ipv4-subnet-plan', title: 'Build an IPv4 Addressing and Subnetting Plan', shortDescription: 'Build a local subnet planner that calculates network, broadcast, and usable ranges.', difficulty: 'Beginner', hours: 14, folder: 'ipv4-subnet-plan', exportName: 'createIpv4SubnetPlan', problem: 'Teams assign host addresses without recording the parent prefix or usable range.', caseId: 'ecs-campus-vlan-hypothetical', skill: 'CIDR planning', category: 'Infrastructure engineering', phaseFocus: ['Prefix contract', 'Mask check', 'Usable range', 'Core implementation', 'Overlap reject', 'Review and report'] },
  { id: 'stu-ha-network', title: 'Design a High-Availability Network', shortDescription: 'Build a local dual-path model with health checks and a documented failover route.', difficulty: 'Advanced', hours: 20, folder: 'ha-network', exportName: 'createHaNetwork', problem: 'A single uplink carries every service and has no tested failover path.', caseId: 'ecs-multiregion-route-hypothetical', skill: 'Path redundancy', category: 'Infrastructure engineering', phaseFocus: ['Primary path', 'Backup path', 'Health check', 'Core implementation', 'Failover test', 'Review and report'] },
  { id: 'stu-global-web-delivery', title: 'Design a Global Web Application Delivery Architecture', shortDescription: 'Build a local global delivery model with DNS steering, regional entry, and origin protection.', difficulty: 'Advanced', hours: 20, folder: 'global-web-delivery', exportName: 'createGlobalWebDelivery', problem: 'All users reach one region, and a regional failure has no steering plan.', caseId: 'ecs-multiregion-route-hypothetical', skill: 'Global steering', category: 'System design implementation', phaseFocus: ['DNS entry', 'Regional edge', 'Origin path', 'Core implementation', 'Region failure', 'Review and report'] },
  { id: 'stu-cdn-architecture', title: 'Design a CDN Architecture', shortDescription: 'Build a local CDN model with cache keys, TTL, and origin shield behavior.', difficulty: 'Intermediate', hours: 16, folder: 'cdn-architecture', exportName: 'createCdnArchitecture', problem: 'Public and private pages share one cache key.', caseId: 'ecs-cdn-cache-key-hypothetical', skill: 'Cache key design', category: 'System design implementation', phaseFocus: ['Cache key', 'TTL policy', 'Origin shield', 'Core implementation', 'Private bypass', 'Review and report'] },
  { id: 'stu-hybrid-cloud-network', title: 'Design a Secure Hybrid Cloud Network', shortDescription: 'Build a local hybrid model with private prefixes, VPN or interconnect choice, and egress control.', difficulty: 'Advanced', hours: 20, folder: 'hybrid-cloud-network', exportName: 'createHybridCloudNetwork', problem: 'On-premises and cloud prefixes overlap and private services are reached over the public internet.', caseId: 'ecs-google-cloud-2019-network', skill: 'Hybrid routing', category: 'Infrastructure engineering', phaseFocus: ['Prefix map', 'Private path', 'Egress rule', 'Core implementation', 'Overlap reject', 'Review and report'] },
  { id: 'stu-spine-leaf-dc', title: 'Design a Data Center Spine-Leaf Network', shortDescription: 'Build a local spine-leaf model for east-west traffic and rack addressing.', difficulty: 'Advanced', hours: 18, folder: 'spine-leaf-dc', exportName: 'createSpineLeafDc', problem: 'A data center still uses a single aggregation switch for all east-west traffic.', caseId: 'ecs-campus-vlan-hypothetical', skill: 'Spine-leaf design', category: 'Infrastructure engineering', phaseFocus: ['Rack plan', 'Leaf links', 'Spine path', 'Core implementation', 'Failure note', 'Review and report'] },
  { id: 'stu-k8s-cluster-network', title: 'Design Kubernetes Cluster Networking', shortDescription: 'Build a local cluster model for pod prefixes, Service ClusterIP, and DNS names.', difficulty: 'Advanced', hours: 18, folder: 'k8s-cluster-network', exportName: 'createK8sClusterNetwork', problem: 'Pods, Services, and node ports are mixed without a documented packet path.', caseId: 'ecs-k8s-dns-hypothetical', skill: 'Cluster networking', category: 'Infrastructure engineering', phaseFocus: ['Pod prefix', 'Service map', 'DNS name', 'Core implementation', 'Policy deny', 'Review and report'] },
  { id: 'stu-network-troubleshoot-handbook', title: 'Build a Network Troubleshooting Handbook', shortDescription: 'Build a local handbook model that maps symptoms to controlled checks and interpretations.', difficulty: 'Beginner', hours: 14, folder: 'network-troubleshoot-handbook', exportName: 'createNetworkTroubleshootHandbook', problem: 'Operators jump between tools without separating DNS, route, port, and TLS failures.', caseId: 'ecs-mtu-blackhole-hypothetical', skill: 'Symptom triage', category: 'Infrastructure engineering', phaseFocus: ['Symptom list', 'Tool choice', 'Output reading', 'Core implementation', 'Safe limits', 'Review and report'] },
  { id: 'stu-multiregion-service-network', title: 'Design a Multi-Region Service Communication Architecture', shortDescription: 'Build a local multi-region model for private service traffic and regional failover.', difficulty: 'Expert', hours: 28, folder: 'multiregion-service-network', exportName: 'createMultiregionServiceNetwork', problem: 'Services in two regions call each other over public addresses with no failover rule.', caseId: 'ecs-multiregion-route-hypothetical', skill: 'Multi-region paths', category: 'Distributed systems', phaseFocus: ['Region map', 'Private call', 'Health steer', 'Core implementation', 'Failover test', 'Review and report'] },
  { id: 'stu-dns-architecture', title: 'Design a DNS Architecture for a Large Application', shortDescription: 'Build a local DNS model with zones, TTL, caching, and a failover record.', difficulty: 'Intermediate', hours: 16, folder: 'dns-architecture', exportName: 'createDnsArchitecture', problem: 'One long TTL record is the only steering control for a changing service.', caseId: 'ecs-meta-2021-bgp', skill: 'DNS design', category: 'Infrastructure engineering', phaseFocus: ['Zone plan', 'Record set', 'TTL choice', 'Core implementation', 'Cache note', 'Review and report'] },
  { id: 'stu-tcp-performance-analysis', title: 'Analyze a TCP Performance Problem', shortDescription: 'Build a local TCP analysis model for handshake cost, loss, and retransmission delay.', difficulty: 'Intermediate', hours: 16, folder: 'tcp-performance-analysis', exportName: 'createTcpPerformanceAnalysis', problem: 'A slow download is blamed on the application before loss and handshake cost are separated.', caseId: 'ecs-mtu-blackhole-hypothetical', skill: 'TCP analysis', category: 'Distributed systems', phaseFocus: ['Baseline', 'Handshake cost', 'Loss effect', 'Core implementation', 'Finding report', 'Review and report'] },
  { id: 'stu-secure-service-network', title: 'Design a Secure Service-to-Service Network', shortDescription: 'Build a local service network model with private paths, TLS identity, and deny-by-default policy.', difficulty: 'Advanced', hours: 18, folder: 'secure-service-network', exportName: 'createSecureServiceNetwork', problem: 'Internal services accept traffic from any source and terminate no identity check.', caseId: 'ecs-k8s-dns-hypothetical', skill: 'Service network policy', category: 'Infrastructure engineering', phaseFocus: ['Trust path', 'TLS identity', 'Policy deny', 'Core implementation', 'Allow list', 'Review and report'] },
  { id: 'stu-network-ops-capstone', title: 'Build a Complete Network Architecture and Operations Project', shortDescription: 'Build a local operations model that joins addressing, routing, monitoring, and a troubleshooting runbook.', difficulty: 'Expert', hours: 30, folder: 'network-ops-capstone', exportName: 'createNetworkOpsCapstone', problem: 'Architecture, monitoring, and incident notes live in separate undocumented places.', caseId: 'ecs-fastly-2021-cdn', skill: 'Network operations', category: 'Infrastructure engineering', phaseFocus: ['Address plan', 'Route plan', 'Monitor set', 'Core implementation', 'Runbook', 'Review and report'] },
  { id: 'stu-small-network-topology', title: 'Build a Small Network Topology', shortDescription: 'Build a local topology model with hosts, a switch, a router, and a documented packet path.', difficulty: 'Intermediate', hours: 16, folder: 'small-network-topology', exportName: 'createSmallNetworkTopology', problem: 'A team draws boxes and cannot say which device forwards a frame or a packet.', caseId: 'ecs-rfc8200-ipv6', skill: 'Topology design', category: 'Infrastructure engineering', phaseFocus: ['Host inventory', 'Link map', 'Forwarding rule', 'Core implementation', 'Broken path reject', 'Review and report'] },
  { id: 'stu-dns-resolution-sim', title: 'Implement a DNS Resolution Simulator', shortDescription: 'Build a local resolver model with cache, TTL, authoritative answers, and labeled failures.', difficulty: 'Intermediate', hours: 16, folder: 'dns-resolution-sim', exportName: 'createDnsResolutionSim', problem: 'A resolver returns one global cache story and cannot show TTL or SERVFAIL.', caseId: 'ecs-rfc9293-tcp', skill: 'DNS resolution', category: 'Infrastructure engineering', phaseFocus: ['Zone contract', 'Cache rule', 'Failure rule', 'Core implementation', 'Stale record note', 'Review and report'] },
  { id: 'stu-tcp-client-server', title: 'Design a TCP Client-Server Application', shortDescription: 'Build a local TCP session model for handshake, acknowledgments, loss, and close.', difficulty: 'Intermediate', hours: 16, folder: 'tcp-client-server', exportName: 'createTcpClientServer', problem: 'A client treats one send as delivery and ignores acknowledgments and loss.', caseId: 'ecs-rfc9293-tcp', skill: 'TCP sessions', category: 'Distributed systems', phaseFocus: ['Session contract', 'Handshake rule', 'Ack rule', 'Core implementation', 'Loss reject', 'Review and report'] },
  { id: 'stu-udp-messaging', title: 'Build a UDP-Based Messaging Demonstration', shortDescription: 'Build a local UDP message model that keeps datagram boundaries and reports loss without retry.', difficulty: 'Beginner', hours: 14, folder: 'udp-messaging', exportName: 'createUdpMessaging', problem: 'A messaging demo pretends UDP delivers every datagram in order.', caseId: 'ecs-rfc9114-http3', skill: 'UDP datagrams', category: 'Distributed systems', phaseFocus: ['Datagram contract', 'Send rule', 'Loss rule', 'Core implementation', 'Oversized reject', 'Review and report'] },
  { id: 'stu-reverse-proxy', title: 'Design a Reverse Proxy Architecture', shortDescription: 'Build a local reverse proxy model with TLS termination notes and backend selection.', difficulty: 'Intermediate', hours: 16, folder: 'reverse-proxy', exportName: 'createReverseProxy', problem: 'Clients reach backends directly and the edge has no documented termination or health rule.', caseId: 'ecs-rfc8446-tls13', skill: 'Reverse proxy design', category: 'System design implementation', phaseFocus: ['Edge contract', 'TLS note', 'Backend rule', 'Core implementation', 'Unhealthy reject', 'Review and report'] },
  { id: 'stu-load-balance-sim', title: 'Create a Load Balancing Simulator', shortDescription: 'Build a local balancer model with health, draining, and two selection algorithms.', difficulty: 'Intermediate', hours: 16, folder: 'load-balance-sim', exportName: 'createLoadBalanceSim', problem: 'Requests still go to a draining or unhealthy backend because the pool is treated as always ready.', caseId: 'ecs-retry-storm-network-hypothetical', skill: 'Load balancing', category: 'System design implementation', phaseFocus: ['Pool contract', 'Health rule', 'Selection rule', 'Core implementation', 'Empty pool reject', 'Review and report'] },
  { id: 'stu-secure-multitier-network', title: 'Design a Secure Multi-Tier Network', shortDescription: 'Build a local multi-tier model with public, application, and data segments and deny-by-default rules.', difficulty: 'Advanced', hours: 20, folder: 'secure-multitier-network', exportName: 'createSecureMultitierNetwork', problem: 'Web, application, and database hosts share one flat network with no documented deny rule.', caseId: 'ecs-zero-trust-segment-hypothetical', skill: 'Network segmentation', category: 'Infrastructure engineering', phaseFocus: ['Tier map', 'Allow rule', 'Deny rule', 'Core implementation', 'Flat network reject', 'Review and report'] },
  { id: 'stu-network-troubleshoot-toolkit', title: 'Build a Network Troubleshooting Toolkit', shortDescription: 'Build a local toolkit that classifies timeout, refused, TLS, and MTU failures from safe synthetic evidence.', difficulty: 'Intermediate', hours: 16, folder: 'network-troubleshoot-toolkit', exportName: 'createNetworkTroubleshootToolkit', problem: 'Operators run live probes first and cannot classify a failure from local evidence.', caseId: 'ecs-retry-storm-network-hypothetical', skill: 'Failure classification', category: 'Infrastructure engineering', phaseFocus: ['Evidence contract', 'Symptom rule', 'Class rule', 'Core implementation', 'Live probe reject', 'Review and report'] },
  { id: 'stu-cdn-request-journey', title: 'Create a CDN Request Journey Simulator', shortDescription: 'Build a local CDN journey model for edge selection, cache lookup, origin fetch, and failover.', difficulty: 'Intermediate', hours: 16, folder: 'cdn-request-journey', exportName: 'createCdnRequestJourney', problem: 'A cache hit is described as if every request always contacted the origin.', caseId: 'ecs-fastly-2021-cdn', skill: 'CDN journey', category: 'System design implementation', phaseFocus: ['Journey contract', 'Cache rule', 'Origin rule', 'Core implementation', 'Private bypass', 'Review and report'] },
  { id: 'stu-network-capacity-tool', title: 'Build a Network Capacity Estimation Tool', shortDescription: 'Build a local estimator for request size, link rate, utilization, and transfer time with stated assumptions.', difficulty: 'Beginner', hours: 14, folder: 'network-capacity-tool', exportName: 'createNetworkCapacityTool', problem: 'Capacity plans use a bandwidth headline and skip request size, replies, and failure headroom.', caseId: 'ecs-retry-storm-network-hypothetical', skill: 'Capacity estimation', category: 'Infrastructure engineering', phaseFocus: ['Size contract', 'Rate rule', 'Utilization rule', 'Core implementation', 'Zero link reject', 'Review and report'] },
  { id: 'stu-zero-trust-segmentation', title: 'Design a Zero-Trust Network Segmentation Plan', shortDescription: 'Build a local zero-trust plan that requires identity and policy instead of a trusted flat LAN.', difficulty: 'Advanced', hours: 20, folder: 'zero-trust-segmentation', exportName: 'createZeroTrustSegmentation', problem: 'Internal services accept any source because the network is treated as trusted.', caseId: 'ecs-zero-trust-segment-hypothetical', skill: 'Zero-trust segmentation', category: 'Infrastructure engineering', phaseFocus: ['Trust contract', 'Identity rule', 'Policy rule', 'Core implementation', 'Flat trust reject', 'Review and report'] },
];

export const STUDIO_NETWORKING_ENGINEERING_PROJECTS: StudioProject[] = SPECS.map(buildProject);
