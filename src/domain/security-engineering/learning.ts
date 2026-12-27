export const SIMULATION_LABEL =
  'Educational simulation. This page does not scan hosts, exploit systems, or run a live security operations center.';

export const STANDARDS_VERIFIED_ON = '2026-12-27';

export const SECURITY_JOURNEY = [
  'Assets and trust boundaries',
  'Identity and authorization',
  'Application and API defenses',
  'Cloud and supply chain',
  'Detection and incident response',
] as const;

export const SECURITY_FUNDAMENTALS = [
  {
    title: 'What cybersecurity means',
    body: 'Cybersecurity protects software, data, and operations from unauthorized access, tampering, and disruption. It is an engineering practice, not a product logo.',
  },
  {
    title: 'Confidentiality, integrity, and availability',
    body: 'Confidentiality limits who can read data. Integrity detects or prevents unauthorized change. Availability keeps a service usable. A control that helps one property can weaken another if it is applied carelessly.',
  },
  {
    title: 'Threats, vulnerabilities, and risk',
    body: 'A threat is a possible harmful event. A vulnerability is a weakness that can be used. Risk combines likelihood and impact. An exploit is a way to use a weakness. Controls reduce risk. They rarely remove it.',
  },
  {
    title: 'Defense in depth',
    body: 'One control fails. Teams combine identity, validation, network boundaries, encryption, logging, and recovery so a single mistake does not become a full incident.',
  },
  {
    title: 'Engineering versus operations',
    body: 'Security engineering designs and builds controls into the system. Security operations watches the running system, investigates alerts, and responds. Both need the same asset list and the same audit trail.',
  },
  {
    title: 'Common misconceptions',
    body: 'HTTPS does not authorize a caller. A Kubernetes Secret is not automatically encrypted application data. A passing unit test does not prove tenant isolation. Completing these labs does not make someone a certified security professional.',
  },
];

