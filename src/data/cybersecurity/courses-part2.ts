import type { CyberCourse } from './types';

export const CYBER_COURSES_PART2: CyberCourse[] = [
  {
    id: 'CYB-06',
    number: 6,
    title: 'Authorisation, Access Control and Identity Management',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Covers DAC, MAC, RBAC, ABAC, ReBAC, PBAC, multi-tenant isolation, privilege escalation, permission boundaries, delegation, identity lifecycle, PAM, JIT access, and audit trails.',
    prerequisites: ['CYB-05'],
    pairedCoreLessons: ['LES-082', 'LES-114'],
    pairedLabIds: ['cyb-lab-14', 'cyb-lab-15'],
    standardsReferenced: ['NIST RBAC', 'NIST SP 800-162 (ABAC)'],
    dedupNote: 'Complements Step 12 cloud IAM overview with formal access control models (DAC/MAC/RBAC/ABAC/ReBAC/PBAC) and multi-tenant authorization architecture.',
    modules: [
      {
        id: 'CYB-06-M1',
        title: 'Access Control Models and Identity Lifecycle',
        lessons: [
          {
            id: 'CYB-06-L01',
            title: 'DAC, MAC, RBAC, ABAC, ReBAC and Multi-Tenant Authorization',
            minutes: 55,
            summary: 'Selects the right access control model and enforces owner/tenant checks to eliminate IDOR/BOLA and privilege escalation.',
            whyItMatters: 'Broken Access Control remains #1 in OWASP Top 10:2025 across modern web and SaaS systems.',
            objectives: [
              'Compare DAC, MAC, RBAC, ABAC, ReBAC, and PBAC for real product authorization problems.',
              'Design automated provisioning, deprovisioning, workload identities, JIT privileged access, and access reviews.',
            ],
            keyTerms: [
              { term: 'ReBAC', meaning: 'Relationship-Based Access Control (e.g., document sharing graphs modeled like Google Zanzibar).' },
              { term: 'JIT (Just-in-Time) Access', meaning: 'Time-boxed elevated privileges granted only after approval and auto-revoked on expiry.' },
              { term: 'Permission Boundary', meaning: 'Maximum ceiling limiting effective permissions even when broader policies are attached.' },
            ],
            explanation: [
              'DAC lets resource owners share access; MAC enforces central labels (e.g., SELinux/classification levels); RBAC groups permissions into roles; ABAC evaluates subject/resource/environment attributes; ReBAC checks relationship graphs; PBAC externalizes declarative policies (e.g., OPA/Cedar).',
              'Multi-tenant systems must bind every query, cache key, background job, and object key explicitly to the verified tenant ID from the session/token, never from client request params.',
            ],
            mechanisms: [
              'Centralize policy checks inside middleware/domain services with default deny.',
              'Combine SCIM/SSO lifecycle hooks so departing staff lose access immediately across all apps and service tokens.',
            ],
            unsafeVsSafe: {
              label: 'Checking object ownership on GET /invoices/:id',
              unsafe: 'const inv = await db.invoices.findById(req.params.id); return res.json(inv);',
              safe: 'const inv = await db.invoices.findFirst({ where: { id: req.params.id, tenantId: session.tenantId } }); if (!inv) return res.status(404).end();',
              whySafeWorks: 'Binds tenant scope directly to the database query so unowned IDs never load.',
            },
            preventionAndTesting: ['Run automated cross-tenant and lower-role CI authorization tests on every mutating and reading endpoint.'],
            exercise: {
              prompt: 'Choose between RBAC, ABAC, and ReBAC for a collaborative doc editor with org admins and folder sharing.',
              solution: 'Combine RBAC for coarse org admin roles with ReBAC for inherited folder/document sharing relationships.',
            },
            quiz: {
              question: 'Which model evaluates user department, resource sensitivity, time of day, and MFA state dynamically?',
              options: ['DAC', 'ABAC', 'Static IP lists', 'Compression'],
              correctIndex: 1,
              explanation: 'ABAC evaluates subject, resource, action, and environmental attributes at request time.',
            },
            interviewPrompt: 'How do you prevent role explosion when scaling a B2B SaaS platform from 10 to 10,000 enterprise tenants?',
            references: [{ title: 'NIST SP 800-162 Guide to ABAC', url: 'https://csrc.nist.gov/publications/detail/sp/800-162/final' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-07',
    number: 7,
    title: 'Web Application Security and OWASP Top 10:2025',
    level: 'Intermediate',
    estimatedHours: 20,
    summary: 'Comprehensive guide to browser security (SOP, CORS, CSP, cookies, headers) and OWASP Top 10:2025 categories contrasted with 2021, covering XSS, CSRF, SQLi, NoSQLi, SSRF, SSTI, path traversal, uploads, deserialization, race conditions, clickjacking, open redirects, and request smuggling concepts.',
    prerequisites: ['CYB-05', 'CYB-06', 'LES-077..082'],
    pairedCoreLessons: ['LES-116'],
    pairedLabIds: ['cyb-lab-17', 'cyb-lab-18', 'cyb-lab-19', 'cyb-lab-20', 'cyb-lab-22'],
    standardsReferenced: ['OWASP Top 10:2025', 'OWASP ASVS', 'W3C CSP Level 3'],
    dedupNote: 'Substantially deepens LES-116 with full OWASP Top 10:2025 mapping (including new A03 Supply Chain and A10 Mishandling of Exceptional Conditions), browser model, and safe lab patterns.',
    modules: [
      {
        id: 'CYB-07-M1',
        title: 'Browser Security Model and OWASP Top 10:2025',
        lessons: [
          {
            id: 'CYB-07-L01',
            title: 'OWASP Top 10:2025 vs 2021, SOP, CORS, CSP and Security Headers',
            minutes: 60,
            summary: 'Maps every OWASP Top 10:2025 category, contrasts changes from 2021, and secures browser trust boundaries.',
            whyItMatters: 'Citing outdated Top 10 lists misses major shifts like SSRF folded into A01, expanded Supply Chain Failures (A03), and Mishandling of Exceptional Conditions (A10).',
            objectives: [
              'List all 10 categories of OWASP Top 10:2025 accurately and note differences from 2021.',
              'Configure Same-Origin Policy, CORS, strict CSP, HSTS, X-Content-Type-Options, and frame-ancestors.',
            ],
            keyTerms: [
              { term: 'OWASP Top 10:2025', meaning: 'A01 Broken Access Control (incl. SSRF), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software/Data Integrity Failures, A09 Security Logging & Alerting Failures, A10 Mishandling of Exceptional Conditions.' },
              { term: 'Same-Origin Policy', meaning: 'Browser rule restricting scripts from reading responses across different scheme, host, or port.' },
              { term: 'Clickjacking', meaning: 'Tricking users via invisible iframe overlays; prevented via CSP frame-ancestors "none".' },
            ],
            explanation: [
              'Compared to 2021, OWASP Top 10:2025 elevates Security Misconfiguration to #2, folds SSRF into A01 Broken Access Control, expands Vulnerable Components into A03 Software Supply Chain Failures, adds Alerting to A09, and introduces A10 Mishandling of Exceptional Conditions (covering fail-open bugs, swallowed errors, and bad exception paths).',
              'CORS relaxes SOP deliberately via response headers; never combine Access-Control-Allow-Origin reflection of untrusted Origins with Access-Control-Allow-Credentials: true.',
            ],
            mechanisms: [
              'Set baseline headers: Strict-Transport-Security, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, Content-Security-Policy with frame-ancestors.',
              'Validate open redirects strictly against relative paths or an explicit domain allowlist.',
            ],
            unsafeVsSafe: {
              label: 'CORS credential configuration',
              unsafe: 'res.setHeader("Access-Control-Allow-Origin", req.headers.origin); res.setHeader("Access-Control-Allow-Credentials", "true");',
              safe: 'if (ALLOWLIST.has(req.headers.origin)) { res.setHeader("Access-Control-Allow-Origin", req.headers.origin); res.setHeader("Vary", "Origin"); }',
              whySafeWorks: 'Allows credentialed cross-origin reads solely for explicitly vetted origins.',
            },
            preventionAndTesting: ['Verify security headers automatically in CI and audit error paths to ensure no fail-open behavior (A10:2025).'],
            exercise: {
              prompt: 'Name the three biggest structural changes from OWASP Top 10:2021 to 2025.',
              solution: '1) SSRF merged into A01 Broken Access Control. 2) A03 expanded to Software Supply Chain Failures. 3) New A10 Mishandling of Exceptional Conditions added.',
            },
            quiz: {
              question: 'Which category is newly introduced as A10 in OWASP Top 10:2025?',
              options: ['XML External Entities', 'Mishandling of Exceptional Conditions', 'Buffer Overflows', 'Weak Wi-Fi'],
              correctIndex: 1,
              explanation: 'A10:2025 highlights unsafe error handling, logic faults, and fail-open failure modes.',
            },
            interviewPrompt: 'Explain how SOP, CORS, CSP, and SameSite cookies interact when securing a React SPA talking to an API.',
            references: [{ title: 'OWASP Top 10:2025', url: 'https://owasp.org/Top10/2025/' }],
          },
          {
            id: 'CYB-07-L02',
            title: 'Injection, SSRF, Deserialization, Path Traversal and Race Conditions',
            minutes: 60,
            summary: 'Teaches root cause, safe lab detection, prevention, and testing for SQLi, NoSQLi, command injection, SSTI, XSS, path traversal, unsafe deserialization, uploads, business logic flaws, race conditions, and request smuggling concepts.',
            whyItMatters: 'Every parser boundary that mixes untrusted text with commands, paths, templates, or internal URLs can be subverted structurally.',
            objectives: [
              'Prevent SQLi/NoSQLi, XSS, command injection, SSTI, path traversal, and unsafe deserialization by construction.',
              'Mitigate TOCTOU/race conditions using DB transactions, unique constraints, and atomic updates.',
            ],
            keyTerms: [
              { term: 'SSTI', meaning: 'Server-Side Template Injection caused by passing user input as template source rather than template data.' },
              { term: 'Path Traversal', meaning: 'Using ../ sequences to escape an intended directory; prevent via canonicalized path prefix checks.' },
              { term: 'HTTP Request Smuggling', meaning: 'Desynchronization between proxy and backend parsing Content-Length vs Transfer-Encoding headers.' },
            ],
            explanation: [
              'Each vulnerability shares one cure: keep untrusted input strictly in data slots. Use parameterized SQL queries, typed ORM/NoSQL operators (reject $ne/$gt object injection from JSON bodies), execFile arg arrays (shell: false), context-aware HTML escaping, canonicalized path.resolve containment checks, and safe JSON parsing instead of pickle/eval/Java native deserialization.',
              'Business logic race conditions (double-spending a coupon or balance) require atomic conditional SQL updates (`UPDATE accounts SET bal = bal - $1 WHERE id = $2 AND bal >= $1`) inside transactions or idempotency keys.',
            ],
            mechanisms: [
              'Normalize uploaded files via extension allowlist, magic-byte inspection, byte limits, UUID storage names outside web root, and isolated download domains.',
              'Eliminate proxy/backend header parsing ambiguity by normalizing HTTP/1.1 or upgrading upstream connections to HTTP/2 cleanly.',
            ],
            unsafeVsSafe: {
              label: 'Path traversal prevention on file download',
              unsafe: 'fs.readFile(path.join(BASE_DIR, req.query.file));',
              safe: 'const target = path.resolve(BASE_DIR, path.basename(String(req.query.file))); if (!target.startsWith(BASE_DIR + path.sep)) return 403;',
              whySafeWorks: 'Resolves canonical path and enforces strict containment inside BASE_DIR.',
            },
            preventionAndTesting: ['Add unit tests verifying special chars, ../ paths, oversized payloads, and concurrent duplicate checkout requests fail safely.'],
            exercise: {
              prompt: 'How do you fix a race condition where two concurrent requests redeem the same single-use promo code?',
              solution: 'Add a UNIQUE constraint on (promo_id, user_id) or perform an atomic UPDATE ... WHERE redeemed_at IS NULL and check affected row count === 1.',
            },
            quiz: {
              question: 'Why must user-supplied strings never be passed as the template string itself to a template engine?',
              options: ['Slows CSS', 'Enables Server-Side Template Injection (SSTI) executing unintended expressions', 'Breaks gzip', 'Disables HTTP/2'],
              correctIndex: 1,
              explanation: 'Templates compile expressions; untrusted input belongs exclusively in template data variables.',
            },
            interviewPrompt: 'Explain root causes and structural fixes for SQLi, stored XSS, CSRF, SSRF, and double-spend race conditions.',
            references: [{ title: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-08',
    number: 8,
    title: 'API Security Engineering',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Covers REST, GraphQL, RPC security, OWASP API Security Top 10:2023 (BOLA, BFLA, BOPLA, resource limits, business flows, SSRF, inventory, unsafe third-party consumption), OAuth 2.1 / RFC 9700, webhooks, replay prevention, idempotency, and gateways.',
    prerequisites: ['CYB-06', 'CYB-07', 'LES-079..082'],
    pairedCoreLessons: ['LES-079', 'LES-080'],
    pairedLabIds: ['cyb-lab-21'],
    standardsReferenced: ['OWASP API Security Top 10:2023', 'RFC 9700 (OAuth 2.0 Security BCP)', 'OAuth 2.1 Draft'],
    dedupNote: 'Connects backend API lessons (LES-079/080) to OWASP API Top 10:2023, RFC 9700 OAuth rules, GraphQL depth limits, and webhook replay defenses.',
    modules: [
      {
        id: 'CYB-08-M1',
        title: 'OWASP API Top 10:2023, OAuth 2.1 and Webhooks',
        lessons: [
          {
            id: 'CYB-08-L01',
            title: 'BOLA, BFLA, BOPLA, GraphQL Limits, RFC 9700 OAuth and Webhooks',
            minutes: 55,
            summary: 'Secures REST, GraphQL, and RPC APIs with object/function/property authorization, strict schemas, rate/complexity caps, and signed webhooks.',
            whyItMatters: 'APIs expose structured business logic and object IDs directly, making authz gaps and unbounded queries cheap to abuse.',
            objectives: [
              'Apply OWASP API Top 10:2023 controls across object, function, and property levels.',
              'Implement RFC 9700 / OAuth 2.1 rules (PKCE S256 mandatory, exact redirect URI match, no implicit/ROPC grants, no query-string bearer tokens).',
            ],
            keyTerms: [
              { term: 'BOPLA (API3:2023)', meaning: 'Combines Excessive Data Exposure (leaking extra response fields) and Mass Assignment (accepting forbidden input fields).' },
              { term: 'RFC 9700', meaning: 'OAuth 2.0 Security Best Current Practice mandating PKCE, exact redirect matching, and deprecation of implicit and ROPC flows.' },
              { term: 'GraphQL Cost Analysis', meaning: 'Bounding query depth, breadth, aliases, and resolved nodes before execution.' },
            ],
            explanation: [
              'Always project explicit DTO fields on both input (prevent mass assignment) and output (prevent excessive data exposure). Validate pagination caps (`limit <= 100`), request timeouts, and GraphQL query depth/complexity budgets.',
              'Verify incoming webhooks using raw request body bytes, HMAC-SHA256 signature verified via timingSafeEqual, signed timestamp tolerance (e.g., 5 minutes), and idempotency event ID deduplication.',
            ],
            mechanisms: [
              'Decommission shadow/legacy API versions via inventory tracking (API9:2023) and validate third-party API responses just like untrusted user input (API10:2023).',
            ],
            unsafeVsSafe: {
              label: 'OAuth authorization code flow',
              unsafe: 'Allow wildcard redirect_uri=https://*.example.com/* and skip PKCE.',
              safe: 'Enforce exact string redirect_uri matching, mandatory PKCE with S256, and Authorization header bearer transport.',
              whySafeWorks: 'Eliminates code interception and open-redirect token theft codified in RFC 9700.',
            },
            preventionAndTesting: ['Maintain an OpenAPI/GraphQL schema allowlist and run negative BOLA/BFLA/BOPLA tests in CI.'],
            exercise: {
              prompt: 'List four checks required inside an incoming payment webhook handler.',
              solution: '1) HMAC-SHA256 over raw bytes. 2) Constant-time comparison. 3) Timestamp freshness window against replay. 4) Unique event ID idempotency table.',
            },
            quiz: {
              question: 'Which OAuth 2.0 grant types are deprecated by RFC 9700 and removed in OAuth 2.1?',
              options: ['Authorization Code with PKCE', 'Implicit and Resource Owner Password Credentials (ROPC)', 'Client Credentials', 'Device Authorization'],
              correctIndex: 1,
              explanation: 'Implicit exposes tokens in front-channel URLs and ROPC exposes raw passwords to client apps.',
            },
            interviewPrompt: 'Explain how OAuth 2.0 (authorization) differs from OpenID Connect (authentication) and why PKCE S256 is now required for all clients.',
            references: [
              { title: 'OWASP API Security Top 10:2023', url: 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/' },
              { title: 'RFC 9700 OAuth 2.0 Security Best Current Practice', url: 'https://www.rfc-editor.org/rfc/rfc9700.html' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-09',
    number: 9,
    title: 'Network Security Engineering',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Builds on core networking with segmentation, stateful/stateless firewalls, NAC, VLAN/routing/DNSSEC/DHCP security, ARP/IP spoofing concepts, VPNs (IPsec/WireGuard), IDS/IPS, wireless security, DDoS defense, Zero Trust, and service mesh policies.',
    prerequisites: ['LES-069..073', 'CYB-04'],
    pairedCoreLessons: ['LES-070', 'LES-117'],
    pairedLabIds: ['cyb-lab-23', 'cyb-lab-24'],
    standardsReferenced: ['NIST SP 800-41 (Firewalls)', 'RFC 8446', 'RFC 9000'],
    dedupNote: 'Extends Step 05/08 networking lessons into defensive segmentation, WireGuard/IPsec, DNSSEC, IDS/IPS, and DDoS mitigation.',
    modules: [
      {
        id: 'CYB-09-M1',
        title: 'Segmentation, Firewalls, VPNs, DNSSEC and Monitoring',
        lessons: [
          {
            id: 'CYB-09-L01',
            title: 'Network Trust Zones, Firewalls, WireGuard/IPsec, DNSSEC and IDS/IPS',
            minutes: 55,
            summary: 'Designs layered defensive networks combining VLAN/VPC segmentation, stateful filtering, encrypted tunnels, DNS authenticity, and traffic visibility.',
            whyItMatters: 'Flat networks allow one compromised edge host to scan and reach databases directly.',
            objectives: [
              'Contrast stateless packet filters (NACLs) with stateful firewalls (Security Groups).',
              'Explain DNSSEC, ARP/IP spoofing defenses, WireGuard vs IPsec VPNs, WPA3 wireless, and volumetric vs L7 DDoS defenses.',
            ],
            keyTerms: [
              { term: 'DNSSEC', meaning: 'Cryptographic signatures over DNS records preventing forged cached answers (integrity, not privacy).' },
              { term: 'IDS vs IPS', meaning: 'Detection alerts passively; Prevention sits inline to drop flagged traffic.' },
              { term: 'WireGuard', meaning: 'Modern minimal VPN protocol using Curve25519/ChaCha20-Poly1305 with a tiny auditable codebase.' },
            ],
            explanation: [
              'Place public load balancers in DMZ/public subnets, application services in private subnets, and databases in isolated data subnets with zero direct internet route. Pair north-south firewalls with east-west Kubernetes NetworkPolicies and mTLS service mesh identities.',
              'Layer DDoS defenses: Anycast absorption and SYN cookies for volumetric/transport floods, CDN caching and WAF/rate limiting for application L7 floods.',
            ],
            mechanisms: [
              'Use Dynamic ARP Inspection (DAI), DHCP snooping, and 802.1X NAC on managed enterprise LAN switches.',
              'Note DNSSEC protects integrity only; pair with DoH/DoT for DNS query confidentiality.',
            ],
            unsafeVsSafe: {
              label: 'Database port exposure',
              unsafe: 'Attach 0.0.0.0/0 TCP 5432 rule temporarily during troubleshooting.',
              safe: 'Restrict TCP 5432 strictly to application security-group ID inside isolated private subnet.',
              whySafeWorks: 'Prevents automated scanners and unauthorized hosts from reaching DB authentication surface.',
            },
            preventionAndTesting: ['Run automated IaC/policy checks blocking 0.0.0.0/0 rules on DB and admin ports.'],
            exercise: {
              prompt: 'Explain why DNSSEC does NOT encrypt DNS queries and which protocols provide DNS privacy.',
              solution: 'DNSSEC signs records for integrity/authenticity only. DNS-over-TLS (DoT) and DNS-over-HTTPS (DoH) encrypt queries in transit.',
            },
            quiz: {
              question: 'What is the primary distinction between a stateful firewall and a stateless packet filter?',
              options: ['Stateless blocks TLS', 'Stateful tracks active connection state so return traffic is matched automatically', 'Stateful replaces DNS', 'No difference'],
              correctIndex: 1,
              explanation: 'Stateful inspection tracks TCP/flow state tables; stateless ACLs inspect each packet rule independently.',
            },
            interviewPrompt: 'Compare WireGuard and IPsec for secure remote access and explain defense-in-depth against DDoS.',
            references: [{ title: 'NIST SP 800-41 Rev 1 Firewalls', url: 'https://csrc.nist.gov/publications/detail/sp/800-41/rev-1/final' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-10',
    number: 10,
    title: 'Operating System and Host Security',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Covers kernel/user isolation, memory protections, privilege escalation concepts, POSIX/ACL permissions, Secure Boot, disk encryption, Linux/Windows/macOS hardening baselines, host firewalls, EDR, patching, container hosts, and virtualization security.',
    prerequisites: ['LES-035..043', 'CYB-01'],
    pairedCoreLessons: ['LES-040', 'LES-041', 'LES-043', 'LES-118'],
    pairedLabIds: ['linux-perms-systemd', 'docker-layers-cgroups'],
    standardsReferenced: ['CIS Benchmarks', 'NIST SP 800-123'],
    dedupNote: 'Extends Step 05/13 Linux internals with cross-platform Windows/macOS hardening, Secure Boot, disk encryption, and EDR concepts.',
    modules: [
      {
        id: 'CYB-10-M1',
        title: 'Kernel Isolation, Hardening Baselines and Endpoint Defense',
        lessons: [
          {
            id: 'CYB-10-L01',
            title: 'Linux, Windows and macOS Hardening, Secure Boot and EDR',
            minutes: 55,
            summary: 'Applies least-privilege host controls, memory protections (ASLR/DEP/NX), full-disk encryption, patch cadence, and endpoint monitoring across operating systems.',
            whyItMatters: 'Application security collapses if the underlying host runs unnecessary services, unpatched kernels, or password-based root SSH.',
            objectives: [
              'Apply baseline hardening steps on Linux (SSH keys, ufw/nftables, minimal packages, auditd), Windows (BitLocker, Defender/WDAC, least-privilege tokens), and macOS (FileVault, Gatekeeper, SIP).',
              'Explain how Secure Boot, ASLR, DEP/NX, and container host isolation reduce blast radius.',
            ],
            keyTerms: [
              { term: 'ASLR / DEP (NX)', meaning: 'Randomize memory layout and mark data pages non-executable to frustrate memory corruption.' },
              { term: 'Secure Boot', meaning: 'UEFI signature chain verifying bootloaders and kernel images before execution.' },
              { term: 'EDR', meaning: 'Endpoint Detection and Response telemetry monitoring processes, files, and network behavior.' },
            ],
            explanation: [
              'Separate regular user accounts from privileged administrative elevation (sudo/UAC/macOS admin). Enable automated security updates, host firewalls, central log forwarding, and CIS Benchmark baselines tailored to system role.',
              'Container hosts share the Linux kernel across containers: run minimal host OSes, enforce rootless/non-root containers, drop capabilities, enable seccomp/AppArmor/SELinux, and use microVM sandboxes (gVisor/Firecracker) for untrusted multi-tenant workloads.',
            ],
            mechanisms: [
              'Disable SSH root login and password authentication in favor of key/cert-based auth over VPN or identity-aware proxies.',
              'Encrypt laptops and server volumes at rest (LUKS / BitLocker / FileVault) to protect powered-off theft.',
            ],
            unsafeVsSafe: {
              label: 'Administrative SSH configuration',
              unsafe: 'PermitRootLogin yes and PasswordAuthentication yes exposed to internet.',
              safe: 'PermitRootLogin no, PasswordAuthentication no, key/cert auth via bastion/SSM with audit logging.',
              whySafeWorks: 'Eliminates password brute-force and forces named individual accountability.',
            },
            preventionAndTesting: ['Audit open listening sockets, SUID binaries, unpatched OS packages, and CIS configuration drift routinely.'],
            exercise: {
              prompt: 'List three hardening controls unique or specific to Linux, Windows, and macOS endpoints.',
              solution: 'Linux: sshd key-only + nftables + AppArmor/SELinux + LUKS. Windows: BitLocker + UAC least-privilege + Windows Defender/WDAC. macOS: FileVault + Gatekeeper + System Integrity Protection (SIP).',
            },
            quiz: {
              question: 'Why do untrusted multi-tenant containers often add gVisor or Firecracker isolation?',
              options: ['Better CSS', 'Standard containers share one host kernel, so a kernel flaw can cross container boundaries', 'Lower RAM always', 'Replace HTTPS'],
              correctIndex: 1,
              explanation: 'MicroVMs and user-space kernels drastically shrink the shared host-kernel attack surface.',
            },
            interviewPrompt: 'Explain how Secure Boot, full-disk encryption, ASLR, and least-privilege user accounts protect a host at different stages.',
            references: [{ title: 'CIS Benchmarks', url: 'https://www.cisecurity.org/cis-benchmarks' }],
          },
        ],
      },
    ],
  },
];
