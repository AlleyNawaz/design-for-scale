import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const NETWORKING_CORE_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-067', domainId: 'DOM-10', courseId: 'CRS-16', moduleId: 'MOD-16-01',
    lessonType: 'networking', difficulty: 'Beginner', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-002'], relatedLessonIds: ['LES-068', 'LES-069'],
    prevLessonId: 'LES-058', nextLessonId: 'LES-068',
    tags: ['osi', 'tcp-ip', 'mac', 'arp', 'mtu', 'switching'],
    title: 'OSI Model, TCP/IP Stack, MAC Addresses, ARP and Switching',
    summary: 'Map HTTP, TLS, TCP, IP, and Ethernet cleanly onto real network layers, trace encapsulation headers, and explain how ARP finds local MAC addresses.',
    outcomePreview: 'You will trace how bytes wrap inside headers leaving your laptop and identify MTU fragmentation and ARP scope.',
    whyItMatters: 'Understanding layer encapsulation prevents confusing local LAN problems (ARP, switch VLANs) with routing (IP), transport (TCP ports), or app errors (HTTP 500).',
    learningObjectives: [
      'Map Ethernet, ARP, IP, TCP/UDP, TLS, and HTTP accurately onto TCP/IP and OSI layers.',
      'Explain how ARP broadcasts resolve a local LAN IP into a hardware MAC address.',
      'Calculate effective TCP payload inside a standard 1,500-byte Ethernet MTU frame.',
    ],
    prerequisiteReview: [{ concept: 'Bytes & Hex', recap: 'MAC addresses are 6 hex bytes (48 bits); IPv4 is 4 bytes (32 bits).', lessonId: 'LES-002' }],
    coreExplanation: {
      intuition: 'Sending data over the internet is like nesting envelopes: HTTP writes the letter, TCP adds apartment room number (port) and receipt tracking, IP adds street address for routers across cities, and Ethernet adds local mail-truck sticker (MAC) for the very next hop.',
      definition: 'The TCP/IP stack organizes protocols into 4 practical layers (Link, Internet, Transport, Application). Routers rewrite the Link-layer MAC hop by hop while keeping source/dest IP addresses intact (except under NAT). ARP maps an IPv4 address to a local MAC address inside one LAN.',
      keyTerms: [
        { term: 'MAC Address', meaning: '48-bit local hardware link identifier used strictly within a single LAN hop.' },
        { term: 'ARP', meaning: 'Broadcasts "who owns 192.168.1.1?" inside a LAN so sender learns its MAC and caches it.' },
        { term: 'MTU (1,500 B)', meaning: 'Maximum frame payload before packets fragment or get dropped silently (PMTUD blackhole).' },
      ],
      mechanics: [
        'Every layer wraps a header (and Ethernet adds trailer FCS): standard IPv4 (20 B) + TCP (20 B) leaves 1,460 bytes MSS per packet.',
        'MAC addresses do NOT cross routers unchanged; each hop wraps the IP packet in a fresh Ethernet frame pointing to the next hop MAC.',
      ],
      internalSteps: [
        'App writes HTTP payload -> TCP wraps port + sequence header.',
        'IP wraps src/dst IP addresses -> checks routing table for next-hop IP.',
        'ARP resolves next-hop IP to MAC address -> Ethernet transmits frame onto wire/Wi-Fi.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les067-encap', kind: 'flowchart', title: 'Packet encapsulation across TCP/IP layers',
        caption: 'Headers wrap outward at sender and peel inward at receiver.',
        explanation: 'At 1,500-byte Ethernet MTU, IPv4 (20 B) + TCP (20 B) leave 1,460 bytes for application payload per segment.',
        items: [
          { label: 'L4 App: HTTP', detail: 'Data payload', tone: 'ok' },
          { label: 'L3 Transport: TCP', detail: '+20B (ports, seq)', tone: 'accent' },
          { label: 'L2 Internet: IPv4', detail: '+20B (src/dst IP)', tone: 'warn' },
          { label: 'L1 Link: Ethernet', detail: 'MACs (local hop)', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Computing effective TCP payload inside 1,500-byte MTU',
        scenario: 'Sending a 14,600-byte JSON response over standard IPv4 Ethernet (no options).',
        steps: [
          'Usable payload (MSS) = 1,500 MTU - 20 IPv4 - 20 TCP = 1,460 bytes per packet.',
          'Packets required = 14,600 / 1,460 = 10 TCP segments (with 400 bytes of headers).',
        ],
        conclusion: 'Header overhead slightly cuts usable wire speed compared to raw link Mbps.',
      },
    ],
    codeExamples: [
      {
        title: 'Computing TCP MSS and packet count for a response payload',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function packetize(bytes, mtu = 1500, ipHdr = 20, tcpHdr = 20) {
  const mss = mtu - ipHdr - tcpHdr;
  const packets = Math.ceil(bytes / mss);
  return { mss, packets, headerOverheadBytes: packets * (ipHdr + tcpHdr) };
}
console.log(packetize(14_600));`,
        explanation: ['IPv6 increases base header to 40 B, reducing MSS to 1,440 B.'],
        expectedOutput: `{ mss: 1460, packets: 10, headerOverheadBytes: 400 }`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Layer awareness speeds triage across cloud VPCs, Kubernetes pods, and VPNs.',
      realSystems: [
        { system: 'VPN / Overlay Networks (WireGuard / VXLAN)', howUsed: 'Add extra encapsulation headers, requiring smaller inner MTU (e.g., 1,420) to prevent silent stalls.' },
        { system: 'L2 Switches vs L3 Routers', howUsed: 'Switches learn MACs locally; routers forward IP packets across subnets.' },
      ],
    },
    tradeoffs: {
      benefits: ['Modular layers allow swapping Wi-Fi for fiber or IPv4 for IPv6 without rewriting HTTP apps.'],
      costsAndLimits: ['Encapsulation overhead grows on nested container/VPN overlays.'],
      whenToUse: ['Debug bottom-up or top-down layer by layer (Link -> IP -> TCP -> TLS -> HTTP).'],
      whenNotToUse: ['Do not hardcode MAC addresses for app authentication (easily spoofed and local-only).'],
      alternatives: [
        { option: 'Standard 1,500 B MTU', strengths: 'Universal internet compatibility', weaknesses: 'More packets/sec at 100G', bestFor: 'Public internet traffic' },
        { option: 'Jumbo Frames (9,000 B)', strengths: 'Lower CPU/header overhead', weaknesses: 'Private LAN support only', bestFor: 'Internal DC storage traffic' },
      ],
    },
    commonMistakes: [
      { mistake: 'Thinking ARP works across routers to reach remote websites.', whyItHappens: 'Mixing up IP routing with LAN link resolution.', howToAvoid: 'Remember ARP resolves only the next-hop gateway MAC inside your local subnet.' },
      { mistake: 'Ignoring MTU drops inside cloud VPN tunnels.', whyItHappens: 'Small pings pass while large HTTPS uploads hang.', howToAvoid: 'Test Path MTU (`ping -M do -s 1400`) when tunnels hang only on big payloads.' },
    ],
    quiz: [
      { id: 'q1', question: 'What is the role of ARP on a local Ethernet network?', options: ['Assign domain names', 'Map a local IPv4 address to its hardware MAC address', 'Encrypt TLS', 'Block ports'], correctIndex: 1, explanation: 'ARP discovers the local link MAC address needed to build an Ethernet frame.' },
      { id: 'q2', question: 'With 1,500-byte MTU, 20-byte IPv4 header, and 20-byte TCP header, what is max TCP payload per packet?', options: ['1,500 B', '1,480 B', '1,460 B', '1,024 B'], correctIndex: 2, explanation: 'Ethernet MTU is 1,500 bytes. Subtract the 20-byte IPv4 header and 20-byte TCP header to get a 1,460-byte maximum segment size for the TCP payload.' },
    ],
    exercises: [
      {
        id: 'ex-les067-1', title: 'Calculate packet count for a 50 KB image over IPv6',
        prompt: 'Using 1,500 B MTU, 40 B IPv6 header, and 20 B TCP header, compute MSS and packets needed for 50,000 bytes.',
        requirements: ['Subtract both headers cleanly.', 'Round packet count up.'],
        hints: ['MSS = 1,440 B.'],
        evaluationCriteria: ['Accurate 1,440 B MSS and 35 packets.'],
        solution: 'MSS = 1,500 - 40 - 20 = 1,440 B.\nPackets = ceil(50,000 / 1,440) = ceil(34.72) = 35 packets.',
      },
    ],
    interviewConnection: {
      summary: 'Tests whether you trace packets realistically across layers instead of memorizing 7 acronyms.',
      qbankSubjects: ['computer-networking'],
      commonPrompts: ['Difference between MAC and IP address?', 'What does ARP do when you visit an external website?'],
      followUps: ['Why do large HTTPS payloads sometimes hang inside VPNs while small pings succeed?'],
    },
    furtherLearning: [{ title: 'IPv4/IPv6, CIDR Subnetting, DHCP, NAT, Routing and Firewalls', reason: 'Calculate subnets and design private cloud VPCs.', lessonId: 'LES-068' }],
    references: [
      { title: 'RFC 826: Ethernet Address Resolution Protocol (ARP)', url: 'https://datatracker.ietf.org/doc/html/rfc826', kind: 'rfc', note: 'Original protocol specification for ARP.' },
      { title: 'Cloudflare Learning: OSI Model', url: 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/', kind: 'guide', note: 'Practical layer breakdown.' },
    ],
  },
  {
    id: 'LES-068', domainId: 'DOM-10', courseId: 'CRS-16', moduleId: 'MOD-16-01',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-067'], relatedLessonIds: ['LES-069', 'LES-103'],
    prevLessonId: 'LES-067', nextLessonId: 'LES-069', labId: 'cidr-tcp',
    tags: ['ipv4', 'ipv6', 'cidr', 'subnetting', 'dhcp', 'nat', 'firewall'],
    title: 'IPv4/IPv6, CIDR Subnetting, DHCP, NAT, Routing and Firewalls',
    summary: 'Compute IPv4 CIDR subnet sizes and ranges cleanly, understand DHCP leases and NAT translation, and isolate private databases behind stateful firewalls.',
    outcomePreview: 'You will size VPC subnets (e.g., /24 vs /26) without guessing and explain how NAT lets private IPs reach the internet.',
    whyItMatters: 'Every AWS/GCP/Azure VPC and Kubernetes pod network requires sizing non-overlapping CIDR blocks. Picking a /28 accidentally exhausts pod IPs mid-scale!',
    learningObjectives: [
      'Calculate total addresses (2^(32-prefix)) and usable host counts for any IPv4 CIDR block.',
      'Explain DHCP lease assignment and NAT/PAT private-to-public port mapping.',
      'Distinguish private RFC 1918 ranges from routable public IPs and stateful security groups.',
    ],
    prerequisiteReview: [{ concept: 'Binary Bits', recap: 'IPv4 uses 32 bits split into 4 octets (0..255).', lessonId: 'LES-002' }],
    coreExplanation: {
      intuition: 'CIDR prefix `/24` simply locks the first 24 bits as your neighborhood street name and leaves the remaining `32 - 24 = 8` bits as house numbers (`2^8 = 256` addresses).',
      definition: 'CIDR (Classless Inter-Domain Routing) writes IP prefixes as `ip/prefixLen`. DHCP automatically leases local IP, mask, gateway, and DNS. NAT rewrites private RFC 1918 source IP:port tuples to a public IP:port for outbound internet traffic.',
      keyTerms: [
        { term: 'CIDR (/n)', meaning: 'First n bits identify network; remaining (32-n) bits identify hosts (IPv6 uses 128 bits!).' },
        { term: 'RFC 1918 Private Ranges', meaning: '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (not routed on public internet).' },
        { term: 'NAT / PAT', meaning: 'Shares one public IPv4 across thousands of private hosts via unique ephemeral source ports.' },
      ],
      mechanics: [
        'In standard IPv4 subnets, subtract 2 for network + broadcast addresses (AWS VPCs reserve 5 total!).',
        'IPv6 expands address space to 128 bits (3.4e38 addresses), removing IPv4 exhaustion.',
        'Stateful firewalls remember outbound connections so reply packets return automatically without opening broad inbound rules.',
      ],
      internalSteps: [
        'Host bits = 32 - prefix.',
        'Total IPs = 2^(host bits).',
        'Usable hosts = total - 2 (standard) or total - 5 (AWS VPC).',
      ],
      formulasOrRules: ['/24 -> 256 total (254 usable) | /26 -> 64 total (62 usable) | /28 -> 16 total (14 usable)'],
    },
    diagrams: [
      {
        id: 'diag-les068-cidr', kind: 'comparison', title: 'Common IPv4 CIDR sizes for cloud VPCs',
        caption: 'Remember each +1 prefix cuts subnet size in half.',
        explanation: 'Leave generous headroom for Kubernetes rolling updates (new pods start before old pods terminate!).',
        table: {
          headers: ['CIDR', 'Host Bits', 'Total IPs', 'Standard Usable (-2)'],
          rows: [
            ['/16', '16', '65,536', '65,534 (whole VPC)'],
            ['/24', '8', '256', '254 (subnet)'],
            ['/26', '6', '64', '62 (small pool)'],
            ['/28', '4', '16', '14 (tiny)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why 10.0.1.0/26 holds exactly 10.0.1.0..10.0.1.63',
        scenario: 'Splitting a /24 subnet into 4 equal /26 subnets.',
        steps: [
          'Host bits = 32 - 26 = 6 -> 2^6 = 64 addresses per block.',
          'First block starts at .0 and spans 64 addresses: .0 (network) through .63 (broadcast).',
          'Usable host IPs: 10.0.1.1 to 10.0.1.62 (62 hosts).',
        ],
        conclusion: 'Subnet boundaries always fall cleanly on multiples of block size (64).',
      },
    ],
    codeExamples: [
      {
        title: 'IPv4 CIDR block calculator verified in Node.js',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function cidrInfo(prefix) {
  const total = 2 ** (32 - prefix);
  return { prefix: '/' + prefix, total, usableStd: total - 2, usableAws: total - 5 };
}
for (const p of [24, 26, 28]) console.log(cidrInfo(p));`,
        explanation: ['AWS reserves network, router, DNS, future use, and broadcast (5 IPs per subnet).'],
        expectedOutput: `{ prefix: '/24', total: 256, usableStd: 254, usableAws: 251 }
{ prefix: '/26', total: 64, usableStd: 62, usableAws: 59 }
{ prefix: '/28', total: 16, usableStd: 14, usableAws: 11 }`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Subnet sizing and NAT isolation protect real cloud environments.',
      realSystems: [
        { system: 'Cloud VPCs (AWS/GCP/Azure)', howUsed: 'Put load balancers in public subnets and databases inside private subnets with zero public IP.' },
        { system: 'Kubernetes Pod CIDRs', howUsed: 'Assign non-overlapping CIDRs across clusters so peering/VPN routing works without IP clashes.' },
      ],
    },
    tradeoffs: {
      benefits: ['NAT conserves scarce IPv4 addresses and blocks unsolicited inbound internet scans.'],
      costsAndLimits: ['NAT gateways add cloud cost per GB transferred and cap concurrent ports per destination IP!'],
      whenToUse: ['Private RFC 1918 subnets for all backend databases, caches, and internal workers.'],
      whenNotToUse: ['Never assign overlapping VPC CIDRs if you expect to peer or VPN two networks later.'],
      alternatives: [
        { option: 'NAT Gateway', strengths: 'Outbound updates w/o public IP', weaknesses: 'Per-GB egress fee', bestFor: 'Private subnet egress' },
        { option: 'VPC Endpoint / PrivateLink', strengths: 'Bypasses NAT cost & public internet', weaknesses: 'Per-service setup', bestFor: 'Heavy S3/ECR traffic' },
      ],
    },
    commonMistakes: [
      { mistake: 'Sizing VPC subnets tightly (/28) forgetting rolling deploys and AWS reserved 5 IPs.', whyItHappens: 'Counting only steady-state node count.', howToAvoid: 'Use /24 or larger for app/pod subnets to prevent IP exhaustion outages.' },
      { mistake: 'Putting PostgreSQL directly inside a public subnet with 0.0.0.0/0 open.', whyItHappens: 'Quick dev shortcut left enabled.', howToAvoid: 'Isolate databases inside private subnets allowing only app security-group ingress.' },
    ],
    quiz: [
      { id: 'q1', question: 'How many total IPv4 addresses belong to a `/26` subnet?', options: ['16', '32', '64', '128'], correctIndex: 2, explanation: '32 - 26 = 6 host bits -> 2^6 = 64 total addresses (62 usable standard).' },
      { id: 'q2', question: 'How does NAT allow 500 private laptops to share 1 public IPv4 address simultaneously?', options: ['Compresses HTTP', 'Maps each private IP:port to a unique outbound public ephemeral port', 'Uses MACs online', 'Disables TCP'], correctIndex: 1, explanation: 'NAT translation tables track source port tuples so replies route straight back to the exact internal host.' },
    ],
    exercises: [
      {
        id: 'ex-les068-1', title: 'Split 10.0.0.0/24 into two equal subnets',
        prompt: 'Provide the CIDR notation, total count, and usable range for both halves of 10.0.0.0/24.',
        requirements: ['Non-overlapping /25 blocks.'],
        hints: ['Half of 256 = 128 (/25).'],
        evaluationCriteria: ['Exact .0/25 and .128/25 ranges.'],
        solution: 'Half 1: 10.0.0.0/25 (usable 10.0.0.1 to 10.0.0.126, broadcast .127).\nHalf 2: 10.0.0.128/25 (usable 10.0.0.129 to 10.0.0.254, broadcast .255).',
      },
    ],
    interviewConnection: {
      summary: 'Common networking, cloud VPC, and SRE troubleshooting topic.',
      qbankSubjects: ['computer-networking', 'cloud-devops'],
      commonPrompts: ['How many IPs are in a /24 vs /26?', 'How does NAT work and what limits it?'],
      followUps: ['Why do heavy S3 reads through a NAT Gateway surprise teams on AWS bills?'],
    },
    furtherLearning: [{ title: 'How DNS Resolves a Domain Name (Recursive, Authoritative, TTL)', reason: 'Turn human domain names into those IP addresses.', lessonId: 'LES-069' }],
    references: [
      { title: 'RFC 1918: Private Address Allocation', url: 'https://datatracker.ietf.org/doc/html/rfc1918', kind: 'rfc', note: 'Defines 10/8, 172.16/12, and 192.168/16.' },
      { title: 'RFC 4632: CIDR Addressing', url: 'https://datatracker.ietf.org/doc/html/rfc4632', kind: 'rfc', note: 'Official CIDR prefix aggregation spec.' },
    ],
  },
  {
    id: 'LES-069', domainId: 'DOM-10', courseId: 'CRS-16', moduleId: 'MOD-16-01',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-068'], relatedLessonIds: ['LES-070', 'LES-072', 'LES-075'],
    prevLessonId: 'LES-068', nextLessonId: 'LES-070', legacyLessonId: 'life-of-a-web-request', labId: 'networking',
    tags: ['dns', 'recursive', 'authoritative', 'ttl', 'cname', 'anycast'],
    title: 'How DNS Resolves a Domain Name (Recursive, Authoritative, TTL)',
    summary: 'Trace a domain lookup from browser cache through recursive resolver, root, TLD, and authoritative nameservers, including A/AAAA/CNAME/MX records and TTL failover trade-offs.',
    outcomePreview: 'You will trace DNS resolution step by step and plan safe zero-downtime DNS cutovers using TTL lowering.',
    whyItMatters: 'Stale DNS TTL caches delay emergency failovers, misconfigured CNAMEs break apex domains, and DNS outages take down entire cloud platforms even while healthy app servers sit idle.',
    learningObjectives: [
      'Trace stub resolver -> recursive resolver -> root -> TLD -> authoritative nameserver.',
      'Compare A, AAAA, CNAME, MX, and TXT records accurately.',
      'Balance short vs long DNS TTL values for failover speed vs lookup latency/cost.',
    ],
    prerequisiteReview: [{ concept: 'IP Addresses', recap: 'TCP/IP requires numeric IP addresses; DNS translates names to IPs.', lessonId: 'LES-068' }],
    coreExplanation: {
      intuition: 'DNS is a global phonebook run in tiers. You ask your ISP helper (recursive resolver). If it does not remember the answer from recent callers, it asks the top directory (Root) which points to ".com" (TLD), which points to the company own desk (Authoritative) holding the exact IP.',
      definition: 'DNS is a hierarchical, heavily cached distributed directory mapping domain names to resource records over UDP port 53 (or encrypted DoH/DoT). TTL (Time To Live) tells caches how many seconds they may reuse a record before re-querying.',
      keyTerms: [
        { term: 'A / AAAA Record', meaning: 'Maps hostname directly to IPv4 (A) or IPv6 (AAAA) address.' },
        { term: 'CNAME', meaning: 'Alias pointing one hostname to another hostname (cannot coexist with SOA/NS at bare zone apex!).' },
        { term: 'TTL', meaning: 'Cache lifetime in seconds (e.g., 60s for fast failover, 3600s+ for static records).' },
      ],
      mechanics: [
        'Caches exist at multiple hops: browser -> OS stub -> recursive resolver -> corporate firewall.',
        'Lower TTL from 3600s to 60s at least 1 hour BEFORE a planned migration so old caches expire ahead of cutover!',
        'Some clients/ISPs ignore ultra-low TTLs (e.g., 5s) or pin Java JVM DNS cache forever unless configured.',
      ],
      internalSteps: [
        'Browser/OS checks local cache; on miss queries recursive resolver (e.g., 1.1.1.1 / ISP).',
        'Resolver asks Root server -> gets referral to `.com` TLD nameserver.',
        'Resolver asks TLD -> gets referral to authoritative nameserver (e.g., Route 53).',
        'Authoritative server returns A/AAAA IP + TTL; resolver caches and returns to client.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les069-seq', kind: 'sequence', title: 'Cold recursive DNS resolution ladder',
        caption: 'Your laptop sends ONE recursive query; the resolver does the iterative hopping.',
        explanation: 'Subsequent requests hit cache instantly in < 1 ms until TTL expires.',
        messages: [
          { from: 'Laptop', to: 'Resolver', label: 'A api.example.com?' },
          { from: 'Resolver', to: 'Root (.)', label: 'Referral -> .com TLD' },
          { from: 'Resolver', to: 'TLD (.com)', label: 'Referral -> Auth NS' },
          { from: 'Resolver', to: 'Auth NS', label: 'IP 203.0.113.10 (TTL 300)' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Planning a DNS cutover with 1-hour old TTL',
        scenario: 'Current A record has TTL=3600s. You want traffic switched cleanly at 14:00.',
        steps: [
          'At 12:30 (before cutover), lower TTL from 3600s to 60s (leaving old IP unchanged).',
          'Wait >= 3600s so global resolvers adopt the new 60s TTL.',
          'At 14:00, update IP to new server -> traffic flips globally within ~1 to 2 minutes instead of 1 hour.',
        ],
        conclusion: 'Lowering TTL AFTER changing the IP is too late: old caches keep the old IP for the old TTL!',
      },
    ],
    codeExamples: [
      {
        title: 'Safe read-only DNS lookup commands (reference)',
        language: 'bash', runtimeVersion: 'macOS / Linux CLI', dependencies: 'dig or nslookup',
        runCommand: 'dig +trace example.com',
        code: `# Show A records + remaining TTL:
dig example.com A
# Trace full Root -> TLD -> Authoritative delegation chain:
dig +trace example.com
# Query a specific authoritative server directly bypassing cache:
dig @a.iana-servers.net example.com`,
        explanation: ['Output TTL counts down second by second on cached responses.', 'Querying the authoritative server directly confirms your DNS edit propagated before caches expire.'],
        expectedOutput: `example.com. 300 IN A 93.184.215.14 (illustrative cached TTL output)`,
        executionVerified: false,
      },
    ],
    practicalApplication: {
      summary: 'DNS drives global load steering, blue-green migrations, and zero-downtime failovers.',
      realSystems: [
        { system: 'Cloudflare / Route 53 GeoDNS & Anycast', howUsed: 'Return nearest healthy region PoP IP per client location.' },
        { system: 'Email Auth (MX + TXT SPF/DKIM)', howUsed: 'Route mail servers and verify domain sender authenticity.' },
      ],
    },
    tradeoffs: {
      benefits: ['Decouples human names from changing server IPs with massive global caching.'],
      costsAndLimits: ['Long TTLs slow emergency failover; ultra-short TTLs increase lookup latency and DNS query bills.'],
      whenToUse: ['60s to 300s TTL for active APIs/failover targets; 1h+ for stable static endpoints.'],
      whenNotToUse: ['Never rely on DNS alone for instant 1-second failover (use Anycast / L4 load balancers).'],
      alternatives: [
        { option: 'DNS failover', strengths: 'Works across regions/clouds', weaknesses: 'Minutes lag due to client caches', bestFor: 'Region DR steering' },
        { option: 'Anycast BGP / LB', strengths: 'Fast seconds-level reroute', weaknesses: 'Requires edge infrastructure', bestFor: 'Global CDNs & edge APIs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Lowering TTL at the exact same moment you switch the IP address.', whyItHappens: 'Forgetting resolvers cached the OLD record with the OLD long TTL.', howToAvoid: 'Lower TTL >= 1 full old TTL window before changing the IP.' },
      { mistake: 'Assuming a CNAME works at the bare zone apex (example.com).', whyItHappens: 'DNS forbids CNAME coexisting with SOA/NS apex records.', howToAvoid: 'Use ALIAS/ANAME/flattening provided by modern DNS hosts.' },
    ],
    quiz: [
      { id: 'q1', question: 'If a DNS record has TTL = 3600s and you change its IP at noon, when do existing cached resolvers reliably see the new IP?', options: ['Instantly in 1 second', 'Up to 1 hour later as cached entries expire', 'Never', 'After 24 hours always'], correctIndex: 1, explanation: 'Lower TTL well in advance of planned cutovers so caches refresh quickly.' },
      { id: 'q2', question: 'Which DNS record maps a domain to an IPv6 address?', options: ['A', 'AAAA', 'MX', 'TXT'], correctIndex: 1, explanation: 'A maps IPv4 (32-bit); AAAA maps IPv6 (128-bit = 4x wider).' },
    ],
    exercises: [
      {
        id: 'ex-les069-1', title: 'Identify DNS records for a SaaS launch',
        prompt: 'Assign the right record type (A, AAAA, CNAME, MX, TXT) for: (1) mail delivery, (2) www alias pointing to CDN hostname, (3) domain ownership verification token, (4) IPv4 load balancer IP.',
        requirements: ['Match all 4 record types accurately.'],
        hints: ['Mail = MX; verification = TXT.'],
        evaluationCriteria: ['4/4 exact record types.'],
        solution: '1) MX, 2) CNAME, 3) TXT, 4) A.',
      },
    ],
    interviewConnection: {
      summary: 'Mandatory opening stage of "What happens when you type a URL into a browser?"',
      qbankSubjects: ['computer-networking', 'high-level-design'],
      commonPrompts: ['Trace DNS resolution step by step.', 'Why do DNS changes not propagate instantly?'],
      followUps: ['Why cannot you put a standard CNAME on the bare root domain?'],
    },
    furtherLearning: [{ title: 'TCP Connection Establishment, Reliability, Flow and Congestion Control', reason: 'Open a reliable stream to that resolved IP.', lessonId: 'LES-070' }],
    references: [
      { title: 'RFC 1035: Domain Names Implementation', url: 'https://datatracker.ietf.org/doc/html/rfc1035', kind: 'rfc', note: 'Core DNS wire format and resolution rules.' },
      { title: 'Cloudflare Learning: What is DNS?', url: 'https://www.cloudflare.com/learning/dns/what-is-dns/', kind: 'guide', note: 'Clear visual walkthrough of recursive vs authoritative lookup.' },
    ],
  },
  {
    id: 'LES-070', domainId: 'DOM-10', courseId: 'CRS-16', moduleId: 'MOD-16-02',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 65, status: 'published',
    contentVersion: '1.1.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-068'], relatedLessonIds: ['LES-071', 'LES-072'],
    prevLessonId: 'LES-069', nextLessonId: 'LES-071', legacyLessonId: 'life-of-a-web-request', labId: 'cidr-tcp',
    tags: ['tcp', 'handshake', 'time-wait', 'flow-control', 'congestion-control', 'hol'],
    title: 'TCP Connection Establishment, Reliability, Flow and Congestion Control',
    summary: 'Walk through the 3-way handshake, sequence/ACK retransmission, flow control (rwnd) vs congestion control (cwnd), head-of-line blocking, and TIME_WAIT.',
    outcomePreview: 'You will explain why TCP needs 3 packets to start, why packet loss crushes HTTP/2 speed, and how connection reuse removes handshake RTTs.',
    whyItMatters: 'Opening a brand-new TCP connection on every API call wastes round trips and exhausts ephemeral ports via TIME_WAIT. Understanding TCP explains real mobile latency spikes.',
    learningObjectives: [
      'Trace SYN, SYN-ACK, and ACK messages with sequence and acknowledgement numbers.',
      'Distinguish flow control (protecting slow receiver rwnd) from congestion control (protecting shared network cwnd).',
      'Explain why TIME_WAIT prevents delayed duplicate packets from corrupting a reused port.',
    ],
    prerequisiteReview: [{ concept: 'IP Packets & MTU', recap: 'IP delivers best-effort packets that can drop, duplicate, or reorder.', lessonId: 'LES-067' }],
    coreExplanation: {
      intuition: 'TCP turns unreliable postcard mail (IP) into a guaranteed numbered book delivery: both sides confirm their starting page numbers (3-way handshake), resend any missing page, slow down if the friend desk fills up (flow control), and slow down if highways jam (congestion control).',
      definition: 'TCP provides a reliable, ordered, byte-stream connection between (srcIP, srcPort, dstIP, dstPort). Reliability uses sequence numbers, ACKs, and retransmission timers; flow control advertises receiver window (rwnd); congestion control scales sender window (cwnd) via slow start, AIMD, Cubic, or BBR.',
      keyTerms: [
        { term: '3-Way Handshake', meaning: 'SYN -> SYN-ACK -> ACK synchronizes initial sequence numbers (costs 1 RTT before payload).' },
        { term: 'Flow vs Congestion Control', meaning: 'rwnd prevents overwhelming the receiver; cwnd prevents overwhelming intermediate routers.' },
        { term: 'Head-of-Line (HoL) Blocking', meaning: 'One dropped TCP packet freezes delivery of all later buffered bytes until retransmitted.' },
        { term: 'TIME_WAIT (2*MSL)', meaning: 'Holds closed socket briefly (~60s) so stray delayed packets do not corrupt a new connection reusing the same port.' },
      ],
      mechanics: [
        'TCP turns unreliable IP packets into an ordered byte stream. Sequence numbers and acknowledgements detect loss. The sender retransmits missing bytes. One lost packet stalls later bytes on that connection until the gap is filled. That stall is head-of-line blocking.',
        'The 3-way handshake costs one round trip before application data. Connection reuse and pooling avoid paying that cost on every request.',
        'Flow control uses the receiver window so a fast sender does not overwhelm a slow reader. Congestion control uses the congestion window so the sender does not overwhelm the network. These are different limits.',
        'Opening connections without keep-alive pays TCP handshake plus TLS on every request and can pile up TIME_WAIT sockets.',
        'Bandwidth-delay product, bandwidth times RTT, is the number of unacked bytes needed to fill a long fast path.',
      ],
      internalSteps: [
        'Client sends SYN (seq=x) -> server replies SYN-ACK (seq=y, ack=x+1) -> client sends ACK (ack=y+1).',
        'Bytes flow tracked by cumulative ACK numbers; missing gap triggers fast retransmit (3 dup ACKs) or timeout.',
        'Close exchanges FIN/ACK both ways; active closer enters TIME_WAIT briefly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les070-seq', kind: 'sequence', title: 'TCP 3-way handshake establishing both sequence numbers',
        caption: 'Adds exactly 1 full Round-Trip Time (RTT) before first HTTP bytes flow.',
        explanation: 'Both sides confirm they can send AND receive before transferring application payloads.',
        messages: [
          { from: 'Client', to: 'Server', label: 'SYN (seq=100)' },
          { from: 'Server', to: 'Client', label: 'SYN-ACK (seq=300, ack=101)' },
          { from: 'Client', to: 'Server', label: 'ACK (ack=301)' },
          { from: 'Client', to: 'Server', label: 'Data bytes (seq=101..)' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Computing Bandwidth-Delay Product (BDP) for a cross-ocean 1 Gbps link',
        scenario: '1 Gbps link (125 MB/s) with 80 ms RTT (0.08 s).',
        steps: [
          'BDP = 125 MB/s * 0.08 s = 10 MB of data in flight!',
          'If TCP window caps at 64 KB, throughput throttles to 64 KB / 0.08 s = 0.8 MB/s (< 1% of the link!).',
          'TCP Window Scaling unlocks multi-megabyte receive windows so the fast pipe stays full.',
        ],
        conclusion: 'Long-distance high-speed transfers require large receive/congestion windows matching BDP.',
      },
    ],
    codeExamples: [
      {
        title: 'Bandwidth-Delay Product (BDP) calculator verified in Node.js',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function bdpBytes(mbps, rttMs) {
  const bytesPerSec = (mbps * 1_000_000) / 8;
  return Math.round(bytesPerSec * (rttMs / 1000));
}
const bdp = bdpBytes(1000, 80);
console.log('1 Gbps @ 80ms BDP:', (bdp / 1_000_000).toFixed(2), 'MB');`,
        explanation: ['Converts megabits/s to bytes/s (/8) and ms to seconds (/1000).'],
        expectedOutput: `1 Gbps @ 80ms BDP: 10.00 MB`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'TCP tuning underpins reverse proxies, database pools, and mobile performance.',
      realSystems: [
        { system: 'HTTP Keep-Alive & DB Pools', howUsed: 'Reuse established TCP connections across thousands of requests to eliminate handshake RTTs and TIME_WAIT churn.' },
        { system: 'BBR Congestion Control (Google/YouTube)', howUsed: 'Estimates bottleneck bandwidth and min RTT directly instead of shrinking window aggressively on random buffer loss.' },
      ],
    },
    tradeoffs: {
      benefits: ['Guaranteed ordered byte stream with automatic loss recovery and fair congestion backoff.'],
      costsAndLimits: ['1 RTT handshake overhead and head-of-line blocking under packet loss (motivates QUIC/HTTP3).'],
      whenToUse: ['HTTP/1.1-2, SQL databases, SSH, payments, reliable streams.'],
      whenNotToUse: ['Real-time VoIP/gaming where waiting to retransmit a stale 200ms-old frame ruins interactivity.'],
      alternatives: [
        { option: 'TCP', strengths: 'Universal, reliable, ordered', weaknesses: 'HoL blocking & 1 RTT start', bestFor: 'APIs, DBs, file transfers' },
        { option: 'UDP / QUIC', strengths: 'Zero HoL across streams, 0/1 RTT', weaknesses: 'Firewall/UDP quirks rarely', bestFor: 'HTTP/3, VoIP, gaming' },
      ],
    },
    commonMistakes: [
      { mistake: 'Confusing flow control with congestion control.', whyItHappens: 'Both throttle send rate.', howToAvoid: 'Flow = receiver buffer (rwnd); Congestion = network routers (cwnd). Actual window = min(rwnd, cwnd).' },
      { mistake: 'Creating a brand-new HTTP/DB TCP socket inside every request handler.', whyItHappens: 'Forgetting client connection reuse.', howToAvoid: 'Always share a single pooled HTTP agent / DB pool.' },
    ],
    quiz: [
      { id: 'q1', question: 'What is the purpose of TCP TIME_WAIT state after closing a connection?', options: ['Encrypt remaining data', 'Prevent delayed stray packets from corrupting a new connection reusing the same IP:port tuple', 'Speed up DNS', 'Flush SSD'], correctIndex: 1, explanation: 'Waiting 2*MSL lets stale packets drain off the network safely.' },
      { id: 'q2', question: 'TCP sender caps in-flight unacked bytes to which expression?', options: ['rwnd + cwnd', 'min(rwnd, cwnd)', 'max(rwnd, cwnd)', 'rwnd / cwnd'], correctIndex: 1, explanation: 'Sender must never overwhelm EITHER the receiver (rwnd) OR the network path (cwnd).' },
    ],
    exercises: [
      {
        id: 'ex-les070-1', title: 'Compare handshake RTTs for unpooled vs pooled API calls',
        prompt: 'A mobile client (RTT = 60 ms) makes 5 sequential HTTPS requests. Estimate extra handshake time if it opens a new TCP+TLS 1.3 connection every call vs reusing 1 keep-alive connection.',
        requirements: ['Count 2 RTTs (1 TCP + 1 TLS 1.3) per cold connection.'],
        hints: ['5 cold = 10 RTTs vs 1 cold = 2 RTTs (saves 8 RTTs).'],
        evaluationCriteria: ['Accurate 600 ms vs 120 ms handshake overhead.'],
        solution: '5 cold connections: 5 * 2 * 60 ms = 600 ms wasted solely on handshakes.\n1 reused keep-alive connection: 2 * 60 ms = 120 ms (saves 480 ms!).',
      },
    ],
    interviewConnection: {
      summary: 'One of the single most common systems & networking interview questions.',
      qbankSubjects: ['computer-networking'],
      commonPrompts: ['Explain TCP 3-way handshake.', 'Flow control vs congestion control?', 'What causes TIME_WAIT exhaustion?'],
      followUps: ['How does TCP head-of-line blocking motivate HTTP/3 QUIC?'],
    },
    furtherLearning: [{ title: 'UDP, QUIC Basics and Network Socket Programming', reason: 'Complete CRS-16 with UDP, QUIC, and epoll C10K scaling.', lessonId: 'LES-071' }],
    references: [
      { title: 'RFC 9293: Transmission Control Protocol (TCP)', url: 'https://datatracker.ietf.org/doc/html/rfc9293', kind: 'rfc', note: 'Current consolidated IETF TCP specification.' },
      { title: 'High Performance Browser Networking (TCP Chapter)', url: 'https://hpbn.co/building-blocks-of-tcp/', kind: 'book', note: 'Free authoritative book on handshakes, slow start, and BDP.' },
    ],
  },
  {
    id: 'LES-071', domainId: 'DOM-10', courseId: 'CRS-16', moduleId: 'MOD-16-02',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.1.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-070'], relatedLessonIds: ['LES-072', 'LES-073'],
    prevLessonId: 'LES-070', nextLessonId: 'LES-072',
    tags: ['udp', 'quic', 'sockets', 'epoll', 'c10k', 'non-blocking-io'],
    title: 'UDP, QUIC Basics and Network Socket Programming',
    summary: 'Compare connectionless UDP and modern encrypted QUIC against TCP, and trace how non-blocking epoll/kqueue sockets let one server hold 100,000 idle connections.',
    outcomePreview: 'You will pick TCP vs UDP vs QUIC accurately and explain how event-loop servers solve the C10K problem.',
    whyItMatters: 'Understanding UDP explains live video/gaming, QUIC explains HTTP/3 speed on flaky mobile networks, and epoll explains why Node, Nginx, and Go hold massive concurrency cheaply.',
    learningObjectives: [
      'Compare TCP, UDP, and QUIC across reliability, ordering, handshake RTT, and HoL blocking.',
      'Trace the server socket lifecycle: socket -> bind -> listen -> accept -> read/write -> close.',
      'Explain how epoll/kqueue multiplexing avoids spawning 1 OS thread per idle socket.',
    ],
    prerequisiteReview: [{ concept: 'TCP Head-of-Line Blocking', recap: 'TCP stalls every byte behind one dropped packet.', lessonId: 'LES-070' }],
    coreExplanation: {
      intuition: 'TCP is a registered letter signed in order. UDP is shouting quick score updates across a room: ultra-fast, tiny 8-byte header, zero guarantees if one shout drops. QUIC puts smart independent lanes + encryption right on top of UDP so one dropped lane never blocks the others.',
      definition: 'UDP sends minimal connectionless datagrams with no handshake or ordering. QUIC (RFC 9000) layers encrypted, multiplexed, independently reliable streams over UDP. Non-blocking I/O with epoll (Linux) / kqueue (macOS) asks the kernel "which of my 50,000 sockets has bytes ready RIGHT NOW?"',
      keyTerms: [
        { term: 'UDP', meaning: 'Minimal 8-byte header datagram transport: zero handshake, zero retransmit, zero ordering.' },
        { term: 'QUIC', meaning: 'Modern transport over UDP combining TLS 1.3 + connection migration (Wi-Fi -> 5G) + independent streams.' },
        { term: 'epoll / kqueue', meaning: 'Kernel readiness notification APIs enabling O(ready sockets) event loops (C10K+ solution).' },
      ],
      mechanics: [
        'TCP gives a reliable ordered byte stream. UDP sends independent datagrams with a small header and no handshake, retransmission, or ordering. Applications use UDP when a late packet is less useful than a fresh one, such as live audio or game positions.',
        'QUIC runs over UDP and adds encryption, independent streams, and connection migration. HTTP/3 uses QUIC. Keep HTTP/2 over TCP as a fallback because some networks still interfere with UDP 443.',
        'QUIC identifies connections by Connection ID instead of the 4-tuple IP and port, so a phone can change networks without restarting the session.',
        'A thread per connection does not scale to tens of thousands of idle sockets. epoll on Linux and kqueue on macOS wake the event loop only for sockets that are ready.',
      ],
      internalSteps: [
        'Server calls socket() -> bind(:443) -> listen().',
        'Registers listening FD with epoll/kqueue.',
        'Loop calls epoll_wait(): wakes ONLY for sockets with incoming bytes/connections.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les071-cmp', kind: 'comparison', title: 'TCP vs UDP vs QUIC',
        caption: 'QUIC keeps reliability where needed while fixing TCP handshake and HoL flaws.',
        explanation: 'HTTP/3 runs strictly on top of QUIC.',
        table: {
          headers: ['Trait', 'TCP', 'UDP', 'QUIC (HTTP/3)'],
          rows: [
            ['Connection Setup', '1 RTT (+ TLS 1 RTT)', '0 RTT (none)', '1 RTT (TLS built-in) / 0-RTT'],
            ['Per-Stream HoL Blocking', 'Yes (whole byte stream)', 'N/A', 'Eliminated across streams'],
            ['Network Migration', 'Breaks on IP change', 'Stateless', 'Seamless (Connection ID)'],
            ['Typical Use', 'HTTP/1-2, DBs, SSH', 'DNS, VoIP, gaming', 'HTTP/3, modern mobile APIs'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why switching Wi-Fi -> 5G breaks TCP downloads yet survives QUIC',
        scenario: 'A user walks out of a cafe mid-video download; phone IP changes from 192.168.1.5 to 172.20.4.9.',
        steps: [
          'TCP identifies the connection by (clientIP, clientPort, serverIP, serverPort) -> IP change kills the connection instantly.',
          'QUIC tags packets with a persistent cryptographic Connection ID -> server recognizes the exact session on the new IP with zero drop!',
        ],
        conclusion: 'Connection ID decoupling makes mobile handoffs seamless.',
      },
    ],
    codeExamples: [
      {
        title: 'Loopback UDP datagram send and receive in Node.js',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (built-in node:dgram)',
        runCommand: 'node example.mjs',
        code: `import dgram from 'node:dgram';

const server = dgram.createSocket('udp4');
const client = dgram.createSocket('udp4');

server.on('message', (msg) => {
  console.log('received datagram:', msg.toString());
  client.close();
  server.close();
});

server.bind(0, '127.0.0.1', () => {
  const { port } = server.address();
  client.send('ping-udp', port, '127.0.0.1');
});`,
        explanation: ['Notice zero handshake / listen / accept calls: UDP sends independent datagrams immediately.', 'bind(0) picks an ephemeral free loopback port safely inside tests.'],
        expectedOutput: `received datagram: ping-udp`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Non-blocking sockets and QUIC drive modern web gateways and real-time platforms.',
      realSystems: [
        { system: 'Nginx / Envoy / Node.js', howUsed: 'Use epoll/kqueue readiness loops to serve tens of thousands of concurrent keep-alive sockets cheaply.' },
        { system: 'Discord / Zoom / Multiplayer Games', howUsed: 'Transmit live audio/position frames over UDP so late packets are skipped instead of freezing current frames.' },
      ],
    },
    tradeoffs: {
      benefits: ['Ultra-low latency for UDP; no HoL blocking and seamless Wi-Fi->5G migration for QUIC; massive C10K concurrency with epoll.'],
      costsAndLimits: ['Raw UDP provides zero ordering/congestion safety (must implement carefully or use QUIC/WebRTC); some strict corporate firewalls still throttle UDP 443.'],
      whenToUse: ['UDP for real-time loss-tolerant media; QUIC/HTTP3 with TCP fallback for modern web clients.'],
      whenNotToUse: ['Never invent custom ad-hoc reliable delivery on bare UDP when TCP or QUIC already exists.'],
      alternatives: [
        { option: 'Thread-per-conn', strengths: 'Simple linear blocking code', weaknesses: 'High RAM/switch cost > 10k conns', bestFor: 'Small internal tools' },
        { option: 'epoll / async loop', strengths: 'Handles 100k+ idle sockets', weaknesses: 'Must never block loop with sync CPU', bestFor: 'Gateways, chat, APIs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Saying "UDP is unreliable so nobody uses it seriously."', whyItHappens: 'Forgetting DNS, DHCP, VoIP, gaming, and HTTP/3 QUIC all run over UDP.', howToAvoid: 'Pick transport based on whether old dropped data matters more than fresh latency.' },
      { mistake: 'Dropping HTTP/2 TCP support entirely when enabling HTTP/3.', whyItHappens: 'Assuming all corporate networks pass UDP 443.', howToAvoid: 'Always keep HTTP/2 over TCP as automatic fallback.' },
    ],
    quiz: [
      { id: 'q1', question: 'How does QUIC keep a session alive when a phone switches from Wi-Fi to 5G?', options: ['It pins the session to the original client IP and port', 'Identifies connections via cryptographic Connection IDs independent of source IP', 'It falls back to a new TCP handshake and reuses the old TLS ticket only', 'It keeps the UDP socket bound to the previous radio interface'], correctIndex: 1, explanation: 'Connection IDs survive client IP/port changes without restarting the handshake.' },
      { id: 'q2', question: 'Why did epoll/kqueue solve the C10K concurrency problem?', options: ['They assign one kernel thread to every open socket', 'Notifies a small event-loop thread pool only about ready sockets instead of spawning 10k OS threads', 'They replace the need to track socket readiness in user space', 'They keep every idle connection on a blocking accept loop'], correctIndex: 1, explanation: 'Avoids allocating thousands of thread stacks and constant kernel context switches.' },
    ],
    exercises: [
      {
        id: 'ex-les071-1', title: 'Select TCP, UDP, or QUIC for 4 apps',
        prompt: 'Choose best transport for: (1) bank wire API, (2) live multiplayer player position, (3) mobile web app on lossy 5G, (4) SSH terminal.',
        requirements: ['Justify loss tolerance and ordering for each.'],
        hints: ['Stale coordinates should drop; money/SSH need exact order.'],
        evaluationCriteria: ['Accurate transport selection with rationale.'],
        solution: '1) Bank API: TCP (strict reliability/ordering).\n2) Game positions: UDP (freshness beats old dropped frames).\n3) Mobile web: QUIC/HTTP3 (+ TCP fallback for zero HoL & migration).\n4) SSH: TCP (ordered reliable bytes).',
      },
    ],
    interviewConnection: {
      summary: 'Connects networking straight into Node/Nginx/Go concurrency architecture.',
      qbankSubjects: ['computer-networking', 'web-backend'],
      commonPrompts: ['TCP vs UDP vs QUIC?', 'How does Nginx handle 50,000 concurrent connections with few threads?'],
      followUps: ['Why keep TCP fallback alongside HTTP/3?'],
    },
    furtherLearning: [{ title: 'TLS 1.3 Handshake, Certificates and HTTP/1.1 vs HTTP/2 vs HTTP/3', reason: 'Enter CRS-17 Application Protocols, Load Balancing & CDNs!', lessonId: 'LES-072' }],
    references: [
      { title: 'RFC 9000: QUIC Transport Protocol', url: 'https://datatracker.ietf.org/doc/html/rfc9000', kind: 'rfc', note: 'Official IETF specification defining QUIC streams and migration.' },
      { title: 'Linux man-pages: epoll(7)', url: 'https://man7.org/linux/man-pages/man7/epoll.7.html', kind: 'doc', note: 'Kernel documentation for scalable I/O event notification.' },
    ],
  },
];
