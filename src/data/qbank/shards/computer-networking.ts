import type { QBankQuestion } from '@/domain/qbank-schema';

export const COMPUTER_NETWORKING_QUESTIONS: QBankQuestion[] = [
  {
    id: 'net-0001',
    slug: 'tcp-vs-udp-tradeoffs',
    title: 'TCP vs UDP and When to Pick Each',
    prompt: 'What are the key differences between TCP and UDP, and why do video calls and DNS still prefer UDP?',
    subject: 'computer-networking',
    topic: 'TCP and UDP',
    subtopic: 'Transport Protocols',
    difficulty: 'beginner',
    questionType: 'comparison',
    requiredKnowledge: ['IP packets', 'Ports'],
    companies: ['cisco', 'cloudflare', 'google', 'netflix', 'meta', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'TCP provides a reliable, ordered, connection-oriented byte stream with retransmissions and congestion control. UDP sends lightweight, independent datagrams with no handshake, no ordering guarantee, and no automatic retries, delivering lower latency when occasional loss is acceptable.',
      simpleExplanation: 'TCP is like tracked certified mail: both sides confirm delivery, missing pages get resent, and everything is read in exact page order. UDP is like tossing postcards across the street: fast and cheap, with no waiting to confirm whether one postcard blew away.',
      technicalExplanation: 'TCP adds a 20-byte minimum header (sequence numbers, ACK numbers, window size, flags), a 1-RTT 3-way handshake (`SYN`, `SYN-ACK`, `ACK`), flow control, and congestion control (CUBIC/BBR). UDP uses an 8-byte header with ports, length, and checksum. In live video calls, waiting 200 ms to retransmit a dropped video frame ruins real-time conversation; dropping the old frame and playing the next frame immediately keeps audio and video smooth.',
      realWorldExample: 'HTTPS (HTTP/1.1 and HTTP/2) uses TCP for reliable document transfer. DNS queries fit in one small UDP datagram for minimal round-trip overhead. HTTP/3 builds custom reliability, encryption, and independent streams on top of UDP using QUIC.',
      comparison: {
        labelA: 'TCP',
        labelB: 'UDP',
        rows: [
          { dimension: 'Connection setup', optionA: '3-way handshake (1 RTT)', optionB: 'Connectionless (0 RTT)' },
          { dimension: 'Reliability', optionA: 'Guaranteed order and retries', optionB: 'Best-effort delivery' },
          { dimension: 'Header size', optionA: '20 bytes minimum', optionB: '8 bytes fixed' },
          { dimension: 'Typical uses', optionA: 'Web (HTTP/2), SQL, SSH', optionB: 'DNS, WebRTC, gaming, QUIC' },
        ],
      },
      commonMistakes: [
        'Claiming TCP delivers separate messages with preserved boundaries (TCP is a raw byte stream; apps must frame messages using lengths or delimiters).',
        'Assuming HTTP/3 uses unreliable data just because QUIC runs over UDP (QUIC adds selective reliability per stream).',
      ],
      edgeCases: [
        'When a DNS response exceeds UDP size limits (for example large DNSSEC payloads), DNS automatically retries over TCP.',
      ],
      interviewReadyAnswer: 'TCP sets up a connection and guarantees ordered, reliable byte delivery with congestion control, making it ideal for APIs and databases. UDP skips handshakes and retries for minimal latency and header size, fitting DNS, live audio/video, gaming ticks, and QUIC.',
      followUps: [
        {
          question: 'Why does TCP not preserve message boundaries?',
          answer: 'Two `send("hello")` calls may arrive as one `recv("hellohello")` or split as `"hel"` and `"lo"`. Protocols must frame messages with a newline, JSON boundary, or 4-byte length prefix.',
        },
        {
          question: 'How does QUIC improve over TCP for HTTP/3?',
          answer: 'QUIC runs over UDP, merges TLS 1.3 into connection setup (1 RTT total or 0 RTT resume), supports connection migration across Wi-Fi to cellular, and stops one dropped packet from stalling unrelated streams.',
        },
      ],
      relatedLessonIds: ['life-of-a-web-request'],
      relatedQuestionIds: ['net-0002'],
      references: [],
    },
  },
  {
    id: 'net-0002',
    slug: 'dns-resolution-step-by-step',
    title: 'How DNS Resolution Works Step by Step',
    prompt: 'Trace what happens step by step when you type `api.example.com` into a browser for the very first time.',
    subject: 'computer-networking',
    topic: 'DNS',
    subtopic: 'Recursive Resolution',
    difficulty: 'beginner',
    questionType: 'technical_explanation',
    requiredKnowledge: ['IP addresses', 'Caching'],
    companies: ['cloudflare', 'google', 'amazon', 'cisco', 'yahoo'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    diagramMermaid: `sequenceDiagram
  participant B as Browser
  participant R as Recursive Resolver
  participant Root as Root Server (.)
  participant TLD as TLD Server (.com)
  participant Auth as Authoritative (example.com)
  B->>R: Query api.example.com
  R->>Root: Where is .com?
  Root-->>R: Referral to .com TLD
  R->>TLD: Where is example.com?
  TLD-->>R: Referral to Auth NS
  R->>Auth: IP of api.example.com?
  Auth-->>R: 203.0.113.10 (TTL 300s)
  R-->>B: 203.0.113.10`,
    diagramCaption: 'Full cold recursive DNS resolution from browser miss to authoritative IP reply.',
    answer: {
      directAnswer: 'When local browser and OS caches miss, your device asks a recursive DNS resolver. That resolver walks the hierarchy from Root servers to the `.com` TLD server to `example.com` authoritative nameservers, returns the IP address, and caches it for the record TTL duration.',
      simpleExplanation: 'DNS is the phonebook of the internet. First you check your own pocket notebook (browser/OS cache). If missing, you call a helpful operator (recursive resolver). The operator asks the national directory where `.com` lives, asks `.com` where `example.com` lives, gets the exact phone number, saves a copy, and tells you.',
      technicalExplanation: 'Records carry Time-To-Live (TTL) values in seconds telling caches how long the answer stays valid. `A` records map names to IPv4, `AAAA` to IPv6, and `CNAME` aliases one hostname to another. Large CDNs serve dynamic geo-routed answers or Anycast IPs so users reach the nearest healthy point of presence.',
      stepByStep: [
        'Browser checks its internal DNS cache, then OS cache and `/etc/hosts`.',
        'Miss sends a UDP query (port 53) to the configured recursive resolver (ISP, 1.1.1.1, or 8.8.8.8).',
        'Resolver checks its cache. On miss, queries a Root nameserver (`.`), which returns referrals to `.com` TLD servers.',
        'Resolver queries the `.com` TLD server, which returns authoritative nameservers for `example.com`.',
        'Resolver queries the authoritative nameserver for `api.example.com` and receives the `A`/`AAAA` IP plus TTL.',
        'Resolver caches the answer and returns the IP to your browser to open the TCP/QUIC connection.',
      ],
      realWorldExample: 'During a cloud region outage, teams update DNS records to fail over traffic to a backup region. Clients honoring long TTLs (like 3600 seconds) stay pinned to the dead region for up to an hour.',
      commonMistakes: [
        'Assuming setting DNS TTL to 0 seconds forces every client worldwide to switch IPs instantly (some ISPs and runtime pools ignore tiny TTLs).',
        'Forgetting that DNS resolution happens over unencrypted UDP by default unless DoH (DNS over HTTPS) or DoT is enabled.',
      ],
      edgeCases: [
        'DNS amplification DDoS attacks spoof small UDP queries to open resolvers to bounce far larger replies toward a victim IP.',
      ],
      interviewReadyAnswer: 'After checking browser and OS caches, a recursive resolver queries a Root server, follows the referral to the `.com` TLD server, then queries the domain authoritative nameserver to obtain the `A`/`AAAA` IP record and cache it for its TTL duration.',
      followUps: [
        {
          question: 'Why does DNS failover behave worse than Anycast or an L4 load balancer failover?',
          answer: 'DNS relies on external caches and OS/client resolvers that hold stale IPs until TTL expires, taking minutes to drain. Anycast BGP withdraws unhealthy PoPs in seconds without waiting on client DNS caches.',
        },
        {
          question: 'What is the difference between a CNAME record and an ALIAS/ANAME record?',
          answer: 'Standard DNS forbids placing a CNAME at the zone apex (`example.com`) alongside NS/MX records. ALIAS/ANAME resolves the target behind the scenes at the authoritative DNS provider and returns standard `A`/`AAAA` records cleanly.',
        },
      ],
      relatedLessonIds: ['life-of-a-web-request'],
      relatedQuestionIds: ['net-0001'],
      references: [],
    },
  },
  {
    id: 'net-0003',
    slug: 'http2-vs-http3-head-of-line-blocking',
    title: 'HTTP/2 vs HTTP/3 and Head-of-Line Blocking',
    prompt: 'HTTP/2 already multiplexes many requests over one connection. What real problem remained that forced the creation of HTTP/3?',
    subject: 'computer-networking',
    topic: 'HTTP Versions',
    subtopic: 'QUIC and HoL Blocking',
    difficulty: 'intermediate',
    questionType: 'comparison',
    requiredKnowledge: ['TCP', 'HTTP/2 multiplexing', 'Packet loss'],
    companies: ['cloudflare', 'google', 'meta', 'netflix', 'apple'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 96,
    answer: {
      directAnswer: 'HTTP/2 solved HTTP-layer head-of-line blocking, yet all streams still ride inside one shared TCP connection. If a single packet drops on a lossy network, TCP stalls *every* stream until that packet is retransmitted. HTTP/3 uses QUIC over UDP so packet loss delays only the affected stream.',
      simpleExplanation: 'Imagine a single conveyor belt carrying boxes for ten different customers. If one box falls off, TCP stops the entire belt until the fallen box is replaced. HTTP/3 gives each customer their own independent lane inside the same tunnel so one stumble does not freeze everyone else.',
      technicalExplanation: 'HTTP/2 multiplexes binary frames across streams over a single TCP byte stream. At the transport layer, TCP must deliver bytes strictly in sequence order to user space, hiding later frames belonging to healthy streams behind one missing segment. QUIC moves stream framing, congestion control, and TLS 1.3 into user-space UDP datagrams. Each stream maintains independent ordering, removing cross-stream blocking and enabling 1-RTT cold setup plus connection-ID migration when switching Wi-Fi to 5G.',
      realWorldExample: 'Mobile shoppers loading product pages with 30 images and API calls over unstable 4G experience noticeably smoother tail latency on HTTP/3 when packet loss rises above 1 to 2 percent.',
      comparison: {
        labelA: 'HTTP/2 (over TCP)',
        labelB: 'HTTP/3 (over QUIC/UDP)',
        rows: [
          { dimension: 'Transport', optionA: 'TCP', optionB: 'UDP with QUIC' },
          { dimension: 'Cross-stream loss stall', optionA: 'Yes (shared TCP queue)', optionB: 'No (per-stream recovery)' },
          { dimension: 'Cold handshake', optionA: 'TCP + TLS 1.3 (2 RTT)', optionB: 'Merged (1 RTT, 0-RTT resume)' },
          { dimension: 'Wi-Fi to cellular switch', optionA: 'Breaks IP:port socket', optionB: 'Survives via Connection ID' },
        ],
      },
      commonMistakes: [
        'Saying HTTP/2 has zero head-of-line blocking (it fixed application HoL, not TCP transport HoL).',
        'Forgetting that corporate firewalls occasionally block UDP port 443, requiring graceful HTTP/2 fallback via `Alt-Svc`.',
      ],
      edgeCases: [
        'On ultra-clean datacenter networks with 0.001 percent packet loss, HTTP/2 and HTTP/3 perform similarly, and kernel-offloaded TCP can even use slightly less CPU than user-space QUIC.',
      ],
      interviewReadyAnswer: 'HTTP/2 multiplexes streams inside one TCP connection, so a single dropped packet stalls all streams waiting for TCP in-order delivery. HTTP/3 runs QUIC over UDP with independent per-stream ordering, faster 1-RTT handshake (merged with TLS 1.3), and connection migration across IP changes.',
      followUps: [
        {
          question: 'How does a browser discover that a server supports HTTP/3?',
          answer: 'The initial HTTPS response over HTTP/1.1 or HTTP/2 includes an `Alt-Svc: h3=":443"` header (or DNS HTTPS SVCB record), prompting subsequent requests to upgrade transparently to QUIC.',
        },
        {
          question: 'What is the replay security risk of TLS 1.3 / QUIC 0-RTT resumption?',
          answer: 'Early 0-RTT data can be captured and replayed by a network attacker. Only strictly idempotent read requests (like safe GETs) should ever be sent in 0-RTT, never state-changing POST payments.',
        },
      ],
      relatedLessonIds: ['life-of-a-web-request'],
      relatedQuestionIds: ['net-0001'],
      references: [],
    },
  },
  {
    id: 'net-0004',
    slug: 'tls-13-handshake-and-certificates',
    title: 'How TLS 1.3 Secures HTTPS in 1 Round Trip',
    prompt: 'How does TLS 1.3 verify server identity, negotiate symmetric encryption keys, and why does it avoid encrypting the entire session with RSA?',
    subject: 'computer-networking',
    topic: 'TLS and PKI',
    subtopic: 'TLS 1.3 Handshake',
    difficulty: 'intermediate',
    questionType: 'technical_explanation',
    requiredKnowledge: ['Symmetric vs asymmetric encryption', 'Certificates'],
    companies: ['cloudflare', 'apple', 'stripe', 'google', 'cisco'],
    provenance: 'commonly_reported',
    sources: [],
    status: 'published',
    qualityScore: 95,
    answer: {
      directAnswer: 'TLS 1.3 uses asymmetric cryptography (certificate signatures + ephemeral Diffie-Hellman key exchange) only once during the handshake to authenticate the server and derive a shared secret. All actual HTTP data is then encrypted with fast symmetric ciphers such as AES-GCM or ChaCha20-Poly1305.',
      simpleExplanation: 'Asymmetric keys act like a sealed meeting where two strangers verify ID badges and agree on a secret lockbox code. Once both know the code, they swap messages using fast symmetric encryption instead of mailing heavy locked safes back and forth.',
      technicalExplanation: 'In TLS 1.3, the client sends its Diffie-Hellman key share right inside `ClientHello` alongside cipher preferences and SNI hostname. The server responds in a single RTT with its key share, X.509 certificate chain signed by a trusted Certificate Authority (CA), and a `CertificateVerify` signature proving it holds the matching private key. Both sides derive ephemeral session keys independently using ECDHE, providing Perfect Forward Secrecy (PFS): leaking the server long-term private key later cannot decrypt past captured traffic.',
      stepByStep: [
        'Client sends ClientHello with supported TLS 1.3 ciphers, SNI hostname, and ephemeral ECDHE key share.',
        'Server selects cipher, sends ServerHello with its key share, certificate chain, signature, and Finished MAC.',
        'Client verifies certificate chain against OS/browser trusted root CAs and checks hostname + expiration.',
        'Both sides derive identical symmetric session keys and exchange encrypted HTTP data in the very next flight.',
      ],
      realWorldExample: 'Every modern HTTPS API uses SNI so a single Cloudflare or AWS load balancer IP can host thousands of customer domains while presenting the right TLS certificate for each hostname.',
      commonMistakes: [
        'Thinking the server certificate private key itself encrypts every HTTP response body.',
        'Forgetting automated certificate renewal (ACME / Let Encrypt), causing sudden production outages when certs expire.',
      ],
      edgeCases: [
        'Internal microservices with mutual TLS (mTLS) require both server AND client to present verified certificates, blocking unauthorized lateral movement inside clusters.',
      ],
      interviewReadyAnswer: 'TLS 1.3 finishes authentication and ephemeral ECDHE key exchange in 1 RTT by sending key shares inside ClientHello. Once the client verifies the CA-signed certificate chain, both sides switch to fast symmetric AES-GCM or ChaCha20 encryption with forward secrecy.',
      followUps: [
        {
          question: 'What is Perfect Forward Secrecy (PFS) and why does TLS 1.3 mandate it?',
          answer: 'PFS ensures every session uses fresh ephemeral Diffie-Hellman keys discarded afterward. Even if an attacker steals the server private certificate key years later, recorded traffic cannot be decrypted retroactively.',
        },
        {
          question: 'Why does ChaCha20-Poly1305 often beat AES-GCM on older mobile devices?',
          answer: 'Servers and newer phones have dedicated AES-NI hardware instructions making AES extremely fast; devices without hardware AES achieve much faster, constant-time software encryption with ChaCha20.',
        },
      ],
      relatedLessonIds: ['life-of-a-web-request'],
      relatedQuestionIds: ['net-0003'],
      references: [],
    },
  },
];
