import type { LessonV2 } from '@/domain/lesson-v2-schema';

export const IAC_DEPLOYMENTS_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-108',
    domainId: 'DOM-16',
    courseId: 'CRS-27',
    moduleId: 'MOD-27-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-054', 'LES-106'],
    relatedLessonIds: ['LES-109', 'LES-117'],
    prevLessonId: 'LES-107',
    nextLessonId: 'LES-109',
    tags: ['terraform', 'iac', 'state-locking', 'drift', 'gitops'],
    title: 'Infrastructure as Code (Terraform), State Locking and GitOps',
    summary: 'Manage cloud infrastructure declaratively using Terraform modules, remote encrypted state backends, state locking, drift detection, native alternatives (CloudFormation/CDK/Bicep), and pull-based GitOps loops (ArgoCD/Flux).',
    outcomePreview: 'You will review Terraform plans safely and isolate dev/staging/prod state cleanly.',
    whyItMatters: 'Manual console clicks create undocumented snowflake environments, and concurrent `terraform apply` runs without state locking corrupt production infrastructure.',
    learningObjectives: [
      'Explain remote state storage, locking, secret-exposure risks in state files, and drift detection.',
      'Compare push-based CI deployments with pull-based GitOps reconciliation (ArgoCD/Flux).',
    ],
    prerequisiteReview: [
      { concept: 'Git PR Workflows & CI', recap: 'Infrastructure changes pass peer review and plan previews before applying.', lessonId: 'LES-054' },
    ],
    coreExplanation: {
      intuition: 'IaC treats cloud networks and databases like version-controlled blueprints. State files remember what was actually built so the next change calculates only the safe diff.',
      definition: 'Declarative IaC (Terraform, CloudFormation, Azure Bicep) defines desired end state rather than step-by-step scripts. Remote backends (encrypted S3/GCS/Azure Blob) paired with locks (DynamoDB/native lock) serialize concurrent applies.',
      keyTerms: [
        { term: 'Configuration Drift', meaning: 'Divergence caused when someone edits cloud resources manually outside IaC.' },
        { term: 'State Locking', meaning: 'Mutual exclusion lock blocking two engineers or CI jobs from corrupting state simultaneously.' },
        { term: 'GitOps', meaning: 'Pull-based controller continuously reconciling cluster state to match a Git repo.' },
      ],
      mechanics: [
        'Terraform state files can store sensitive resource attributes in plaintext; always encrypt remote state at rest and restrict IAM access tightly.',
        'IaC does NOT automatically stop destructive changes (e.g., accidental DB replacement): always review `- / + destroy/replace` lines inside `terraform plan` and enable deletion protection.',
      ],
      internalSteps: [
        'Developer opens PR modifying Terraform module.',
        'CI runs `terraform fmt`, `validate`, security checks, and posts `terraform plan` diff.',
        'Merge acquires remote state lock and runs `terraform apply`.',
        'Scheduled drift check alerts if manual console edits appear.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les108-iac',
        kind: 'flowchart',
        title: 'Safe Terraform Plan / Lock / Apply Pipeline',
        caption: 'Separate state files per environment limit blast radius cleanly.',
        explanation: 'Never commit `.tfstate` or cloud credentials into Git repositories.',
        items: [
          { label: 'Git PR', detail: 'Reviewed HCL change', tone: 'default' },
          { label: 'Plan & Policy Check', detail: 'Inspect +/-/destroy diff', tone: 'warn' },
          { label: 'Remote State Lock', detail: 'Prevent parallel apply', tone: 'accent' },
          { label: 'Cloud Infra', detail: 'VPC, DB, K8s reconciled', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Preventing accidental prod database replacement',
        scenario: 'Changing an engine version flag forces Terraform to show `-/+ must be replaced` on primary RDS.',
        steps: [
          'Catch `must be replaced` during PR plan review.',
          'Enable `prevent_destroy = true` lifecycle guard and cloud deletion protection.',
          'Use blue-green DB upgrade or snapshot restore strategy instead.',
        ],
        conclusion: 'Plan review + lifecycle guards turn IaC from risky automation into safe engineering.',
      },
    ],
    codeExamples: [
      {
        title: 'Configuration drift diff checker (Node.js)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const desired = { instance: 't3.medium', replicas: 3, publicDb: false };
const actual = { instance: 't3.large', replicas: 3, publicDb: true };
const drift = Object.keys(desired)
  .filter((k) => desired[k] !== actual[k])
  .map((k) => k + ':' + actual[k] + '->' + desired[k]);
console.log('drift:', drift.join(', '));`,
        explanation: [
          'Compares desired declared infrastructure against observed state to flag manual console drift before applying.',
        ],
        expectedOutput: `drift: instance:t3.large->t3.medium, publicDb:true->false`,
        executionVerified: true,
        complexity: { time: 'O(k)', space: 'O(k)' },
      },
    ],
    practicalApplication: {
      summary: 'Cross-cloud standard alongside native AWS CloudFormation/CDK, Azure Bicep, and GCP tooling.',
      realSystems: [
        { system: 'Terraform / OpenTofu', howUsed: 'Single declarative workflow managing AWS, Azure, GCP, DNS, and SaaS resources.' },
        { system: 'ArgoCD / Flux (GitOps)', howUsed: 'Pulls Kubernetes manifests continuously without giving external CI cluster-admin push keys.' },
      ],
    },
    tradeoffs: {
      benefits: ['Auditable reviews, reproducible DR rebuilds, consistent staging/prod parity.'],
      costsAndLimits: ['State files hold sensitive metadata and require strict IAM/encryption plus careful blast-radius splitting.'],
      whenToUse: ['Any shared staging or production cloud environment.'],
      whenNotToUse: ['Rapid throwaway local sandboxes with explicit zero-prod scope.'],
      alternatives: [
        { option: 'AWS CDK / Azure Bicep / CloudFormation', strengths: 'Deep native provider parity', weaknesses: 'Single-cloud lock-in', bestFor: 'Single-provider organizations' },
      ],
    },
    commonMistakes: [
      { mistake: 'Committing `.tfstate` files directly to Git.', whyItHappens: 'Skipping remote backend setup.', howToAvoid: 'Use encrypted remote object storage with locking and least-privilege IAM.' },
      { mistake: 'Putting every resource in one giant monolithic state file.', whyItHappens: 'Early convenience.', howToAvoid: 'Split state by blast radius (network, data, app) and environment.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why must remote Terraform backends enable state locking?',
        options: ['Reduces egress fees', 'Prevents two concurrent applies from corrupting infrastructure state', 'Encrypts TLS', 'Replaces Git'],
        correctIndex: 1,
        explanation: 'Locks serialize concurrent state writes across CI runners and teammates.',
      },
      {
        id: 'q2',
        question: 'How does pull-based GitOps improve security over push-based CI deploys?',
        options: ['Skips code review', 'External CI never needs broad cluster-admin credentials; the in-cluster controller pulls signed repo state', 'Removes Kubernetes', 'Prevents all app bugs'],
        correctIndex: 1,
        explanation: 'Pull controllers limit credential exposure and continuously correct drift.',
      },
    ],
    exercises: [
      {
        id: 'ex-les108-1',
        title: 'Isolate blast radius across environments',
        prompt: 'Split a monorepo Terraform setup managing VPC, RDS, and API for dev, staging, and prod.',
        requirements: ['Separate state keys and restrict prod applies.'],
        hints: ['Group by lifecycle speed + risk: network/data change slower than stateless apps.'],
        evaluationCriteria: ['Clear per-env and per-layer state boundaries.'],
        solution: 'Use separate folders/state keys: `env/{dev,staging,prod}/{network,data,app}` with encrypted remote backend, state locking, and required PR approvals for prod.',
      },
    ],
    interviewConnection: {
      summary: 'Standard cloud architect and DevOps engineering probe.',
      qbankSubjects: ['cloud-devops', 'security'],
      commonPrompts: [
        'Explain Terraform remote state, locking, drift detection, and secret hygiene.',
        'Compare push-based CI/CD vs pull-based GitOps (ArgoCD/Flux).',
      ],
      followUps: ['How do you prevent accidental database deletion via IaC?', 'Terraform vs CDK/Bicep?'],
    },
    furtherLearning: [
      { title: 'Rolling, Blue-Green, Canary Deployments and Platform Engineering', reason: 'Ship app and DB schema changes safely with zero downtime.', lessonId: 'LES-109' },
    ],
    references: [
      { title: 'Terraform Documentation: Remote State & Locking', url: 'https://developer.hashicorp.com/terraform/language/state/remote', kind: 'doc', note: 'Official state security, backends, and locking docs.' },
      { title: 'Argo CD Documentation: GitOps Core Concepts', url: 'https://argo-cd.readthedocs.io/en/stable/core_concepts/', kind: 'doc', note: 'Pull-based Kubernetes reconciliation loop.' },
    ],
  },
  {
    id: 'LES-109',
    domainId: 'DOM-16',
    courseId: 'CRS-27',
    moduleId: 'MOD-27-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-107', 'LES-108'],
    relatedLessonIds: ['LES-110', 'LES-117'],
    prevLessonId: 'LES-108',
    nextLessonId: 'LES-110',
    tags: ['deployments', 'canary', 'blue-green', 'migrations', 'platform-engineering'],
    title: 'Rolling, Blue-Green, Canary Deployments and Platform Engineering',
    summary: 'Match rolling, blue-green, canary, and feature-flag rollouts to blast radius and rollback speed; execute zero-downtime expand-and-contract database migrations; and design golden-path internal developer platforms (IDPs).',
    outcomePreview: 'You will ship risky production changes safely with instant rollback guarantees.',
    whyItMatters: 'Most production incidents occur immediately after deployments or destructive database schema changes.',
    learningObjectives: [
      'Compare rolling, blue-green, canary, and feature-flag deployments on blast radius, cost, and rollback speed.',
      'Design 4-phase expand-and-contract database migrations so old and new application versions coexist safely.',
    ],
    prerequisiteReview: [
      { concept: 'Kubernetes Probes & IaC', recap: 'Readiness gates and reviewed IaC keep deployments predictable.', lessonId: 'LES-107' },
    ],
    coreExplanation: {
      intuition: 'Canary deploys seat one table in the renovated kitchen before opening the whole room. Expand-and-contract keeps both old and new doors open until every guest finishes moving through.',
      definition: 'Progressive delivery decouples code deployment from full user exposure. Expand-and-contract splits breaking DB schema edits into additive deploy -> backfill -> switch reads -> cleanup after rollback window closes.',
      keyTerms: [
        { term: 'Canary Deployment', meaning: 'Gradually shifting small traffic shares (1% -> 5% -> 25% -> 100%) while watching real error/latency SLOs.' },
        { term: 'Golden Path (IDP)', meaning: 'Opinionated self-service template encoding logging, TLS, CI, and security defaults without blocking escape hatches.' },
      ],
      mechanics: [
        'Never run destructive `DROP COLUMN` or rename in the same release as app code changes; old pods running during rollback crash immediately.',
        'Feature flags separate deployment (artifact live) from release (user-visible behavior enabled).',
        'After a rolling, blue-green, or canary rollout, verify health checks and a critical user path. If error rate or latency crosses the abort line, stop the rollout and restore the previous artifact. A successful pipeline build does not prove the new version is safe in production.',
      ],
      internalSteps: [
        'Expand: add nullable new column alongside old column.',
        'Dual-write: deploy code writing both columns + backfill old rows.',
        'Switch reads to new column with canary SLO monitoring.',
        'Contract: drop old column in a later deploy after rollback window ends.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les109-canary',
        kind: 'flowchart',
        title: 'Progressive Canary Traffic Ramp',
        caption: 'Auto-rollback drops canary weight straight to 0% if SLO alerts fire.',
        explanation: 'Lower blast radius at much less compute cost than full 2x blue-green fleets.',
        items: [
          { label: '1% Canary', detail: 'Smoke + errors', tone: 'warn' },
          { label: '10% Canary', detail: 'p99 latency check', tone: 'accent' },
          { label: '50% Split', detail: 'DB load check', tone: 'default' },
          { label: '100% Live', detail: 'Old fleet drained', tone: 'ok' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Zero-downtime rename of `full_name` to `display_name`',
        scenario: 'Live API receives 2,000 RPS during rename.',
        steps: [
          'Migration 1: add nullable `display_name`.',
          'Deploy v2: write both columns, read `display_name ?? full_name`.',
          'Backfill historical nulls, switch reads cleanly.',
          'Next week after rollback closes: drop `full_name`.',
        ],
        conclusion: 'Zero locked tables and safe instant rollback at every step.',
      },
    ],
    codeExamples: [
      {
        title: 'Canary traffic split calculator (Node.js)',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const total = 1000;
const canaryPct = 5;
console.log(
  'split:',
  'stable=' + Math.round((total * (100 - canaryPct)) / 100) +
    ', canary=' + Math.round((total * canaryPct) / 100),
);`,
        explanation: [
          'Routes 5% of real traffic to canary pods while 95% stays safely on the proven stable version.',
        ],
        expectedOutput: `split: stable=950, canary=50`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Core release engineering standard across cloud platforms.',
      realSystems: [
        { system: 'Argo Rollouts / AWS CodeDeploy', howUsed: 'Automates canary steps with Prometheus/CloudWatch abort gates.' },
        { system: 'Internal Developer Platforms', howUsed: 'Self-service golden paths baking security, probes, and observability into new services.' },
      ],
    },
    tradeoffs: {
      benefits: ['Tiny incident blast radius and fast deterministic rollbacks.'],
      costsAndLimits: ['Expand-and-contract requires multi-deploy discipline instead of one PR.'],
      whenToUse: ['Production customer-facing APIs and high-availability databases.'],
      whenNotToUse: ['Prototype scripts with zero live traffic.'],
      alternatives: [
        { option: 'Blue-Green', strengths: 'Instant 0->100% cutover', weaknesses: '2x compute cost, wide blast radius on bugs', bestFor: 'Short cutover windows with strict testing' },
      ],
    },
    commonMistakes: [
      { mistake: 'Dropping a column in the same deploy that stops reading it.', whyItHappens: 'Forgetting old pods still run during rollback.', howToAvoid: 'Use expand-and-contract across separate deploys.' },
      { mistake: 'Building rigid IDP wrappers that hide cloud primitives completely.', whyItHappens: 'Over-abstracting too early.', howToAvoid: 'Provide paved golden paths with clear escape hatches.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which strategy exposes a bug to the smallest share of live users while keeping extra compute cost low?',
        options: ['Big-bang recreate', 'Canary deployment', 'Blue-green full swap', 'Manual SSH copy'],
        correctIndex: 1,
        explanation: 'Canary ramps small traffic percentages (1 to 5%) using only a few extra pods.',
      },
      {
        id: 'q2',
        question: 'When is it safe to drop the old column in an expand-and-contract migration?',
        options: ['Immediately before deploying v2', 'In the same script as adding the new column', 'Only after all old pods are gone and the rollback window closes', 'Never'],
        correctIndex: 2,
        explanation: 'Dropping early breaks running old pods and destroys instant rollback safety.',
      },
    ],
    exercises: [
      {
        id: 'ex-les109-1',
        title: 'Plan a rollback-safe schema change',
        prompt: 'Write the 4-step sequence to split `address` into `street` and `postal_code` with zero downtime.',
        requirements: ['Must stay rollback-safe at every deploy.'],
        hints: ['Expand -> dual-write/backfill -> read-switch -> contract.'],
        evaluationCriteria: ['All 4 stages ordered properly.'],
        solution: '1) Add nullable `street`, `postal_code`. 2) Dual-write old + new and backfill history. 3) Switch reads to new columns with canary check. 4) Drop `address` once rollback closes.',
      },
    ],
    interviewConnection: {
      summary: 'Top senior backend/DevOps production readiness question.',
      qbankSubjects: ['cloud-devops', 'dbms-sql'],
      commonPrompts: [
        'Compare rolling, blue-green, and canary deployments.',
        'How do you perform a zero-downtime destructive database column rename?',
      ],
      followUps: ['Feature flags vs canary releases?', 'What makes an IDP golden path succeed?'],
    },
    furtherLearning: [
      { title: 'Secrets Management, Network Security, Zero Trust and mTLS', reason: 'Harden workloads running on your cloud platform.', lessonId: 'LES-117' },
    ],
    references: [
      { title: 'Martin Fowler: Canary Release & Parallel Change', url: 'https://martinfowler.com/bliki/CanaryRelease.html', kind: 'guide', note: 'Classic progressive delivery and expand-contract pattern reference.' },
      { title: 'AWS Prescriptive Guidance: Deployment Strategies', url: 'https://docs.aws.amazon.com/whitepapers/latest/overview-deployment-options/welcome.html', kind: 'guide', note: 'Trade-offs across rolling, blue-green, and canary deployments.' },
    ],
  },
];
