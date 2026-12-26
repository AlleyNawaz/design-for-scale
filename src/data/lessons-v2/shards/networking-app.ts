import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const NETWORKING_APP_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-072', domainId: 'DOM-10', courseId: 'CRS-17', moduleId: 'MOD-17-01',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 65, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-070', 'LES-071'], relatedLessonIds: ['LES-073', 'LES-074'],
    prevLessonId: 'LES-071', nextLessonId: 'LES-073', legacyLessonId: 'life-of-a-web-request', labId: 'networking',
    tags: ['tls', 'https', 'http2', 'http3', 'certificates', 'sni'],
    title: 'TLS 1.3 Handshake, Certificates and HTTP/1.1 vs HTTP/2 vs HTTP/3',
    summary: 'Trace TLS 1.3 1-RTT asymmetric key exchange to symmetric AEAD encryption, verify X.509 certificate chains, and compare HTTP/1.1, HTTP/2, and HTTP/3 multiplexing.',
    outcomePreview: 'You will explain why HTTPS uses both asymmetric and symmetric crypto AND trace exact request timing using curl.',
    whyItMatters: 'Expired TLS certs trigger sudden site-wide outages, and mixing up HTTP/1.1 connection limits with HTTP/2 multiplexing leads to obsolete bundling myths.',
    learningObjectives: [
      'Explain why TLS uses asymmetric crypto only for handshake auth/key exchange and fast symmetric AEAD for bulk traffic.',
      'Trace TLS 1.3 1-RTT handshake including SNI and Certificate Authority chain validation.',
      'Compare HTTP/1.1 keep-alive, HTTP/2 TCP multiplexing, and HTTP/3 QUIC stream isolation.',
    ],
    prerequisiteReview: [{ concept: 'TCP & QUIC', recap: 'HTTP/1.1 and HTTP/2 ride TCP; HTTP/3 rides encrypted QUIC over UDP.', lessonId: 'LES-071' }],
    coreExplanation: {
      intuition: 'Imagine locking valuables with a stranger: first you verify their ID badge signed by a trusted city authority (CA certificate) and agree privately on a fast shared padlock code (ECDHE key exchange). Once both hold the code, you send all boxes rapidly using that fast symmetric lock.',
      definition: 'TLS 1.3 authenticates servers via X.509 certificates signed by trusted CAs, negotiates an ephemeral shared secret (forward secrecy) in just 1 RTT, and encrypts HTTP traffic with AEAD (AES-GCM / ChaCha20-Poly1305). HTTP/2 multiplexes concurrent requests over 1 TCP connection; HTTP/3 runs those streams independently over QUIC.',
      keyTerms: [
        { term: 'Forward Secrecy', meaning: 'Ephemeral session keys mean stealing a server private key later cannot decrypt recorded past traffic.' },
        { term: 'SNI (Server Name Indication)', meaning: 'Hostname sent early in ClientHello so one IP/LB picks the matching site TLS certificate.' },
        { term: 'Multiplexing', meaning: 'Interleaving many logical HTTP request/response streams concurrently over a single connection.' },
      ],
      mechanics: [
        'Asymmetric crypto is ~100x+ slower than symmetric AES-GCM, so TLS switches immediately after handshake.',
        'HTTP/2 solved browser-level head-of-line blocking (6-socket cap) yet still suffers TCP-level HoL blocking on packet loss.',
        'HTTP/3 removes TCP-level HoL completely because streams live inside separate QUIC frames.',
      ],
      internalSteps: [
        'ClientHello sends supported cipher suites, SNI hostname, and ephemeral ECDHE key share.',
        'ServerHello returns chosen cipher, server key share, X.509 cert chain, and signature proof.',
        'Client verifies cert signature against OS/browser CA trust store + hostname + expiry date.',
        'Both derive matching symmetric session keys and stream encrypted HTTP frames.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les072-http', kind: 'comparison', title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3',
        caption: 'Each major version attacked the remaining latency bottleneck of the prior era.',
        explanation: 'Use HTTP/2+ between browsers and CDNs/load balancers; keep TLS automated via ACME (Let’s Encrypt).',
        table: {
          headers: ['Version', 'Transport', 'Multiplexing', 'TCP HoL Blocking?'],
          rows: [
            ['HTTP/1.1', 'TCP', 'No (~6 parallel conns)', 'Yes (app & TCP)'],
            ['HTTP/2', 'TCP', 'Yes (binary frames)', 'Yes (on dropped packet)'],
            ['HTTP/3', 'QUIC (UDP)', 'Yes (independent streams)', 'No!'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Diagnosing why a single request took 420 ms via curl timing',
        scenario: 'Cold API call breakdown: DNS 20 ms, TCP 60 ms, TLS 65 ms, Server TTFB 270 ms, Download 5 ms.',
        steps: [
          'Network setup (DNS + TCP + TLS) cost 145 ms total.',
          'Server processing (TTFB minus connect) cost 270 ms: the largest slice!',
          'Pooling keeps subsequent requests down to ~270 ms; optimizing SQL/cache attacks the true bottleneck.',
        ],
        conclusion: 'Measure each phase separately before guessing whether latency is network or backend.',
      },
    ],
    codeExamples: [
      {
        title: 'Timing DNS, TCP, TLS, and TTFB stages with curl (reference)',
        language: 'bash', runtimeVersion: 'curl 8+ (macOS / Linux)', dependencies: 'curl',
        runCommand: 'curl -sS -o /dev/null -w "dns:%{time_namelookup} tcp:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\\n" https://example.com',
        code: `curl -sS -o /dev/null \\
  -w "dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s total:%{time_total}s\\n" \\
  https://example.com`,
        explanation: ['Outputs cumulative timestamps separating DNS, TCP, TLS, and backend response wait clearly.', 'Zero payload printed (-o /dev/null) keeping output clean for scripts.'],
        expectedOutput: `dns:0.018s tcp:0.042s tls:0.095s ttfb:0.132s total:0.134s (illustrative timings)`,
        executionVerified: false,
      },
    ],
    practicalApplication: {
      summary: 'TLS termination and HTTP/2+ power modern secure web platforms.',
      realSystems: [
        { system: 'Let’s Encrypt / ACME Automation', howUsed: 'Automatically rotates 90-day X.509 certificates before expiry, preventing human-error outages.' },
        { system: 'Edge Reverse Proxies (Cloudflare / Envoy)', howUsed: 'Terminate client TLS 1.3 / HTTP/3 at the edge and pool long-lived connections back to origin.' },
      ],
    },
    tradeoffs: {
      benefits: ['Encryption, integrity, server authenticity, and dramatic round-trip savings on TLS 1.3 + HTTP/2+.'],
      costsAndLimits: ['Certificate rotation failures take down entire sites instantaneously if unmonitored.'],
      whenToUse: ['HTTPS / TLS 1.3 everywhere (even internal service-to-service traffic via mTLS where sensitive).'],
      whenNotToUse: ['Never disable certificate verification (`rejectUnauthorized: false`) in production code!'],
      alternatives: [
        { option: 'HTTP/2 over TLS 1.3', strengths: 'Universal compatibility, fast', weaknesses: 'Single-TCP HoL on lossy links', bestFor: 'APIs & general web' },
        { option: 'HTTP/3 over QUIC', strengths: 'Best mobile loss resilience', weaknesses: 'UDP firewall fallback needed', bestFor: 'Global consumer apps' },
      ],
    },
    commonMistakes: [
      { mistake: 'Fixing TLS errors by setting `NODE_TLS_REJECT_UNAUTHORIZED=0` or `verify=False`.', whyItHappens: 'Silencing self-signed dev errors and shipping to prod.', howToAvoid: 'Disabling verification destroys HTTPS security completely (MITM attack!). Install proper CA certs.' },
      { mistake: 'Forgetting to monitor TLS certificate expiry dates.', whyItHappens: 'Manual annual renewals get missed.', howToAvoid: 'Automate ACME renewal AND alert if expiry < 14 days.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why does TLS switch from asymmetric cryptography to symmetric cryptography after the handshake?', options: ['Symmetric hides IP addresses', 'Symmetric AEAD encryption is orders of magnitude faster for bulk data transfer', 'Asymmetric fails on HTTP/2', 'Browsers ban RSA'], correctIndex: 1, explanation: 'Asymmetric handles auth/key agreement; symmetric handles bulk payload encryption cheaply.' },
      { id: 'q2', question: 'What is the purpose of SNI in a TLS ClientHello?', options: ['Compresses HTML', 'Tells a shared-IP server which domain certificate to present before decrypting HTTP', 'Assigns IPv6', 'Replaces DNS'], correctIndex: 1, explanation: 'Multiple HTTPS domains share one IP; SNI lets the server pick the right cert immediately.' },
    ],
    exercises: [
      {
        id: 'ex-les072-1', title: 'Isolate bottleneck from curl timing',
        prompt: 'Given `dns:0.01s tcp:0.05s tls:0.10s ttfb:1.85s`, which exact stage took 1.75 seconds and what 2 subsystems should you inspect first?',
        requirements: ['Subtract tls from ttfb accurately.', 'List concrete server-side suspects.'],
        hints: ['time_starttransfer is cumulative!'],
        evaluationCriteria: ['Identifies 1.75s backend TTFB, not DNS/TLS.'],
        solution: 'ttfb (1.85s) - tls (0.10s) = 1.75s waiting on server response. Inspect backend SQL queries/locks and downstream API timeouts first (DNS and TLS combined took only 0.10s).',
      },
    ],
    interviewConnection: {
      summary: 'Essential core stage of URL-to-browser and API security interviews.',
      qbankSubjects: ['computer-networking', 'security'],
      commonPrompts: ['Walk through the TLS 1.3 handshake.', 'Compare HTTP/1.1 vs HTTP/2 vs HTTP/3.'],
      followUps: ['What does Forward Secrecy protect against?'],
    },
    furtherLearning: [{ title: 'Long Polling, Server-Sent Events (SSE) and WebSockets', reason: 'Push real-time updates after HTTP connection setup.', lessonId: 'LES-073' }],
    references: [
      { title: 'RFC 8446: TLS 1.3', url: 'https://datatracker.ietf.org/doc/html/rfc8446', kind: 'rfc', note: 'Official TLS 1.3 1-RTT handshake specification.' },
      { title: 'MDN: Evolution of HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP', kind: 'doc', note: 'Clear comparison from HTTP/1.1 to HTTP/3.' },
    ],
  },
  {
    id: 'LES-073', domainId: 'DOM-10', courseId: 'CRS-17', moduleId: 'MOD-17-01',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 50, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-072'], relatedLessonIds: ['LES-074', 'LES-071'],
    prevLessonId: 'LES-072', nextLessonId: 'LES-074',
    tags: ['websockets', 'sse', 'long-polling', 'real-time', 'streaming'],
    title: 'Long Polling, Server-Sent Events (SSE) and WebSockets',
    summary: 'Pick the simplest real-time transport that fits: short polling, long polling, Server-Sent Events (SSE), or bidirectional WebSockets, with heartbeat and reconnect rules.',
    outcomePreview: 'You will stop reaching for WebSockets blindly on 1-way feeds like LLM token streaming or live notifications.',
    whyItMatters: 'WebSockets add stateful proxy headaches, custom reconnection, and cross-pod pub/sub routing. When updates flow strictly server-to-client, SSE works effortlessly over plain HTTP.',
    learningObjectives: [
      'Compare short polling, long polling, SSE, and WebSockets on directionality and proxy friendliness.',
      'Select SSE cleanly for 1-way streaming (AI tokens, dashboards, notifications).',
      'Plan heartbeats, jittered reconnect backoff, and pub/sub routing for scaled WebSockets.',
    ],
    prerequisiteReview: [{ concept: 'HTTP & Multiplexing', recap: 'HTTP/2 lets SSE multiplex cleanly without hitting old 6-connection caps.', lessonId: 'LES-072' }],
    coreExplanation: {
      intuition: 'Short polling is repeatedly asking "any news yet?" every 2 seconds. Long polling is staying on the phone until news happens, then calling right back. SSE is tuning into a 1-way radio broadcast. WebSockets are a live 2-way walkie-talkie.',
      definition: 'SSE keeps one standard HTTP response open (`text/event-stream`) pushing UTF-8 events server->client with built-in auto-reconnect (`Last-Event-ID`). WebSockets upgrade an HTTP/1.1 connection to a full-duplex binary/text framed TCP tunnel.',
      keyTerms: [
        { term: 'SSE', meaning: '1-way server-to-client stream over plain HTTP with native browser EventSource reconnect.' },
        { term: 'WebSocket', meaning: '2-way full-duplex framed socket initiated via HTTP Upgrade: websocket.' },
        { term: 'Backoff + Jitter', meaning: 'Randomizing reconnect delay prevents a thundering herd crashing servers after a restart.' },
      ],
      mechanics: [
        'Because WebSockets keep persistent state on ONE specific server pod, scaling horizontally requires a shared pub/sub bus (Redis Pub/Sub / Kafka) so Pod A delivers messages to users connected on Pod B.',
        'Always send periodic ping/pong heartbeats (e.g., 25s) so silent NAT routers/proxies do not drop idle connections.',
      ],
      internalSteps: [
        'SSE client opens GET with Accept: text/event-stream.',
        'Server sets Content-Type: text/event-stream, flushes `data: ...\\n\\n` frames without closing.',
        'If dropped, client sends Last-Event-ID header to resume cleanly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les073-cmp', kind: 'comparison', title: 'Real-time transport chooser',
        caption: 'Use the simplest transport matching actual message direction.',
        explanation: 'Chat and multiplayer editing justify WebSockets; AI token streaming and notifications usually thrive on SSE.',
        table: {
          headers: ['Transport', 'Direction', 'Reconnect', 'Best Fit'],
          rows: [
            ['Short Polling', 'Client asks every N s', 'Trivial', 'Rare low-traffic status checks'],
            ['Long Polling', 'Server holds till ready', 'Loop', 'Legacy firewall environments'],
            ['SSE', '1-way Server -> Client', 'Built-in + Last-Event-ID', 'AI token streaming, alerts, feeds'],
            ['WebSockets', '2-way full-duplex', 'Manual + jitter', 'Chat, Google Docs, gaming'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Avoiding a reconnect storm after a deploy restarts 100k WebSocket clients',
        scenario: 'Load balancer drops 100,000 idle sockets simultaneously during failover.',
        steps: [
          'Naive `setTimeout(connect, 1000)`: ALL 100,000 clients smash `/ws` at the exact same 1-second mark -> instant crash loop!',
          'Jittered backoff: `delay = Math.min(30000, 1000 * 2**attempt) * (0.5 + Math.random())` spreads reconnects smoothly over time.',
        ],
        conclusion: 'Every persistent transport needs jittered exponential reconnect backoff.',
      },
    ],
    codeExamples: [
      {
        title: 'Formatting standard SSE frames and Last-Event-ID verified in Node.js',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function formatSseEvent({ id, event, data }) {
  return \`id: \${id}\\nevent: \${event}\\ndata: \${JSON.stringify(data)}\\n\\n\`;
}
console.log(formatSseEvent({ id: 42, event: 'token', data: { text: 'Hello' } }).trimEnd());`,
        explanation: ['Blank line (`\\n\\n`) terminates every SSE message frame strictly per spec.', 'JSON stringifying `data` handles embedded newlines safely.'],
        expectedOutput: `id: 42
event: token
data: {"text":"Hello"}`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Choosing SSE vs WebSockets keeps real-time systems drastically simpler to scale.',
      realSystems: [
        { system: 'LLM Token Streaming (ChatGPT / Gemini APIs)', howUsed: 'Send prompt via normal HTTP POST and stream generated tokens back via SSE.' },
        { system: 'WhatsApp / Slack Chat Gateways', howUsed: 'Maintain persistent bidirectional WebSockets backed by distributed session registries and pub/sub.' },
      ],
    },
    tradeoffs: {
      benefits: ['SSE works cleanly with standard HTTP auth, proxies, load balancers, and CDNs; WebSockets carry tiny frame overhead for fast 2-way chat.'],
      costsAndLimits: ['WebSockets require stateful connection management, heartbeats, and pub/sub fanout across pods.'],
      whenToUse: ['SSE for 1-way server push; WebSockets for frequent low-latency 2-way traffic.'],
      whenNotToUse: ['Do not deploy WebSockets when a simple 30-second fetch or SSE stream meets UX needs.'],
      alternatives: [
        { option: 'SSE', strengths: 'Plain HTTP, auto-reconnect, simple', weaknesses: 'Server->Client only, UTF-8 text', bestFor: 'AI streaming, live logs, alerts' },
        { option: 'WebSockets', strengths: 'Low-overhead 2-way & binary', weaknesses: 'Stateful scaling complexity', bestFor: 'Chat, collaborative canvas, games' },
      ],
    },
    commonMistakes: [
      { mistake: 'Forgetting periodic heartbeats on long-lived SSE/WS sockets.', whyItHappens: 'Silent NAT/proxy idle timeouts kill quiet connections invisibly.', howToAvoid: 'Send ping/comment (`: keepalive\\n\\n`) every 20 to 30 seconds.' },
      { mistake: 'Omitting jitter on client reconnect loops.', whyItHappens: 'Synchronized restarts cause self-DDoS reconnect storms.', howToAvoid: 'Always randomize reconnect delay with capped exponential backoff.' },
    ],
    quiz: [
      { id: 'q1', question: 'Why do most LLM chat APIs stream generated tokens using SSE instead of WebSockets?', options: ['WebSockets block JSON', 'Token streaming is 1-way server->client, so SSE works effortlessly over plain HTTP with auto-reconnect', 'SSE runs on UDP', 'WebSockets cannot use TLS'], correctIndex: 1, explanation: 'Use WebSockets only when you genuinely need low-latency bidirectional frames.' },
      { id: 'q2', question: 'What prevents 100,000 disconnected clients from crashing the server on simultaneous reconnect?', options: ['Shorter timeouts', 'Capped exponential backoff with random jitter', 'Disabling TLS', 'Using GET'], correctIndex: 1, explanation: 'Jitter spreads reconnect spikes smoothly across seconds instead of one synchronized burst.' },
    ],
    exercises: [
      {
        id: 'ex-les073-1', title: 'Select real-time transport for 4 features',
        prompt: 'Pick Short Poll, SSE, or WebSocket for: (1) AI streaming response, (2) collaborative whiteboard cursors, (3) nightly backup job status page, (4) live sports score ticker.',
        requirements: ['Justify directionality and message rate.'],
        hints: ['Check 1-way vs 2-way and update frequency.'],
        evaluationCriteria: ['Accurate transport selection across all 4.'],
        solution: '1) AI streaming: SSE.\n2) Whiteboard cursors: WebSocket (frequent 2-way).\n3) Backup status: Short polling (tiny frequency).\n4) Score ticker: SSE (1-way push).',
      },
    ],
    interviewConnection: {
      summary: 'Common backend and real-time system-design trade-off question.',
      qbankSubjects: ['web-backend', 'high-level-design'],
      commonPrompts: ['SSE vs WebSockets vs Long Polling?', 'How do you scale WebSockets across 20 backend pods?'],
      followUps: ['How does Redis Pub/Sub route a message when Alice connects to Pod A and Bob to Pod B?'],
    },
    furtherLearning: [{ title: 'Proxies, Reverse Proxies, L4 vs L7 Load Balancing and Health Checks', reason: 'Distribute traffic reliably across healthy backend pods.', lessonId: 'LES-074' }],
    references: [
      { title: 'MDN: Using Server-Sent Events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events', kind: 'doc', note: 'Complete browser EventSource and framing reference.' },
      { title: 'RFC 6455: The WebSocket Protocol', url: 'https://datatracker.ietf.org/doc/html/rfc6455', kind: 'rfc', note: 'Official WebSocket upgrade and framing spec.' },
    ],
  },
  {
    id: 'LES-074', domainId: 'DOM-10', courseId: 'CRS-17', moduleId: 'MOD-17-02',
    lessonType: 'system-design', difficulty: 'Intermediate', estimatedMinutes: 60, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-072'], relatedLessonIds: ['LES-075', 'LES-080'],
    prevLessonId: 'LES-073', nextLessonId: 'LES-075', legacyLessonId: 'load-balancing-scaling', labId: 'load-balancing',
    tags: ['proxy', 'reverse-proxy', 'load-balancer', 'l4', 'l7', 'health-check'],
    title: 'Proxies, Reverse Proxies, L4 vs L7 Load Balancing and Health Checks',
    summary: 'Distinguish forward vs reverse proxies, choose L4 packet routing vs L7 HTTP-aware balancing, pick Least Connections over Round Robin under skewed latency, and drain safely.',
    outcomePreview: 'You will prevent overloaded slow servers from absorbing traffic blindly and configure shallow vs deep health checks safely.',
    whyItMatters: 'Horizontal scaling fails immediately if one degraded pod keeps catching 33% of traffic or if a single database blip marks ALL pods unhealthy simultaneously (restart cascade!).',
    learningObjectives: [
      'Distinguish forward proxies (acting for clients) from reverse proxies (shielding origin servers).',
      'Compare L4 (IP/port) vs L7 (URL/headers/TLS) load balancing trade-offs.',
      'Select Round Robin vs Least Connections vs Weighted routing and design safe readiness probes.',
    ],
    prerequisiteReview: [{ concept: 'TCP & TLS', recap: 'L4 sees TCP packets; L7 terminates TLS and reads HTTP routes/headers.', lessonId: 'LES-072' }],
    coreExplanation: {
      intuition: 'Round Robin hands every customer to the next cashier in turn: even if Cashier #2 is stuck fixing a jammed scanner. Least Connections sends the next customer to whichever cashier currently has the shortest active line.',
      definition: 'A forward proxy hides/filters outbound clients; a reverse proxy/load balancer terminates inbound client requests and distributes them across healthy backend pools. L4 routes solely on IP:port; L7 parses HTTP headers, cookies, and URL paths.',
      keyTerms: [
        { term: 'L4 vs L7 LB', meaning: 'L4 forwards TCP/UDP packets blindly (ultra-fast); L7 terminates TLS to route by `/api` vs `/static`.' },
        { term: 'Least Connections', meaning: 'Sends next request to backend with fewest in-flight requests (excels when request times vary!).' },
        { term: 'Connection Draining', meaning: 'Stops new traffic to a deploying node while letting existing requests complete cleanly.' },
      ],
      mechanics: [
        'Shallow `/livez` checks only that the event loop is alive; readiness `/readyz` checks whether this pod should take traffic.',
        'Danger: NEVER fail `/livez` just because a shared database blipped: Kubernetes will restart EVERY healthy pod at once causing total outage!',
        'A load balancer spreads requests across healthy backends. Layer 4 balancers forward TCP or UDP connections. Layer 7 balancers can route on HTTP path, host, or header. Health checks must match the traffic the balancer actually sends.',
      ],
      internalSteps: [
        'Client terminates TLS at L7 reverse proxy / LB.',
        'LB checks healthy pool from readiness probes + passive error tracking.',
        'Selects upstream using Least Connections / Round Robin / Weighted rule and forwards over pooled keep-alive.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les074-l4l7', kind: 'comparison', title: 'L4 vs L7 Load Balancing',
        caption: 'Most large architectures layer ultra-fast L4 edge balancers in front of flexible L7 proxies.',
        explanation: 'L7 enables path routing, canary splits, rate limiting, and TLS termination.',
        table: {
          headers: ['Trait', 'Layer 4 (Transport)', 'Layer 7 (Application)'],
          rows: [
            ['Inspects', 'IP & TCP/UDP port only', 'HTTP path, headers, cookies, TLS'],
            ['Speed / CPU', 'Very fast (minimal parse)', 'Slightly higher CPU (TLS + parse)'],
            ['Features', 'Raw TCP balancing, low latency', 'Canary %, `/api` routing, WAF, auth'],
            ['Examples', 'AWS NLB, IPVS', 'AWS ALB, Nginx, Envoy, HAProxy'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why Round Robin starves fast pods behind one degraded slow pod',
        scenario: 'Pod A handles requests in 10 ms; Pod B has noisy-neighbor GC stalls taking 500 ms.',
        steps: [
          'Round Robin sends 50% of traffic straight into struggling Pod B -> 50% of users experience 500 ms+ pain and Pod B queue explodes!',
          'Least Connections (or EWMA latency routing) naturally piles minimal work onto slow Pod B while healthy Pod A drains requests rapidly.',
        ],
        conclusion: 'Prefer Least Connections (or peak-EWMA) whenever request durations vary or servers degrade asymmetrically.',
      },
    ],
    codeExamples: [
      {
        title: 'Comparing Round Robin vs Least Connections routing selection',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function pickLeastConn(pods) {
  return pods.reduce((best, p) => (p.healthy && p.active < best.active ? p : best), { active: Infinity, healthy: false, name: 'none' });
}
const pool = [
  { name: 'pod-a', healthy: true, active: 2 },
  { name: 'pod-b-slow', healthy: true, active: 19 },
  { name: 'pod-c-dead', healthy: false, active: 0 },
];
console.log('routed to:', pickLeastConn(pool).name);`,
        explanation: ['Skips unhealthy pod-c even though its active count is 0.', 'Avoids overloaded pod-b-slow cleanly.'],
        expectedOutput: `routed to: pod-a`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Load balancers provide zero-downtime deploys, fault isolation, and traffic shaping.',
      realSystems: [
        { system: 'Cloud Edge (ALB/NLB + Envoy)', howUsed: 'Pair NLB L4 multi-AZ static IPs with Envoy/ALB L7 path routing and canary weights.' },
        { system: 'Health Probe Separation', howUsed: 'Keep `/livez` DB-free to prevent cascading fleet restarts during downstream blips.' },
      ],
    },
    tradeoffs: {
      benefits: ['Eliminates single-server SPOFs and enables rolling deploys seamlessly.'],
      costsAndLimits: ['The load balancer itself must run redundant multi-AZ pairs so it is not the new single point of failure!'],
      whenToUse: ['Behind any horizontally scaled stateless API or multi-AZ deployment.'],
      whenNotToUse: ['Avoid sticky sessions if stateless JWT/Redis sessions let ANY pod serve ANY user.'],
      alternatives: [
        { option: 'Round Robin', strengths: 'Dead simple', weaknesses: 'Blind to slow pods', bestFor: 'Uniform tiny requests' },
        { option: 'Least Connections', strengths: 'Adapts to slow/heterogeneous pods', weaknesses: 'Tracks active counter', bestFor: 'Mixed-cost APIs & SSR' },
      ],
    },
    commonMistakes: [
      { mistake: 'Pointing `/livez` (liveness) at PostgreSQL or Redis.', whyItHappens: 'Assuming "unhealthy DB = restart app".', howToAvoid: 'Keep liveness local-only; put dependency checks only inside `/readyz` (and still degrade carefully).' },
      { mistake: 'Skipping backend redundancy for the load balancer itself.', whyItHappens: 'Drawing a single "LB" box as magical HA.', howToAvoid: 'Use managed multi-AZ LBs or active-active VRRP/Anycast pairs.' },
    ],
    quiz: [
      { id: 'q1', question: 'Which routing policy adapts better when one backend pod slows down sharply?', options: ['Strict Round Robin', 'Least Connections', 'Random without health check', 'Static IP hash'], correctIndex: 1, explanation: 'Slow pods accumulate more active in-flight connections, so Least Connections steers new traffic to fast peers.' },
      { id: 'q2', question: 'What happens if every pod `/livez` liveness probe fails during a 10-second database blip?', options: ['Faster recovery', 'Orchestrator restarts ALL pods simultaneously, turning a blip into a total outage', 'SQL speeds up', 'Nothing'], correctIndex: 1, explanation: 'Keep liveness checks independent of shared external dependencies.' },
    ],
    exercises: [
      {
        id: 'ex-les074-1', title: 'Choose L4 vs L7 for 3 routes',
        prompt: 'Select L4 or L7 LB for: (1) routing `/v1/payments` and `/static` to different pools, (2) raw PostgreSQL TCP passthrough, (3) sending 5% header-flagged beta traffic to canary.',
        requirements: ['Justify based on header/path visibility.'],
        hints: ['TCP passthrough = L4; HTTP headers/paths = L7.'],
        evaluationCriteria: ['3/3 accurate selections.'],
        solution: '1) L7 (inspects HTTP path).\n2) L4 (opaque TCP DB protocol, ultra-low latency).\n3) L7 (inspects HTTP header & weights).',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency core block across every HLD and SRE interview.',
      qbankSubjects: ['high-level-design', 'computer-networking', 'sre'],
      commonPrompts: ['L4 vs L7 load balancer?', 'Why might Least Connections beat Round Robin?', 'Liveness vs readiness probe?'],
      followUps: ['How do you prevent the load balancer itself from being a SPOF?'],
    },
    furtherLearning: [{ title: 'CDNs, Edge Caching, Packet Loss and Network Troubleshooting', reason: 'Complete CRS-17 and the entire CS Foundation Programme!', lessonId: 'LES-075' }],
    references: [
      { title: 'HAProxy Load Balancing Algorithms', url: 'https://docs.haproxy.org/2.8/configuration.html#4-balance', kind: 'doc', note: 'Reference for roundrobin, leastconn, and hash policies.' },
      { title: 'Kubernetes Docs: Liveness & Readiness Probes', url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/', kind: 'doc', note: 'Official guidance preventing cascading restarts.' },
    ],
  },
  {
    id: 'LES-075', domainId: 'DOM-10', courseId: 'CRS-17', moduleId: 'MOD-17-02',
    lessonType: 'networking', difficulty: 'Intermediate', estimatedMinutes: 55, status: 'published',
    contentVersion: '1.0.0', lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-074'], relatedLessonIds: ['LES-080', 'LES-104'],
    prevLessonId: 'LES-074', nextLessonId: null,
    tags: ['cdn', 'edge-caching', 'cache-control', 'etag', 'traceroute', 'mtr'],
    title: 'CDNs, Edge Caching, Packet Loss and Network Troubleshooting',
    summary: 'Cut global TTFB dramatically with CDN Points of Presence and safe Cache-Control headers, protect origins with origin shields, and isolate hops with ping, mtr, and traceroute.',
    outcomePreview: 'You will configure immutable vs private Cache-Control headers without leaking user data and diagnose packet loss across network hops.',
    whyItMatters: 'Serving hashed static bundles or images straight from a single origin wastes bandwidth and adds 150 ms+ ocean RTTs. Worse, caching personalized private API JSON at a shared CDN leaks one user data to strangers!',
    learningObjectives: [
      'Write safe `Cache-Control` headers for immutable versioned assets vs dynamic private user APIs.',
      'Explain how content-hashed filenames (`app.a8f31c.js`) solve cache invalidation permanently.',
      'Distinguish transient ICMP rate-limiting on intermediate routers from real end-to-end packet loss in traceroute/mtr.',
    ],
    prerequisiteReview: [{ concept: 'DNS & L7 Proxies', recap: 'Anycast/GeoDNS steers clients to the nearest healthy CDN edge PoP.', lessonId: 'LES-074' }],
    coreExplanation: {
      intuition: 'A CDN places mini neighborhood libraries around the world (edge PoPs). Instead of mailing every popular photo from one central warehouse across an ocean, nearby readers grab it instantly from their local branch.',
      definition: 'A Content Delivery Network caches HTTP responses at geographically distributed PoPs governed by `Cache-Control`, `ETag`, and `Vary` headers. An Origin Shield consolidates misses from many PoPs into one tier before hitting your origin server.',
      keyTerms: [
        { term: 'Cache-Control: immutable', meaning: 'Content-hashed asset never changes at that URL -> safe to cache 1 year (`max-age=31536000, immutable`).' },
        { term: 'Cache-Control: private, no-store', meaning: 'Sensitive user-specific payload: shared CDNs MUST NEVER cache or serve to others.' },
        { term: 'Origin Shield', meaning: 'Central intermediate cache collapsing simultaneous cold misses across 100 edge PoPs into 1 origin fetch.' },
      ],
      mechanics: [
        'Content-hashed filenames (`index-CmD1xzDC.css`) turn cache invalidation from a slow global purge into an instant URL swap!',
        'In `mtr`/`traceroute`, 50% loss on hop 4 ONLY with 0% loss at final destination hop 12 is harmless ICMP rate-limiting: NOT a broken router!',
      ],
      internalSteps: [
        'Browser sends GET to nearest CDN PoP via Anycast/GeoDNS.',
        'Cache HIT returns immediately (~5 to 20 ms RTT, zero origin load).',
        'Cache MISS checks Origin Shield -> fetches Origin once -> stores per Cache-Control header.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les075-cdn', kind: 'flowchart', title: 'Global CDN miss path with Origin Shield',
        caption: 'Edges absorb 95%+ of static/public traffic while Origin Shield stops miss stampedes.',
        explanation: 'Always mark authenticated API responses `private` or `no-store` so PoPs never cross-serve tenant data.',
        items: [
          { label: 'User Browser', detail: 'Nearest PoP (~15 ms)', tone: 'default' },
          { label: 'CDN Edge PoP', detail: 'HIT: return fast!', tone: 'ok' },
          { label: 'Origin Shield', detail: 'Collapses misses', tone: 'accent' },
          { label: 'Origin Server', detail: 'Protected low load', tone: 'warn' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Preventing a catastrophic cross-user CDN data leak',
        scenario: 'An engineer caches `/api/profile` with `Cache-Control: public, max-age=300` forgetting it reads cookies.',
        steps: [
          'Alice loads `/api/profile` -> CDN caches Alice JSON for 5 minutes.',
          'Bob requests `/api/profile` 2 seconds later -> CDN hands Bob Alice private profile!',
          'Fix: return `Cache-Control: private, no-store` on all authenticated responses (or strip caching entirely).',
        ],
        conclusion: 'Never attach `public` cache headers to cookie/Authorization-scoped responses.',
      },
    ],
    codeExamples: [
      {
        title: 'Cache-Control policy helper for static vs HTML vs private APIs',
        language: 'javascript', runtimeVersion: 'Node.js 26', dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function cacheHeader(kind) {
  if (kind === 'hashed-asset') return 'public, max-age=31536000, immutable';
  if (kind === 'html-entry') return 'public, max-age=0, must-revalidate';
  return 'private, no-store';
}
console.log('asset:', cacheHeader('hashed-asset'));
console.log('html: ', cacheHeader('html-entry'));
console.log('api:  ', cacheHeader('private-api'));`,
        explanation: ['Hashed JS/CSS cache safely for 1 year because new deploys emit new hashes.', 'index.html revalidates immediately so browsers pick up new hashed URLs right away.', 'Private APIs strictly opt out of shared CDN caching.'],
        expectedOutput: `asset: public, max-age=31536000, immutable
html:  public, max-age=0, must-revalidate
api:   private, no-store`,
        executionVerified: true,
      },
    ],
    practicalApplication: {
      summary: 'Edge caching cuts bandwidth bills, absorbs traffic spikes, and speeds global UX.',
      realSystems: [
        { system: 'Vite / Modern SPA Builds', howUsed: 'Emit hashed bundles (`index-tjDmnmqG.js`) paired with revalidated `index.html` for instant zero-stale deploys.' },
        { system: 'Netflix / Cloudflare / Fastly', howUsed: 'Serve popular video chunks and images from regional PoPs with origin shielding.' },
      ],
    },
    tradeoffs: {
      benefits: ['Sub-30ms global static delivery, massive origin offload, DDoS absorption at edge.'],
      costsAndLimits: ['Wrong cache keys or missing `private` headers can leak user data globally in seconds.'],
      whenToUse: ['Hashed assets, public media, public read-heavy GET pages with clean TTLs.'],
      whenNotToUse: ['Never cache unkeyed authenticated user JSON or mutable checkout mutations on a public CDN.'],
      alternatives: [
        { option: 'Versioned URLs', strengths: 'Zero purge lag, immutable 1y', weaknesses: 'Requires hashed build step', bestFor: 'JS/CSS/images' },
        { option: 'Short TTL + stale-while-revalidate', strengths: 'Freshness & origin safety', weaknesses: 'Brief bounded staleness', bestFor: 'Public docs / catalogs' },
      ],
    },
    commonMistakes: [
      { mistake: 'Reading intermediate hop loss in `traceroute`/`mtr` as proof that hop is dropping traffic.', whyItHappens: 'Core routers deprioritize replying to ICMP probes while forwarding real data at 100%.', howToAvoid: 'Look for loss that starts at hop K AND persists all the way to the final destination.' },
      { mistake: 'Caching `index.html` for 1 year with `immutable`.', whyItHappens: 'Applying asset headers globally.', howToAvoid: 'Always revalidate `index.html` (`max-age=0, must-revalidate`).' },
    ],
    quiz: [
      { id: 'q1', question: 'Which header prevents a shared CDN from caching and leaking one user profile JSON to another user?', options: ['public, max-age=3600', 'private, no-store', 'immutable', 'max-age=31536000'], correctIndex: 1, explanation: '`private, no-store` forbids shared CDN edge caches from storing personalized responses.' },
      { id: 'q2', question: 'In `mtr`, hop 5 shows 40% loss while hops 6 through destination (hop 12) show 0% loss. What does that indicate?', options: ['Hop 5 is broken', 'Harmless ICMP deprioritization/rate-limiting on hop 5 router CPU', 'Fiber cable cut', 'DNS stale'], correctIndex: 1, explanation: 'Real packet loss persists from the bad hop through every subsequent hop to the destination.' },
    ],
    exercises: [
      {
        id: 'ex-les075-1', title: 'Assign safe Cache-Control headers for 3 routes',
        prompt: 'Write exact Cache-Control headers for: (1) `/assets/app.94f1c.js`, (2) `/api/me/orders`, (3) `/index.html`.',
        requirements: ['Prevent stale JS reference AND prevent private leak.'],
        hints: ['1 year immutable vs private no-store vs max-age=0.'],
        evaluationCriteria: ['3/3 exact safe headers.'],
        solution: '1) `/assets/app.94f1c.js`: `public, max-age=31536000, immutable`\n2) `/api/me/orders`: `private, no-store`\n3) `/index.html`: `public, max-age=0, must-revalidate`.',
      },
    ],
    interviewConnection: {
      summary: 'Brings together caching, security, HTTP semantics, and real SRE triage.',
      qbankSubjects: ['computer-networking', 'high-level-design', 'security'],
      commonPrompts: ['How do CDNs invalidate stale content?', 'How do you interpret packet loss in traceroute/mtr?'],
      followUps: ['What problem does an Origin Shield solve?'],
    },
    furtherLearning: [{ title: 'Caching Strategies, Eviction Policies and Preventing Stampedes', reason: 'Connect CDN edge caching to application cache invalidation and stampede control.', lessonId: 'LES-080' }],
    references: [
      { title: 'RFC 9111: HTTP Caching', url: 'https://datatracker.ietf.org/doc/html/rfc9111', kind: 'rfc', note: 'Official Cache-Control, ETag, and freshness semantics.' },
      { title: 'Cloudflare: Understanding mtr / traceroute', url: 'https://www.cloudflare.com/learning/network-layer/what-is-traceroute/', kind: 'guide', note: 'Explains ICMP rate limiting vs real packet loss.' },
    ],
  },
];
