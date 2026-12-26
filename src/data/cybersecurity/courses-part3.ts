import type { CyberCourse } from './types';

export const CYBER_COURSES_PART3: CyberCourse[] = [
  {
    id: 'CYB-11',
    number: 11,
    title: 'Database Security and Data Protection',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Connects to DB engineering with least-privilege roles, authn/TLS, encryption at rest/transit, KMS, data classification, masking, tokenization, anonymization vs pseudonymization, RLS/column security, audit logs, backup encryption, retention, secure deletion limits, and breach response.',
    prerequisites: ['LES-064..068', 'CYB-03'],
    pairedCoreLessons: ['LES-064', 'LES-068'],
    pairedLabIds: ['cyb-lab-17', 'cyb-lab-25'],
    standardsReferenced: ['OWASP Database Security Cheat Sheet', 'PostgreSQL RLS Docs'],
    dedupNote: 'Deepens Step 07 SQL/DB internals with PostgreSQL/MySQL hardening, tokenization vs masking, RLS, and SSD/backup secure-deletion realities.',
    modules: [
      {
        id: 'CYB-11-M1',
        title: 'Access Control, Encryption, RLS and Data Lifecycle',
        lessons: [
          {
            id: 'CYB-11-L01',
            title: 'PostgreSQL/MySQL Least Privilege, RLS, Tokenization and Backups',
            minutes: 55,
            summary: 'Protects relational databases using scoped roles, TLS connections, envelope encryption, Row-Level Security, and safe backups.',
            whyItMatters: 'Databases hold the highest concentration of sensitive data; one leaked snapshot or overly broad app role impacts every tenant.',
            objectives: [
              'Configure separate migration, application, and read-only analytics roles in PostgreSQL/MySQL.',
              'Distinguish masking, tokenization, pseudonymization, and true anonymization.',
            ],
            keyTerms: [
              { term: 'Pseudonymization vs Anonymization', meaning: 'Pseudonymized data can still re-link via a key/table; anonymized data cannot reasonably re-identify an individual.' },
              { term: 'Row-Level Security (RLS)', meaning: 'Engine-enforced predicate restricting which rows a role may read or modify.' },
              { term: 'Crypto-shredding', meaning: 'Destroying per-user/tenant encryption keys to render historical encrypted backups unreadable.' },
            ],
            explanation: [
              'Never connect application pods using postgres/root superusers. Require TLS (verify-full) between app and DB, encrypt storage volumes and backups with separately managed KMS keys, and audit DDL/privilege changes.',
              'True physical erasure on SSDs, cloud snapshots, and replicas is hard; combine explicit retention schedules with crypto-shredding where appropriate and avoid storing unnecessary sensitive fields at all.',
            ],
            mechanisms: [
              'PostgreSQL: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY; CREATE POLICY tenant_iso ON invoices USING (tenant_id = current_setting(\'app.tenant_id\'));` (always reset pooled connection state!).',
              'MySQL: restrict grants per schema/table (`GRANT SELECT, INSERT, UPDATE ON app.orders TO ...`), enable `require_secure_transport=ON`, and audit logins.',
            ],
            unsafeVsSafe: {
              label: 'Application DB user grants',
              unsafe: 'GRANT ALL PRIVILEGES ON *.* TO "web_app"@"%" WITH GRANT OPTION;',
              safe: 'Separate migration user for DDL; web_app receives SELECT/INSERT/UPDATE only on app schema tables.',
              whySafeWorks: 'Limits blast radius of bugs so web requests cannot drop tables or escalate grants.',
            },
            preventionAndTesting: ['Verify TLS certificate pinning on DB connections, test RLS with missing WHERE clauses, and test restoring encrypted backups.'],
            exercise: {
              prompt: 'How do you safely use PostgreSQL RLS behind PgBouncer transaction pooling?',
              solution: 'Set tenant context strictly with `SET LOCAL app.tenant_id = ...` inside an explicit transaction so context resets automatically when the transaction ends.',
            },
            quiz: {
              question: 'Why does replacing names with UUIDs while keeping a lookup table NOT count as true anonymization?',
              options: ['UUIDs are encrypted', 'It is pseudonymization because the lookup table enables re-identification', 'UUIDs slow indexes', 'SQL forbids UUIDs'],
              correctIndex: 1,
              explanation: 'Reversible linkage keeps data classified as personal/pseudonymized data under privacy regimes.',
            },
            interviewPrompt: 'Compare data masking, tokenization, encryption at rest, and Row-Level Security in a multi-tenant fintech database.',
            references: [{ title: 'PostgreSQL Row Security Policies', url: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-12',
    number: 12,
    title: 'Cloud Security Architecture',
    level: 'Advanced',
    estimatedHours: 14,
    summary: 'Deepens Step 12 cloud concepts with shared responsibility boundaries, IAM/workload identity, private networking, storage exposure, KMS/secrets, posture management (CSPM), IaC checks, K8s/serverless security, multi-account landing zones, IR, DR, and multi-cloud challenges across AWS, Azure, and GCP.',
    prerequisites: ['LES-102..109', 'LES-117'],
    pairedCoreLessons: ['LES-103', 'LES-117', 'LES-118'],
    pairedLabIds: ['cloud-iam-security', 'cloud-vpc-routing', 'cyb-lab-20'],
    standardsReferenced: ['CSA Cloud Controls Matrix', 'NIST SP 800-145'],
    dedupNote: 'Avoids repeating Step 12 basic service lists; focuses on cross-provider architecture decisions, multi-account blast radius, and posture drift.',
    modules: [
      {
        id: 'CYB-12-M1',
        title: 'Multi-Account Isolation, Posture Management and Cloud IR',
        lessons: [
          {
            id: 'CYB-12-L01',
            title: 'Landing Zones, Workload Identity, Storage/K8s/Serverless and Multi-Cloud',
            minutes: 55,
            summary: 'Separates provider-neutral cloud security principles from AWS, Azure, and GCP implementations.',
            whyItMatters: 'Public object buckets, wildcard IAM roles, and unmonitored cross-account trust policies cause major cloud breaches.',
            objectives: [
              'Isolate dev, staging, prod, and audit-log accounts inside a guarded landing zone.',
              'Map shared principles (block public storage, IMDSv2/metadata guard, KMS, audit trail) across AWS, Azure, and GCP.',
            ],
            keyTerms: [
              { term: 'Landing Zone', meaning: 'Pre-configured multi-account/project baseline enforcing guardrails, logging, and network templates.' },
              { term: 'CSPM', meaning: 'Cloud Security Posture Management continuously detecting misconfigurations like public buckets or open SGs.' },
            ],
            explanation: [
              'Shared concept: never rely on static cloud access keys in CI or workloads. AWS uses IAM Roles + OIDC/IRSA, Azure uses Managed Identities / Workload ID Federation, GCP uses Workload Identity Federation.',
              'Shared concept: centralized immutable audit logs shipped to a separate locked security account (AWS CloudTrail, Azure Activity/Entra Logs, GCP Cloud Audit Logs) so compromised workload admins cannot erase traces.',
            ],
            mechanisms: [
              'Enforce organization guardrails (AWS SCPs, Azure Policy, GCP Org Policies) blocking public object storage and disabling insecure metadata endpoints.',
              'Scan Terraform/IaC pre-merge while remembering drift detection is still needed for console hotfixes.',
            ],
            unsafeVsSafe: {
              label: 'EC2/VM metadata protection',
              unsafe: 'Allow unauthenticated IMDSv1 HTTP GET from any container process.',
              safe: 'Enforce IMDSv2 session tokens with hop-limit 1 alongside SSRF URL filtering.',
              whySafeWorks: 'Prevents simple SSRF requests from reading temporary instance IAM credentials.',
            },
            preventionAndTesting: ['Verify block-public-access at organization root and rehearse compromised-IAM-key containment playbooks.'],
            exercise: {
              prompt: 'Why should security audit logs be forwarded to a separate account/project with restricted write-once retention?',
              solution: 'Even if an attacker gains admin inside the workload account, they cannot delete or alter historical logs in the isolated security account.',
            },
            quiz: {
              question: 'Under the cloud shared responsibility model, who is primarily responsible for customer IAM policies and application input validation?',
              options: ['Cloud provider solely', 'The customer', 'DNS registrar', 'Hardware vendor'],
              correctIndex: 1,
              explanation: 'Providers secure security *of* the cloud; customers secure data, identities, configs, and apps *in* the cloud.',
            },
            interviewPrompt: 'Design a multi-account AWS/Azure/GCP landing zone isolating production workloads, CI/CD, and immutable security logs.',
            references: [{ title: 'AWS Shared Responsibility Model', url: 'https://aws.amazon.com/compliance/shared-responsibility-model/' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-13',
    number: 13,
    title: 'Software Security Engineering and Secure Coding',
    level: 'Intermediate',
    estimatedHours: 16,
    summary: 'Covers SSDLC, security requirements, input validation, output encoding, memory safety (buffer/integer overflow), race conditions, TOCTOU, deserialization, file/error/logging security, dependency hygiene, code review, SAST, DAST, fuzzing, and examples in JS/TS, Python, Java, and C/C++.',
    prerequisites: ['CYB-07', 'LES-044..054'],
    pairedCoreLessons: ['LES-053', 'LES-116', 'LES-118'],
    pairedLabIds: ['cyb-lab-26'],
    standardsReferenced: ['NIST SSDF (SP 800-218)', 'CWE Top 25'],
    dedupNote: 'Extends Step 06 testing/SE practices with NIST SSDF, memory-safety flaws, TOCTOU, fuzzing, and multi-language safe coding rules.',
    modules: [
      {
        id: 'CYB-13-M1',
        title: 'SSDLC, Memory Safety and Secure Multi-Language Coding',
        lessons: [
          {
            id: 'CYB-13-L01',
            title: 'Memory Safety, TOCTOU, Safe Logging and JS/Python/Java/C Patterns',
            minutes: 60,
            summary: 'Prevents language-specific defects across managed runtimes (JS/Python/Java) and native C/C++ codebases.',
            whyItMatters: 'Understanding how languages fail (prototype pollution in JS, pickle RCE in Python, XML XXE in Java, buffer overflows in C/C++) speeds accurate reviews.',
            objectives: [
              'Spot buffer overflow, integer overflow, TOCTOU, unsafe deserialization, and sensitive log leakage.',
              'Integrate SAST, DAST, fuzzing, and security regression tests into SSDLC.',
            ],
            keyTerms: [
              { term: 'TOCTOU', meaning: 'Time-of-Check to Time-of-Use race where state changes between permission check and resource operation.' },
              { term: 'Fuzz Testing', meaning: 'Feeding mutated/unexpected inputs automatically to expose crashes, parser hangs, and assertion bugs.' },
              { term: 'NIST SSDF', meaning: 'Secure Software Development Framework organizing prepare, protect, produce, and respond practices.' },
            ],
            explanation: [
              'JavaScript/TS: guard against prototype pollution (`__proto__`), avoid eval/Function, validate URL schemes. Python: never run pickle/yaml.load on untrusted bytes, always pass parameterized SQL tuples. Java: disable external entities in XML parsers (XXE), avoid native ObjectInputStream on untrusted input. C/C++: bounds-check buffers, check arithmetic overflow, compile with ASan/UBSan/stack canaries/RELRO, prefer memory-safe languages for new parsers.',
              'Never log passwords, session cookies, tokens, or raw PII; strip CR/LF or use structured JSON logging to avoid log forging.',
            ],
            mechanisms: [
              'Open files safely with descriptors (avoid check-stat-then-open TOCTOU windows).',
              'Maintain regression unit tests for every remediated security defect.',
            ],
            unsafeVsSafe: {
              label: 'Python safe YAML parsing',
              unsafe: 'data = yaml.load(untrusted_text, Loader=yaml.Loader)',
              safe: 'data = yaml.safe_load(untrusted_text)',
              whySafeWorks: 'Restricts deserialization strictly to plain scalar, list, and dict primitives.',
            },
            preventionAndTesting: ['Enable compiler warnings/sanitizers for native code, structured logging redaction, and fuzzers on parsers.'],
            exercise: {
              prompt: 'Name one high-impact language-specific footgun each in JS, Python, Java, and C.',
              solution: 'JS: innerHTML/prototype pollution. Python: pickle.loads/yaml.load on untrusted data. Java: XXE in default XML parsers. C: unbounded strcpy/integer overflow.',
            },
            quiz: {
              question: 'Which practice eliminates a TOCTOU file race condition?',
              options: ['Sleep 10ms after stat()', 'Open the file atomically (e.g., O_NOFOLLOW/O_CREAT|O_EXCL) and operate on the open file descriptor', 'Use eval()', 'Disable logging'],
              correctIndex: 1,
              explanation: 'Atomic operations on descriptors prevent another actor from swapping paths between check and use.',
            },
            interviewPrompt: 'Explain how fuzzing complements SAST and manual security code review in an SSDLC.',
            references: [{ title: 'NIST SP 800-218 SSDF', url: 'https://csrc.nist.gov/publications/detail/sp/800-218/final' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-14',
    number: 14,
    title: 'Security Testing and Vulnerability Assessment',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Covers authorized testing scope, asset inventory, SAST/DAST/SCA/fuzzing, auth/authz/session/upload testing, false positives, triage, CVSS limitations, reporting, remediation verification, and assessment vs pentest vs audit vs red team.',
    prerequisites: ['CYB-07', 'CYB-13'],
    pairedCoreLessons: ['LES-118'],
    pairedLabIds: ['cyb-lab-27', 'supply-chain-dora'],
    standardsReferenced: ['FIRST CVSS v4.0', 'OWASP WSTG'],
    dedupNote: 'Expands LES-118 scanning intro into full authorized methodology, CVSS limitations, triage, and differences across assessment types.',
    modules: [
      {
        id: 'CYB-14-M1',
        title: 'Authorized Assessment, CVSS and Triage',
        lessons: [
          {
            id: 'CYB-14-L01',
            title: 'Vulnerability Assessment, Pentest, Audits, Red Teaming and CVSS',
            minutes: 50,
            summary: 'Plans authorized testing, interprets CVSS honestly, eliminates false positives, and verifies fixes.',
            whyItMatters: 'Testing without explicit written scope is unlawful, and blindly sorting tickets by raw CVSS wastes time on unreachable issues.',
            objectives: [
              'Distinguish vulnerability assessment, penetration testing, security audit, and red-team exercises.',
              'Combine CVSS with reachability, exposure, asset criticality, and remediation verification.',
            ],
            keyTerms: [
              { term: 'CVSS', meaning: 'Common Vulnerability Scoring System rating intrinsic severity; does NOT replace local exposure/business-impact analysis.' },
              { term: 'Red-Team Exercise', meaning: 'Goal-based adversary emulation testing detection and response, not merely listing bugs.' },
              { term: 'Scope and Authorization', meaning: 'Written permission specifying target assets, allowed methods, windows, and emergency contacts.' },
            ],
            explanation: [
              'Vulnerability assessments catalog known weaknesses broadly; penetration tests verify real chaining paths safely inside authorized scope; audits check compliance against a standard; red-team exercises evaluate SOC detection and response.',
              'Use intentionally vulnerable isolated apps (or owned staging environments) for practice. Always write reproducible reports with impact, affected components, remediation steps, and re-test verification.',
            ],
            mechanisms: [
              'Triaging flow: confirm reproducibility -> check reachability & auth prerequisite -> assign business-adjusted priority -> patch -> add regression test -> re-verify.',
            ],
            unsafeVsSafe: {
              label: 'Prioritizing vulnerability backlog',
              unsafe: 'Block all CI releases on every CVSS >= 7.0 flag including unused dev test deps.',
              safe: 'Fast-track reachable internet-exposed prod flaws first while scheduling unreachable maintenance updates systematically.',
              whySafeWorks: 'Reduces real risk faster and prevents alert fatigue.',
            },
            preventionAndTesting: ['Require signed authorization before any security test; verify remediations explicitly before closing tickets.'],
            exercise: {
              prompt: 'Explain two cases where a CVSS 9.8 issue poses lower immediate business risk than a CVSS 7.2 issue.',
              solution: 'If the 9.8 library is unimported/dev-only inside an air-gapped tool while the 7.2 bug sits in an internet-facing login endpoint handling PII.',
            },
            quiz: {
              question: 'Which exercise specifically focuses on testing an organization detection and incident response capability?',
              options: ['Code formatting', 'Red-team exercise', 'Minification', 'Backup compression'],
              correctIndex: 1,
              explanation: 'Red teams test people, detection, and response processes end-to-end under strict rules of engagement.',
            },
            interviewPrompt: 'Contrast SAST, DAST, SCA, and fuzzing, including common false-positive causes for each.',
            references: [
              { title: 'FIRST CVSS v4.0', url: 'https://www.first.org/cvss/' },
              { title: 'OWASP Web Security Testing Guide', url: 'https://owasp.org/www-project-web-security-testing-guide/' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-15',
    number: 15,
    title: 'Secure Software Architecture and Zero Trust',
    level: 'Advanced',
    estimatedHours: 16,
    summary: 'Covers trust boundaries, threat-driven design, Zero Trust, identity-centric security, microservice/event/storage/multi-region security, tenant isolation, secrets/key architecture, resilience, reviews, and 5 reference architectures.',
    prerequisites: ['CYB-02', 'CYB-04', 'CYB-06', 'CYB-12'],
    pairedCoreLessons: ['LES-117'],
    pairedLabIds: ['cyb-lab-23', 'cloud-dr-multicloud'],
    standardsReferenced: ['NIST SP 800-207'],
    dedupNote: 'Extends LES-117 Zero Trust intro with 5 full domain reference architectures and operational trade-offs.',
    walkthroughs: [
      { title: '1. Secure E-Commerce Platform', summary: 'CDN/WAF edge, stateless APIs, authoritative server pricing, PSP tokenization, async fulfillment.', keyControls: ['WAF + rate limits', 'Webhook HMAC', 'Zero card PAN storage'] },
      { title: '2. Secure Banking Backend', summary: 'Double-entry ledger, maker-checker approvals, HSM/KMS envelope encryption, immutable audit store.', keyControls: ['mTLS everywhere', 'Separation of duties', 'Strong consistency + audit'] },
      { title: '3. Multi-Tenant SaaS Application', summary: 'Identity-aware gateway, tenant-bound JWT/session, RLS + tenant-prefixed caches and object keys.', keyControls: ['PostgreSQL RLS', 'Per-tenant rate limits', 'Automated cross-tenant tests'] },
      { title: '4. Secure Microservices Platform', summary: 'SPIFFE/mTLS workload identities, default-deny NetworkPolicies, gateway authn, service authz.', keyControls: ['Short-lived certs', 'OPA/Cedar policies', 'Central OTel traces'] },
      { title: '5. Global Payment Processing System', summary: 'Regional data residency, PCI zone isolation, idempotent multi-region queues, HSM key hierarchy.', keyControls: ['Network enclave', 'Idempotency + outbox', 'Active-passive/active DR tests'] },
    ],
    modules: [
      {
        id: 'CYB-15-M1',
        title: 'Identity-Centric Distributed Security Architecture',
        lessons: [
          {
            id: 'CYB-15-L01',
            title: 'Zero Trust Microservices, Event Security, Isolation and Trade-Offs',
            minutes: 60,
            summary: 'Balances Zero Trust cryptographic isolation against latency, certificate operations, and debugging complexity.',
            whyItMatters: 'Over-engineered meshes stall small teams, while trusting internal VPC IPs leaves distributed systems vulnerable to lateral spread.',
            objectives: [
              'Design mTLS service-to-service auth, encrypted event payloads, and tenant-isolated multi-region storage.',
              'Articulate operational trade-offs during architecture reviews.',
            ],
            keyTerms: [
              { term: 'Data Residency', meaning: 'Keeping personal/regulated records physically stored within approved regional jurisdictions.' },
              { term: 'Bulkhead Isolation', meaning: 'Partitioning compute, DBs, and queues so failure or breach in one zone cannot collapse all tenants.' },
            ],
            explanation: [
              'Events flowing through Kafka/SQS require authorization at publish AND consume boundaries, schema validation, and encryption/tokenization when carrying sensitive fields so broker snapshots do not become an unguarded data lake.',
              'Adopt Zero Trust incrementally: start with centralized identity/SSO + least privilege + TLS everywhere + secrets manager + audit logs, then introduce service meshes when service count and compliance justify operational overhead.',
            ],
            mechanisms: [
              'Carry verified trace/tenant context through signed internal tokens rather than trusting bare X-Tenant-Id headers from edge clients.',
            ],
            unsafeVsSafe: {
              label: 'Internal header trust across gateway',
              unsafe: 'Trust incoming X-User-Id header without stripping client-supplied copies at the edge.',
              safe: 'Strip untrusted identity headers at ingress and attach verified signed identity claims at gateway/workload layer.',
              whySafeWorks: 'Stops header-spoofing privilege escalation.',
            },
            preventionAndTesting: ['Run periodic architecture reviews covering failure recovery, key rotation drills, and cross-tenant isolation tests.'],
            exercise: {
              prompt: 'Name two operational costs of rolling out a full mTLS service mesh too early.',
              solution: 'Certificate/control-plane troubleshooting complexity and extra sidecar memory/latency overhead across every pod.',
            },
            quiz: {
              question: 'Why must API gateways strip client-supplied X-User-Id headers?',
              options: ['Saves bytes', 'Prevents external callers from spoofing internal identity headers', 'Improves DNS', 'Required by JSON'],
              correctIndex: 1,
              explanation: 'Only trusted ingress/auth components may assert verified caller identity.',
            },
            interviewPrompt: 'Architect a multi-tenant SaaS + global payment backend applying Zero Trust and explicit trade-offs.',
            references: [{ title: 'NIST SP 800-207 Zero Trust Architecture', url: 'https://csrc.nist.gov/publications/detail/sp/800-207/final' }],
          },
        ],
      },
    ],
  },
];