export const SECURITY_PATHS = [
  {
    id: 'foundations',
    title: 'Cybersecurity Foundations',
    prerequisites: ['HTTP basics', 'Published LES-114'],
    objectives: ['Name CIA properties.', 'Separate threat, vulnerability, and risk.', 'List defense-in-depth controls.'],
    courses: ['CYB-01', 'LES-114'],
    exercises: ['CIA coverage', 'Risk matrix'],
    projects: ['stu-ssdlc-project'],
    effort: 'About 12 hours if the learner already knows basic web requests.',
    competencies: ['Explain a control with a software example.', 'Write a simple risk statement.'],
  },
  {
    id: 'appsec',
    title: 'Application Security Engineer',
    prerequisites: ['HTML, cookies, and server request handling'],
    objectives: ['Prevent injection and XSS.', 'Configure sessions and headers.', 'Review insecure and secure examples.'],
    courses: ['CYB-07', 'LES-116'],
    exercises: ['Output encoding', 'Session cookie review'],
    projects: ['stu-secure-rest-api', 'stu-secure-upload'],
    effort: 'About 18 hours, assuming the existing web lessons are already familiar.',
    competencies: ['Reject unsafe input at a trust boundary.', 'Explain why a blacklist is not a fix.'],
  },
  {
    id: 'backend',
    title: 'Backend Security Engineer',
    prerequisites: ['API design and database access'],
    objectives: ['Enforce object-level authorization.', 'Filter responses.', 'Protect webhooks and tenants.'],
    courses: ['CYB-08', 'LES-080'],
    exercises: ['API authorization', 'Tenant isolation'],
    projects: ['stu-authz-boundary', 'stu-multitenant-saas-sec', 'stu-api-security-assess'],
    effort: 'About 20 hours after API and database fundamentals.',
    competencies: ['Deny cross-tenant reads.', 'Keep authorization on the server.'],
  },
  {
    id: 'cloud',
    title: 'Cloud Security Engineer',
    prerequisites: ['Step 42 cloud fundamentals'],
    objectives: ['Apply shared responsibility.', 'Review IAM and public storage.', 'Check Kubernetes RBAC and network policy.'],
    courses: ['CYB-12', 'LES-117', 'LES-118'],
    exercises: ['Cloud configuration review'],
    projects: ['stu-cloud-config-review', 'stu-k8s-security'],
    effort: 'About 16 hours. No cloud account is required.',
    competencies: ['Flag public storage and wildcard identity.', 'Separate provider duties from customer duties.'],
  },
  {
    id: 'architect',
    title: 'Security Architect',
    prerequisites: ['System design basics', 'LES-114'],
    objectives: ['Draw trust boundaries.', 'Write a threat model.', 'Record residual risk.'],
    courses: ['CYB-02', 'CYB-13'],
    exercises: ['Threat modeling lab', 'Workbench security review'],
    projects: ['stu-ecommerce-threat-model', 'stu-distributed-sec-review'],
    effort: 'About 18 hours, including one architecture review write-up.',
    competencies: ['Identify missing controls on a diagram.', 'State remaining risk after mitigation.'],
  },
  {
    id: 'devsecops',
    title: 'DevSecOps Engineer',
    prerequisites: ['CI/CD basics from Step 34'],
    objectives: ['Pin dependencies.', 'Keep secrets out of Git.', 'Review build integrity.'],
    courses: ['CYB-14', 'LES-118'],
    exercises: ['Supply-chain checklist'],
    projects: ['stu-secure-cicd', 'stu-supply-chain-review'],
    effort: 'About 16 hours. Pipelines stay educational simulations.',
    competencies: ['Explain why a lockfile matters.', 'Describe a secret leak response.'],
  },
  {
    id: 'soc',
    title: 'Security Operations Analyst',
    prerequisites: ['Step 39 observability basics'],
    objectives: ['Triage synthetic alerts.', 'Separate false positives.', 'Write an incident summary.'],
    courses: ['CYB-16'],
    exercises: ['Synthetic event review'],
    projects: ['stu-sec-monitoring'],
    effort: 'About 12 hours. Events are labeled synthetic.',
    competencies: ['Prioritize an alert from evidence.', 'Avoid treating a single log line as proof.'],
  },
  {
    id: 'detection',
    title: 'Detection Engineer',
    prerequisites: ['Log fields and time windows'],
    objectives: ['Write a simple detection rule.', 'Measure false positives.', 'Map coverage gaps.'],
    courses: ['CYB-16'],
    exercises: ['Detection rule builder'],
    projects: ['stu-sec-monitoring'],
    effort: 'About 14 hours.',
    competencies: ['Define a rule with a threshold and a time window.', 'Name a missed detection case.'],
  },
  {
    id: 'ir',
    title: 'Incident Response Engineer',
    prerequisites: ['Logging basics'],
    objectives: ['Follow the response lifecycle.', 'Preserve evidence.', 'Coordinate recovery.'],
    courses: ['CYB-16', 'CYB-17'],
    exercises: ['Incident investigation'],
    projects: ['stu-ir-investigation'],
    effort: 'About 14 hours.',
    competencies: ['Order response phases.', 'Keep a custody note for synthetic evidence.'],
  },
  {
    id: 'ai-security',
    title: 'AI Security Engineer',
    prerequisites: ['Step 41 RAG and tool basics'],
    objectives: ['Treat retrieved text as untrusted.', 'Allowlist tools.', 'Filter tenant documents before retrieval.'],
    courses: ['CYB-19', 'LES-130'],
    exercises: ['AI control review'],
    projects: ['stu-secure-rag'],
    effort: 'About 16 hours. No live model is required.',
    competencies: ['Refuse a tool call that was not authorized.', 'Keep secrets out of prompts.'],
  },
  {
    id: 'interview',
    title: 'Security Engineering Interview Preparation',
    prerequisites: ['Application and identity basics'],
    objectives: ['Answer design and incident questions with trade-offs.', 'Name common mistakes.'],
    courses: ['path-security', 'path-security-engineering'],
    exercises: ['Question Bank security items'],
    projects: ['stu-ssdlc-project'],
    effort: 'About 10 hours of review after the labs.',
    competencies: ['Secure a REST API in an interview.', 'Investigate suspicious login activity.'],
  },
];

