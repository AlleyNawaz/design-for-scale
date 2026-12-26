import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const INFRA_SECURITY_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-117',
    domainId: 'DOM-18',
    courseId: 'CRS-30',
    moduleId: 'MOD-30-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-103', 'LES-115'],
    relatedLessonIds: ['LES-118', 'LES-107'],
    prevLessonId: 'LES-116',
    nextLessonId: 'LES-118',
    tags: ['zero-trust', 'mtls', 'secrets', 'network-policy', 'workload-identity'],
    title: 'Secrets Management, Network Security, Zero Trust and mTLS',
    summary: 'Replace static credentials with short-lived workload identities, dynamic KMS/Secrets Manager rotation, default-deny Kubernetes NetworkPolicies, and mutual TLS (mTLS) inside zero-trust cloud architectures.',
    outcomePreview: 'You will limit lateral movement blast radius when one pod or key leaks.',
    whyItMatters: 'Traditional perimeter firewalls fail once one internal pod is compromised; private subnets alone are NOT automatically secure.',
    learningObjectives: [
      'Replace static env credentials with IAM workload identity, Secrets Manager/Key Vault/Secret Manager, and zero-downtime rotation.',
      'Explain mutual TLS (mTLS) and default-deny lateral NetworkPolicies in zero-trust cloud networks.',
    ],
    prerequisiteReview: [
      { concept: 'VPCs, IAM & TLS', recap: 'Least-privilege IAM and PKI anchor cloud security.', lessonId: 'LES-103' },
    ],
    coreExplanation: {
      intuition: 'Castle walls (perimeter VPNs) fail if an intruder slips inside once. Zero trust asks every room door to verify an expiring ID badge (mTLS + workload identity).',
      definition: 'Zero-trust infrastructure authenticates and authorizes every internal service call independently using short-lived cryptographic identities (mTLS / OIDC workload federation), default-deny network policies, and rotated secrets.',
      keyTerms: [
        { term: 'mTLS', meaning: 'Mutual TLS where BOTH client and server present short-lived signed certificates.' },
        { term: 'Workload Identity', meaning: 'Cloud IAM federation (IRSA / Azure Workload Identity / GKE WI) eliminating static access keys.' },
      ],
      mechanics: [
        'Use dual-active DB passwords during rotation: add secret v2 -> roll apps -> verify zero v1 logins -> revoke v1.',
        'Default-deny Kubernetes NetworkPolicies block unexpected pod-to-pod lateral scanning unless explicitly permitted.',
      ],
      internalSteps: [
        'Pod mounts short-lived projected OIDC token automatically.',
        'Cloud IAM swaps token for temporary scoped credentials.',
        'Service calls peer over mTLS with verified SPIFFE identity.',
        'NetworkPolicy permits only explicit port + label pairs.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les117-mtls',
        kind: 'architecture',
        title: 'One-Way TLS vs Mutual TLS (mTLS)',
        caption: 'mTLS authenticates calling workloads cryptographically, not by fragile IP address alone.',
        explanation: 'Short-lived certs rotate automatically via mesh or workload identity agents.',
        items: [
          { label: 'Service A Pod', detail: 'Client cert (SPIFFE ID)', tone: 'accent' },
          { label: 'mTLS Channel', detail: 'Both sides verified', tone: 'ok' },
          { label: 'NetworkPolicy', detail: 'Default-deny lateral', tone: 'warn' },
          { label: 'Service B / DB', detail: 'Checks cert + RBAC', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Zero-downtime PostgreSQL password rotation',
        scenario: 'Security requires rotating prod DB credentials every 30 days with zero dropped requests.',
        steps: [
          'Provision alternating DB users (`app_a`, `app_b`).',
          'Rotate inactive user password in Secrets Manager, update active pointer.',
          'App pods refresh credentials gracefully, verify zero traffic on old user, rotate old next cycle.',
        ],
        conclusion: 'Dual-user rotation prevents hard lockouts during credential cutover.',
      },
    ],
    codeExamples: [
      {
        title: 'Default-deny NetworkPolicy evaluator (Node.js)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const allowed = [{ from: 'api', to: 'db', port: 5432 }];
function canConnect(from, to, port) {
  return allowed.some((r) => r.from === from && r.to === to && r.port === port);
}
console.log('api->db:', canConnect('api', 'db', 5432), 'web->db:', canConnect('web', 'db', 5432));`,
        explanation: [
          'Models explicit allow-listing over a default-deny baseline: `web` cannot reach `db` even inside the same private subnet.',
        ],
        expectedOutput: `api->db: true web->db: false`,
        executionVerified: true,
        complexity: { time: 'O(r)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Baseline defense-in-depth across AWS, Azure, and GCP.',
      realSystems: [
        { system: 'AWS Secrets Manager / Azure Key Vault / GCP Secret Manager', howUsed: 'Stores encrypted secrets with audit logs and automated rotation.' },
        { system: 'Workload Identity Federation', howUsed: 'Replaces long-lived JSON/IAM keys inside CI/CD and Kubernetes pods.' },
      ],
    },
    tradeoffs: {
      benefits: ['Drastically cuts leaked-key and lateral-movement risk.'],
      costsAndLimits: ['Certificate/mesh infrastructure adds debugging complexity and minor handshake CPU overhead.'],
      whenToUse: ['Production multi-service clusters, regulated data, and cross-account CI/CD.'],
      whenNotToUse: ['Skipping simple TLS/IAM basics before adopting a full service mesh.'],
      alternatives: [
        { option: 'VPC SG + Workload Identity (no mesh)', strengths: 'Simpler operations', weaknesses: 'No automatic L7 mTLS identity everywhere', bestFor: 'Small/medium cloud teams' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assuming a private subnet alone stops compromised pods from attacking databases.', whyItHappens: 'Trusting perimeter placement.', howToAvoid: 'Pair private subnets with least-privilege IAM, NetworkPolicies, and mTLS.' },
      { mistake: 'Committing static AWS/GCP access keys into CI secrets forever.', whyItHappens: 'Quick initial setup.', howToAvoid: 'Use OIDC Workload Identity Federation with short-lived tokens.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'How does mTLS differ from ordinary public HTTPS TLS?',
        options: ['Disables encryption', 'Both client and server present certificates to authenticate each other', 'Runs over HTTP only', 'Eliminates IAM'],
        correctIndex: 1,
        explanation: 'Mutual TLS verifies caller workload identity cryptographically.',
      },
      {
        id: 'q2',
        question: 'Why prefer Workload Identity over long-lived static API keys?',
        options: ['Never expires', 'Eliminates committed static keys via short-lived auto-rotated federated tokens', 'Cheaper disks', 'Bypasses audit logs'],
        correctIndex: 1,
        explanation: 'Short-lived tokens minimize leaked credential exposure windows.',
      },
    ],
    exercises: [
      {
        id: 'ex-les117-1',
        title: 'List 3 lateral-movement controls',
        prompt: 'An attacker compromises a public-facing `frontend` pod in Kubernetes. Name 3 controls stopping access to `payments-db`.',
        requirements: ['Use network, identity, and secret-scope defenses.'],
        hints: ['NetworkPolicy, separate ServiceAccount IAM, dual-user DB creds.'],
        evaluationCriteria: ['Three distinct defense-in-depth layers.'],
        solution: '1) Default-deny NetworkPolicy denying `frontend -> payments-db:5432`. 2) Scoped Workload Identity role with zero DB/secret read rights on `frontend`. 3) Separate Secrets Manager permissions audited via CloudTrail/Audit Logs.',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency cloud security architecture question.',
      qbankSubjects: ['security', 'cloud-devops'],
      commonPrompts: [
        'Explain zero-trust networking, mTLS vs TLS, and workload identity.',
        'How do you rotate production database credentials with zero downtime?',
      ],
      followUps: ['Shared responsibility model duties?', 'Private subnet vs NetworkPolicy?'],
    },
    furtherLearning: [
      { title: 'Container Security, Supply Chain Security (SBOM), SAST/DAST and CVEs', reason: 'Secure images and CI pipelines before code ever runs.', lessonId: 'LES-118' },
    ],
    references: [
      { title: 'NIST SP 800-207: Zero Trust Architecture', url: 'https://csrc.nist.gov/publications/detail/sp/800-207/final', kind: 'standard', note: 'Foundational zero-trust definition and principles.' },
      { title: 'Kubernetes Docs: Network Policies', url: 'https://kubernetes.io/docs/concepts/services-networking/network-policies/', kind: 'doc', note: 'Default-deny and pod label traffic rules.' },
    ],
  },
  {
    id: 'LES-118',
    domainId: 'DOM-18',
    courseId: 'CRS-30',
    moduleId: 'MOD-30-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-105', 'LES-117'],
    relatedLessonIds: ['LES-108', 'LES-116'],
    prevLessonId: 'LES-117',
    nextLessonId: 'LES-119',
    tags: ['supply-chain', 'sbom', 'sast', 'dast', 'cve', 'hardening'],
    title: 'Container Security, Supply Chain Security (SBOM), SAST/DAST and CVEs',
    summary: 'Harden runtime containers (read-only rootfs, dropped capabilities, seccomp), secure CI supply chains with lockfiles, SBOMs, and artifact signing, combine SAST/DAST/SCA scanning, and triage CVEs by real reachability.',
    outcomePreview: 'You will prioritize real exploitable CVEs instead of drowning in noisy severity alerts.',
    whyItMatters: 'Modern breaches frequently enter via compromised open-source packages, poisoned CI runners, or over-privileged root containers.',
    learningObjectives: [
      'Apply container runtime hardening: non-root user, read-only root filesystem, dropped Linux capabilities, and minimal base images.',
      'Integrate SCA/SAST/DAST, pinned lockfiles, SBOM generation, and artifact signing, triaging CVEs by reachability.',
    ],
    prerequisiteReview: [
      { concept: 'Multi-Stage Docker Builds', recap: 'Smaller images remove shells and compilers before deployment.', lessonId: 'LES-105' },
    ],
    coreExplanation: {
      intuition: 'An SBOM is a nutrition label listing every ingredient inside your software package. Reachability asks whether a recalled ingredient actually sits on the menu served to guests.',
      definition: 'Software supply chain security verifies provenance from commit to runtime: lockfiles pin versions, SAST scans source code, SCA checks dependencies, DAST tests running apps, SBOMs inventory components, and signatures prove CI origin.',
      keyTerms: [
        { term: 'SBOM', meaning: 'Machine-readable Software Bill of Materials (SPDX/CycloneDX) listing every package version.' },
        { term: 'SAST / DAST / SCA', meaning: 'Static source analysis / Dynamic live probing / Dependency composition auditing.' },
      ],
      mechanics: [
        'Drop Linux capabilities (`ALL`), set `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, and `runAsNonRoot: true`.',
        'Prioritize reachable exploitable CVEs above unreachable high-CVSS findings in unused build libraries.',
      ],
      internalSteps: [
        'Commit pinned lockfile -> SAST + SCA scan in CI.',
        'Build minimal multi-stage image -> generate SBOM.',
        'Sign artifact with short-lived CI OIDC identity (e.g., Sigstore Cosign).',
        'Admission controller verifies signature before Pod scheduling.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les118-supply',
        kind: 'flowchart',
        title: 'Secure Software Supply Chain Pipeline',
        caption: 'Verify signatures at deploy time so rogue unsigned images cannot enter production.',
        explanation: 'Defense-in-depth spans source, CI build, registry, and runtime admission.',
        items: [
          { label: 'Commit + Lockfile', detail: 'Pinned hashes', tone: 'default' },
          { label: 'SAST / SCA / DAST', detail: 'Static + deps + live', tone: 'warn' },
          { label: 'SBOM + Sign', detail: 'Provenance attestation', tone: 'accent' },
          { label: 'Verify at Deploy', detail: 'Hardened non-root Pod', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Triaging two CVE alerts calmly',
        scenario: 'Scanner flags CVSS 9.8 in an unused XML test parser vs CVSS 8.1 in the live HTTP router.',
        steps: [
          'Confirm the 9.8 parser is never shipped or reachable in prod container.',
          'Patch and roll out the reachable 8.1 router immediately first.',
          'Clean the unused test dep in normal maintenance afterward.',
        ],
        conclusion: 'Reachability triage focuses engineering energy on real attacker paths.',
      },
    ],
    codeExamples: [
      {
        title: 'CVE priority sorter by reachability then CVSS (Node.js)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const cves = [
  { id: 'CVE-1', cvss: 9.8, reachable: false },
  { id: 'CVE-2', cvss: 8.1, reachable: true },
];
const order = cves.sort((a, b) => Number(b.reachable) - Number(a.reachable) || b.cvss - a.cvss);
console.log('priority:', order.map((c) => c.id).join(' > '));`,
        explanation: [
          'Sorts reachable production vulnerabilities strictly ahead of unreachable higher-CVSS dev/unused findings.',
        ],
        expectedOutput: `priority: CVE-2 > CVE-1`,
        executionVerified: true,
        complexity: { time: 'O(n log n)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Protects cloud registries, CI/CD runners, and production clusters.',
      realSystems: [
        { system: 'Sigstore Cosign / Admission Policies', howUsed: 'Blocks unsigned or tampered container images from running in production.' },
        { system: 'CycloneDX / SPDX SBOMs', howUsed: 'Rapidly answers "which services contain library X?" during zero-day disclosures.' },
      ],
    },
    tradeoffs: {
      benefits: ['Defends against dependency confusion, poisoned artifacts, and privileged container escapes.'],
      costsAndLimits: ['Blocking CI on every minor unexploitable CVE stalls shipping; tune severity + reachability gates.'],
      whenToUse: ['Always for public cloud workloads and CI/CD pipelines.'],
      whenNotToUse: ['Never disable lockfile pinning or signature verification to "fix" broken builds quickly.'],
      alternatives: [
        { option: 'Vendor-managed distroless/serverless runtimes', strengths: 'Provider patches OS layers', weaknesses: 'Still must audit app deps', bestFor: 'Lean teams' },
      ],
    },
    commonMistakes: [
      { mistake: 'Blocking every deploy strictly on raw CVSS score regardless of reachability.', whyItHappens: 'Blind scanner defaults.', howToAvoid: 'Combine exploitability, internet exposure, and reachability.' },
      { mistake: 'Skipping lockfile commits (`package-lock.json` / `poetry.lock`).', whyItHappens: 'Trying to avoid merge conflicts.', howToAvoid: 'Commit lockfiles and audit dependency updates via PRs.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the primary purpose of generating an SBOM during CI builds?',
        options: ['Speed up DNS', 'Inventory every software dependency/version for rapid vulnerability response', 'Replace unit tests', 'Encrypt VPC traffic'],
        correctIndex: 1,
        explanation: 'SBOMs let teams pinpoint impacted services immediately when new CVEs emerge.',
      },
      {
        id: 'q2',
        question: 'Which tool type tests a *running* application from the outside for runtime vulnerabilities?',
        options: ['SAST', 'DAST', 'SBOM', 'Lockfile'],
        correctIndex: 1,
        explanation: 'Dynamic Application Security Testing probes live running endpoints.',
      },
    ],
    exercises: [
      {
        id: 'ex-les118-1',
        title: 'Harden a Kubernetes securityContext',
        prompt: 'List 4 settings to lock down a stateless web API container in Kubernetes.',
        requirements: ['Address root user, filesystem, privilege escalation, and capabilities.'],
        hints: ['runAsNonRoot, readOnlyRootFilesystem, allowPrivilegeEscalation, drop ALL.'],
        evaluationCriteria: ['All 4 concrete controls included.'],
        solution: '`runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`.',
      },
    ],
    interviewConnection: {
      summary: 'Growing platform security and DevSecOps interview area.',
      qbankSubjects: ['security', 'cloud-devops'],
      commonPrompts: [
        'How do you defend a CI/CD pipeline against supply-chain attacks?',
        'Differentiate SAST, DAST, SCA, and SBOM.',
      ],
      followUps: ['How do you prioritize 200 scanner CVE alerts?', 'Why drop ALL Linux capabilities?'],
    },
    furtherLearning: [
      { title: 'Queues vs Pub/Sub vs Event Logs (RabbitMQ vs Kafka Internals)', reason: 'Continue into event-driven streaming systems.', lessonId: 'LES-119' },
    ],
    references: [
      { title: 'SLSA Supply Chain Levels for Software Artifacts', url: 'https://slsa.dev/', kind: 'standard', note: 'Industry framework for build integrity and provenance.' },
      { title: 'OWASP Container Security Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html', kind: 'guide', note: 'Practical container runtime hardening rules.' },
    ],
  },
];