export const STANDARDS_LIBRARY = [
  {
    name: 'OWASP Top 10:2025',
    version: '2025',
    purpose: 'Current web application risk awareness list. Verified on the OWASP Top 10 project page.',
    url: 'https://owasp.org/projects/top-ten',
  },
  {
    name: 'OWASP API Security Top 10',
    version: '2023',
    purpose: 'Current API risk list. The OWASP API Security project page still presents the 2023 edition.',
    url: 'https://owasp.org/projects/api-security-project',
  },
  {
    name: 'OWASP Top 10 for LLM Applications',
    version: '2026',
    purpose: 'Current LLM application risk list, published August 2026. The 2025 list is previous.',
    url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/',
  },
  {
    name: 'NIST Cybersecurity Framework',
    version: '2.0',
    purpose: 'Governance and risk outcomes: Govern, Identify, Protect, Detect, Respond, Recover.',
    url: 'https://www.nist.gov/cyberframework',
  },
  {
    name: 'NIST SP 800-63B-4',
    version: 'SP 800-63-4',
    purpose: 'Authentication and authenticator guidance for digital identity.',
    url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
  },
  {
    name: 'MITRE ATT&CK',
    version: 'Knowledge base',
    purpose: 'Describes adversary tactics and techniques for detection planning. It is not an exploit guide in this app.',
    url: 'https://attack.mitre.org/',
  },
  {
    name: 'MITRE CWE',
    version: 'Knowledge base',
    purpose: 'Names software weakness types such as injection and authorization flaws.',
    url: 'https://cwe.mitre.org/',
  },
  {
    name: 'CVE and CVSS',
    version: 'Public vulnerability identifiers and severity scores',
    purpose: 'Identify a published vulnerability and discuss severity. CVSS is not a local risk score by itself.',
    url: 'https://www.cve.org/',
  },
  {
    name: 'CISA',
    version: 'Advisories',
    purpose: 'Public defensive guidance and incident advisories.',
    url: 'https://www.cisa.gov/',
  },
  {
    name: 'ISO/IEC 27001',
    version: 'Information security management',
    purpose: 'Management-system concepts. This app does not certify organizations.',
    url: 'https://www.iso.org/standard/27001',
  },
  {
    name: 'IETF RFC 8446 and RFC 9700',
    version: 'TLS 1.3 and OAuth security BCP',
    purpose: 'Secure transport and OAuth authorization guidance.',
    url: 'https://www.rfc-editor.org/rfc/rfc9700.html',
  },
  {
    name: 'Kubernetes security documentation',
    version: 'Official docs',
    purpose: 'RBAC, Pod Security Standards, NetworkPolicy, and secret handling.',
    url: 'https://kubernetes.io/docs/concepts/security/',
  },
  {
    name: 'OpenSSF and SLSA',
    version: 'Supply-chain guidance',
    purpose: 'Build integrity, provenance, and dependency hygiene.',
    url: 'https://slsa.dev/',
  },
];

export const SYNTHETIC_EVENTS = [
  { id: 'evt-1', time: '10:01', actor: 'user-17', action: 'login_failed', source: 'auth', note: 'Synthetic failed login' },
  { id: 'evt-2', time: '10:02', actor: 'user-17', action: 'login_failed', source: 'auth', note: 'Synthetic failed login' },
  { id: 'evt-3', time: '10:02', actor: 'user-17', action: 'login_failed', source: 'auth', note: 'Synthetic failed login' },
  { id: 'evt-4', time: '10:03', actor: 'user-17', action: 'login_failed', source: 'auth', note: 'Synthetic failed login' },
  { id: 'evt-5', time: '10:04', actor: 'user-17', action: 'login_success', source: 'auth', note: 'Synthetic success after failures' },
  { id: 'evt-6', time: '10:05', actor: 'user-17', action: 'export_all', source: 'api', note: 'Synthetic bulk export' },
  { id: 'evt-7', time: '10:08', actor: 'svc-ci', action: 'deploy', source: 'ci', note: 'Synthetic routine deploy' },
] as const;

export const RELATED_LINKS = {
  lessons: ['LES-114', 'LES-115', 'LES-116', 'LES-117', 'LES-118', 'LES-081', 'LES-082', 'LES-130'],
  courses: ['CYB-01', 'CYB-02', 'CYB-07', 'CYB-08', 'CYB-12', 'CYB-16', 'CYB-19'],
  cases: ['ecs-log4shell-2021', 'ecs-secure-api-hypothetical', 'ecs-ecommerce-threat-hypothetical', 'ecs-secure-rag-hypothetical'],
};

export const INTERVIEW_PROMPTS = [
  'How would you secure a REST API?',
  'How would you investigate suspicious authentication activity?',
  'How would you protect a multi-tenant application?',
  'How would you design secure service-to-service authentication?',
  'How would you prevent secrets from entering a Git repository?',
  'How would you respond to an exposed cloud credential?',
  'How would you secure a Kubernetes deployment?',
  'How would you design a secure RAG application?',
];

export const SECURITY_DOMAINS = [
  { id: 'A', title: 'Cybersecurity fundamentals', courses: ['CYB-01', 'LES-114'], focus: 'CIA, threats, controls, and defense in depth with software examples.' },
  { id: 'B', title: 'Networking and infrastructure security', courses: ['CYB-09', 'LES-115'], focus: 'TLS, DNS, segmentation, reverse proxies, and Zero Trust paths.' },
  { id: 'C', title: 'Application security', courses: ['CYB-07', 'LES-116'], focus: 'Validation, encoding, sessions, injection, XSS, CSRF, SSRF, and headers.' },
  { id: 'D', title: 'Identity and access security', courses: ['CYB-05', 'CYB-06', 'LES-081', 'LES-082'], focus: 'Authentication, authorization, tokens, RBAC, ABAC, and least privilege.' },
  { id: 'E', title: 'Cryptography and secure communication', courses: ['CYB-03', 'CYB-04', 'LES-115'], focus: 'When to hash, encrypt, sign, and rotate keys. Do not invent algorithms.' },
  { id: 'F', title: 'Secure backend and API engineering', courses: ['CYB-08', 'LES-080'], focus: 'Object authorization, response filtering, webhooks, and tenant isolation.' },
  { id: 'G', title: 'Cloud and infrastructure security', courses: ['CYB-12', 'LES-117'], focus: 'Shared responsibility, IAM, storage, containers, and Kubernetes boundaries.' },
  { id: 'H', title: 'Software supply chain security', courses: ['CYB-13', 'LES-118'], focus: 'Lockfiles, inventory, signed artifacts, and pipeline secret scanning.' },
  { id: 'I', title: 'Database and data security', courses: ['CYB-11', 'CYB-18'], focus: 'Least-privilege accounts, RLS, masking, retention, and audit logs.' },
  { id: 'J', title: 'AI and LLM application security', courses: ['CYB-19', 'LES-130'], focus: 'Prompt injection, tenant-filtered retrieval, tool allowlists, and output checks.' },
  { id: 'K', title: 'Security operations and detection', courses: ['CYB-16', 'LES-110'], focus: 'Synthetic event triage, correlation, detection rules, and alert priority.' },
  { id: 'L', title: 'Incident response and forensics', courses: ['CYB-16', 'CYB-17'], focus: 'Lifecycle, evidence preservation, custody notes, and recovery. Do not hide activity.' },
  { id: 'M', title: 'Governance, risk, and compliance', courses: ['CYB-20', 'LES-114'], focus: 'Risk treatment, NIST CSF 2.0 concepts, and the limit of educational compliance notes.' },
  { id: 'N', title: 'Secure architecture and threat modeling', courses: ['CYB-02', 'CYB-15', 'LES-114'], focus: 'Trust boundaries, STRIDE, mitigations, and residual risk on the workbench.' },
] as const;

export const INTERVIEW_GUIDES = [
  {
    prompt: 'How would you secure a REST API?',
    reasoning: 'Authenticate the caller, authorize the specific object on the server, validate the body, filter the response, rate-limit abuse, and log security events without secrets.',
    tradeoff: 'Strict checks add latency and can fail closed when identity is unavailable.',
    mistake: 'Hiding an admin button and leaving the admin endpoint open.',
  },
  {
    prompt: 'How would you investigate suspicious authentication activity?',
    reasoning: 'Correlate failed logins, later success, privilege, and follow-on actions for the same actor and time window. Preserve the relevant logs.',
    tradeoff: 'A low threshold catches more attacks and more false positives.',
    mistake: 'Closing the alert because the later login succeeded.',
  },
  {
    prompt: 'How would you protect a multi-tenant application?',
    reasoning: 'Bind every read and write to the caller tenant, scope cache keys, and test a second tenant. Do not trust a client-supplied tenant id.',
    tradeoff: 'A shared schema is cheaper and needs stronger row filters than separate stores.',
    mistake: 'Filtering only the main GET path and skipping export or search.',
  },
  {
    prompt: 'How would you design secure service-to-service authentication?',
    reasoning: 'Give each workload a short-lived identity, authenticate the peer, authorize the call, and prefer mTLS or an equivalent signed identity over a shared static secret.',
    tradeoff: 'Identity infrastructure adds operational work and removes implicit network trust.',
    mistake: 'Trusting an internal network or a client-supplied identity header.',
  },
  {
    prompt: 'How would you prevent secrets from entering a Git repository?',
    reasoning: 'Keep secrets in a secret store, scan commits and history, block the merge, rotate any leaked value, and never print secrets in CI logs.',
    tradeoff: 'Scanners have false positives and still need a human rotation process.',
    mistake: 'Deleting the commit and leaving the leaked credential valid.',
  },
  {
    prompt: 'How would you respond to an exposed cloud credential?',
    reasoning: 'Revoke or rotate the credential, review audit logs for use, rotate dependent secrets, contain persistence, and write a timeline from copied evidence.',
    tradeoff: 'Immediate revocation can interrupt a running workload until a new identity is issued.',
    mistake: 'Waiting for a perfect root-cause story before containment.',
  },
  {
    prompt: 'How would you secure a Kubernetes deployment?',
    reasoning: 'Limit RBAC, restrict pod privileges, apply network policy, keep images patched, store secrets outside images, and log administrative actions.',
    tradeoff: 'Tighter policies need accurate labels and can block a mislabeled workload.',
    mistake: 'Using a cluster-admin binding to make a demo work.',
  },
  {
    prompt: 'How would you design a secure RAG application?',
    reasoning: 'Filter documents by tenant before retrieval, treat retrieved text as untrusted, allowlist tools, validate output, keep secrets out of prompts, and cap consumption.',
    tradeoff: 'Filters and approval gates add delay and reduce convenience.',
    mistake: 'Asking the model to ignore documents the caller cannot read.',
  },
] as const;
