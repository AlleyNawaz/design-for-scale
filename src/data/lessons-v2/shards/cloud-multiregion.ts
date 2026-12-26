import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const CLOUD_MULTIREGION_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-102',
    domainId: 'DOM-15',
    courseId: 'CRS-25',
    moduleId: 'MOD-25-01',
    lessonType: 'architecture',
    difficulty: 'Beginner',
    estimatedMinutes: 45,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-096', 'LES-043'],
    relatedLessonIds: ['LES-103', 'LES-104'],
    prevLessonId: 'LES-101',
    nextLessonId: 'LES-103',
    tags: ['cloud', 'iaas', 'paas', 'saas', 'regions', 'az', 'serverless', 'compute'],
    title: 'Cloud Service Models (IaaS, PaaS, SaaS), Regions, AZs and Compute',
    summary: 'Separate IaaS, PaaS, and SaaS shared responsibility clearly, design across Availability Zones (AZs) inside a Region, and choose honestly among VMs, containers, and serverless compute.',
    outcomePreview: 'You will place redundant tiers across independent AZ fault domains and pick compute models matching cold-start and ops budgets.',
    whyItMatters: 'Putting both primary and standby databases inside the same Availability Zone turns one power outage or rack failure into total downtime.',
    learningObjectives: [
      'Compare IaaS, PaaS, and SaaS across operational control and shared security responsibility.',
      'Distinguish Cloud Regions (geographic distance, data residency) from Availability Zones (isolated power/cooling/fiber inside one region).',
      'Compare VMs, Containers, and Serverless Functions across cold starts, steady cost, and long-running connections.',
    ],
    prerequisiteReview: [
      { concept: 'Containers & Cgroups', recap: 'Containers share the host Linux kernel while isolating processes cleanly.', lessonId: 'LES-043' },
    ],
    coreExplanation: {
      intuition: 'Think of housing: IaaS is renting land and building utilities yourself; PaaS is renting a furnished apartment with plumbing handled; SaaS is staying in a hotel.',
      definition: 'A Cloud Region is a distinct geographic cluster (e.g., us-east-1, eu-central-1) containing multiple isolated Availability Zones (AZs) linked by low-latency fiber. Shared responsibility shifts OS patching and runtime upgrades to the provider as you move from IaaS -> PaaS -> SaaS.',
      keyTerms: [
        { term: 'Availability Zone (AZ)', meaning: 'Physically separated datacenter(s) with independent power, cooling, and networking inside one Region (~1-2 ms inter-AZ RTT).' },
        { term: 'Serverless Cold Start', meaning: 'Latency penalty when spawning a fresh container/microVM on idle burst traffic.' },
      ],
      mechanics: [
        'Cross-AZ traffic often carries modest per-GB transfer charges in major clouds: keep chatty microservice loops zone-aware when latency or bill warrants.',
        'Serverless excels for spiky event jobs; sustained high-RPS APIs are often dramatically cheaper and steadier on reserved containers/VMs.',
      ],
      internalSteps: [
        'Start with managed PaaS databases/queues before running self-managed clusters.',
        'Spread stateless compute and DB standbys across >= 2-3 AZs.',
        'Choose compute type by traffic steadiness, timeout limits, and WebSocket needs.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les102-compute',
        kind: 'comparison',
        title: 'Compute Options Trade-Off Matrix',
        caption: 'No single compute runtime wins every traffic shape.',
        explanation: 'Sustained steady traffic favors containers/VMs; spiky webhooks/cron favor serverless.',
        table: {
          headers: ['Model', 'Cold Start', 'Steady Cost', 'Best For'],
          rows: [
            ['VMs (EC2/GCE)', 'Slow (minutes)', 'Predictable (reserved)', 'Databases, custom kernels, GPUs'],
            ['Containers (ECS/GKE)', 'Fast (seconds)', 'Low at steady load', 'Standard APIs, long WebSockets'],
            ['Serverless (Lambda)', 'Sub-sec to sec', 'Higher at constant peak', 'Spiky cron, webhooks, glue jobs'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Eliminating a single-AZ outage risk',
        scenario: 'Both app servers and PostgreSQL primary/standby run in us-east-1a.',
        steps: [
          'Power/network failure inside us-east-1a takes out 100% of app + DB simultaneously.',
          'Spread app across AZ-a/b/c and place synchronous/semi-sync DB standby in AZ-b.',
        ],
        conclusion: 'Multi-AZ is cheap, low-latency (~1-2 ms), and eliminates single-datacenter outages.',
      },
    ],
    codeExamples: [
      {
        title: 'Serial vs Multi-AZ parallel uptime calculator in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `const serial = (probs) => probs.reduce((a, b) => a * b, 1);
const parallel = (probs) => 1 - probs.reduce((a, p) => a * (1 - p), 1);

console.log('1 AZ (99.9%):', (0.999 * 100).toFixed(4) + '%');
console.log('2 AZ parallel:', (parallel([0.999, 0.999]) * 100).toFixed(6) + '%');
console.log('2 serial deps (99.9% each):', (serial([0.999, 0.999]) * 100).toFixed(4) + '%');`,
        explanation: [
          'Assuming independent failures (never guaranteed for shared bad deploys!), parallel AZ redundancy lifts uptime dramatically while serial dependencies compound failure risk.',
        ],
        expectedOutput: `1 AZ (99.9%): 99.9000%
2 AZ parallel: 99.999900%
2 serial deps (99.9% each): 99.8001%`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Forms the foundation of resilient cloud deployments across AWS, Azure, and GCP.',
      realSystems: [
        { system: 'Multi-AZ Managed RDS / Cloud SQL', howUsed: 'Automates cross-AZ standby failover inside ~60 seconds without manual server admin.' },
        { system: 'Serverless Webhook Workers', howUsed: 'Scales cleanly to zero during quiet nights with pay-per-invocation billing.' },
      ],
    },
    tradeoffs: {
      benefits: ['Managed PaaS cuts undifferentiated OS patching drastically.'],
      costsAndLimits: ['Bad global config deploys or DB DROP TABLE still hit ALL AZs simultaneously: redundancy alone is not reliability!'],
      whenToUse: ['Default to multi-AZ PaaS for production web services.'],
      whenNotToUse: ['Do not expect multi-AZ alone to survive a whole-region cloud outage or corrupted migration.'],
      alternatives: [
        { option: 'Multi-Region Active-Passive', strengths: 'Survives full region loss', weaknesses: 'Higher cost + failover lag', bestFor: 'Strict SLA / regulated apps' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assuming cloud provider backs up your application data automatically inside IaaS.', whyItHappens: 'Misunderstanding shared responsibility.', howToAvoid: 'You still own data backups, IAM least privilege, and app secrets.' },
      { mistake: 'Running steady 24/7 WebSocket servers on short-timeout serverless functions.', whyItHappens: 'Chasing serverless hype.', howToAvoid: 'Use containers/VMs for persistent connections.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does placing two redundant servers inside DIFFERENT Availability Zones protect better than one AZ?',
        options: ['Faster CPU clock', 'AZs isolate power, cooling, and network fault domains inside the same Region', 'Removes TLS', 'Eliminates bugs'],
        correctIndex: 1,
        explanation: 'A facility failure in one AZ leaves peer AZs running cleanly.',
      },
      {
        id: 'q2',
        question: 'Why can two 99.9% serial dependencies yield LESS than 99.9% uptime?',
        options: ['Math error', 'Failure probabilities multiply: 0.999 * 0.999 = 99.80% combined availability', 'DNS drops packets', 'RAM fills'],
        correctIndex: 1,
        explanation: 'Serial chains fail whenever ANY required component goes down.',
      },
    ],
    exercises: [
      {
        id: 'ex-les102-1',
        title: 'Assign compute models to 3 services',
        prompt: 'Pick VM, Container, or Serverless for: (a) daily 10-second PDF thumbnail job, (b) 24/7 high-QPS payment API, (c) custom GPU ML training box.',
        requirements: ['State 1 cost or technical justification each.'],
        hints: ['Spiky short job, steady API, specialized hardware.'],
        evaluationCriteria: ['Well-reasoned fit for all 3.'],
        solution: '(a) Serverless (scale to zero, cheap spiky job). (b) Containers across >= 2 AZs (predictable cost, zero cold start). (c) Dedicated GPU VM (hardware access, long runtime).',
      },
    ],
    interviewConnection: {
      summary: 'Baseline infrastructure literacy expected in every backend and cloud design interview.',
      qbankSubjects: ['cloud-devops', 'high-level-design'],
      commonPrompts: [
        'Compare IaaS vs PaaS vs SaaS and the shared security responsibility model.',
        'Explain why Multi-AZ does not protect against a bad database migration.',
      ],
      followUps: ['When does cross-AZ transfer cost become significant?', 'How does serial dependency math lower system SLAs?'],
    },
    furtherLearning: [
      { title: 'Cloud Networking (VPC, Subnets, IAM), Storage and Managed Databases', reason: 'Isolate private databases cleanly inside cloud networks.', lessonId: 'LES-103' },
    ],
    references: [
      { title: 'AWS Shared Responsibility Model', url: 'https://aws.amazon.com/compliance/shared-responsibility-model/', kind: 'doc', note: 'Clear split between provider and customer security duties.' },
      { title: 'Google Cloud Architecture Framework', url: 'https://cloud.google.com/architecture/framework', kind: 'guide', note: 'Multi-AZ, compute selection, and reliability design.' },
    ],
  },
  {
    id: 'LES-103',
    domainId: 'DOM-15',
    courseId: 'CRS-25',
    moduleId: 'MOD-25-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 50,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-102', 'LES-068'],
    relatedLessonIds: ['LES-104', 'LES-117'],
    prevLessonId: 'LES-102',
    nextLessonId: 'LES-104',
    tags: ['vpc', 'subnets', 'iam', 'nat-gateway', 'security-groups', 'object-storage', 'cloud-networking'],
    title: 'Cloud Networking (VPC, Subnets, IAM), Storage and Managed Databases',
    summary: 'Design isolated cloud networks with public vs private subnets, NAT gateways, security groups, least-privilege IAM roles, and match block vs file vs object storage cleanly.',
    outcomePreview: 'You will isolate databases off the public Internet and eliminate long-lived static cloud access keys via workload IAM roles.',
    whyItMatters: 'Accidentally launching PostgreSQL or Redis on a public subnet with 0.0.0.0/0 exposed invites automated credential attacks within minutes.',
    learningObjectives: [
      'Separate public subnets (LB, NAT gateway) from private subnets (API workers, databases, caches).',
      'Compare Block Storage (SSD/EBS for DBs), File Storage (NFS/EFS shared mounts), and Object Storage (S3/GCS immutable blobs).',
      'Replace static access keys with scoped short-lived workload IAM roles.',
    ],
    prerequisiteReview: [
      { concept: 'CIDR Subnetting & NAT', recap: 'Private RFC 1918 subnets reach out via NAT without exposing inbound public IPs.', lessonId: 'LES-068' },
    ],
    coreExplanation: {
      intuition: 'A VPC is your private office floor. Only the reception desk (load balancer) faces the street (public subnet). Finance cabinets (databases) stay behind badge-locked interior walls (private subnet + security groups).',
      definition: 'A Virtual Private Cloud (VPC) partitions cloud networks using CIDR blocks, public/private subnets, route tables, stateful Security Groups (instance firewall), stateless NACLs (subnet firewall), and IAM policies enforcing least privilege.',
      keyTerms: [
        { term: 'Security Group vs NACL', meaning: 'Security Groups are stateful (return traffic automatically allowed); NACLs are stateless subnet filters requiring explicit inbound AND outbound ephemeral port rules.' },
        { term: 'Block vs Object Storage', meaning: 'Block acts as a low-latency raw disk for a single DB VM; Object stores immutable blobs globally via HTTPS APIs with high durability.' },
      ],
      mechanics: [
        'Use VPC Private Endpoints for S3/DynamoDB so giant internal backup transfers skip expensive NAT Gateway per-GB processing fees!',
        'IAM wildcards like Action: "*", Resource: "*" turn one SSRF or compromised container into full account takeover.',
      ],
      internalSteps: [
        'Allocate non-overlapping VPC CIDR (e.g., 10.20.0.0/16) leaving room for peering/VPN.',
        'Place LBs in public subnets; app + DB strictly in private subnets.',
        'Restrict DB Security Group ingress strictly to the app Security Group ID (never 0.0.0.0/0).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les103-vpc',
        kind: 'architecture',
        title: 'Layered VPC Subnet Isolation',
        caption: 'Databases accept traffic strictly from authenticated app security groups.',
        explanation: 'Add VPC endpoints for object storage to bypass NAT gateway fees.',
        items: [
          { label: 'Public Subnet', detail: 'L7 LB + NAT Gateway', tone: 'warn' },
          { label: 'Private App Subnet', detail: 'API containers (no pub IP)', tone: 'accent' },
          { label: 'Private DB Subnet', detail: 'Primary + Standby DB', tone: 'ok' },
          { label: 'VPC Endpoint', detail: 'Direct private S3 path', tone: 'default' },
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Cutting a surprise NAT Gateway bill on S3 backups',
        scenario: 'PostgreSQL ships 20 TB/month of WAL backups through a NAT Gateway out to S3.',
        steps: [
          'NAT Gateway charges per-GB data processing fees on top of storage.',
          'Adding a free S3 Gateway VPC Endpoint routes backup bytes privately inside the cloud backbone at zero NAT fee.',
        ],
        conclusion: 'Architecture awareness cuts cloud network bills immediately with zero app code edits.',
      },
    ],
    codeExamples: [
      {
        title: 'Least-privilege IAM policy checker blocking wildcard admin rights',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function auditIamPolicy(stmt) {
  const issues = [];
  if (stmt.Effect === 'Allow' && stmt.Action.includes('*')) issues.push('wildcard_action');
  if (stmt.Effect === 'Allow' && stmt.Resource.includes('*')) issues.push('wildcard_resource');
  return { ok: issues.length === 0, issues };
}
console.log('bad:', JSON.stringify(auditIamPolicy({ Effect: 'Allow', Action: ['s3:*'], Resource: ['*'] })));
console.log('good:', JSON.stringify(auditIamPolicy({ Effect: 'Allow', Action: ['s3:PutObject'], Resource: ['arn:aws:s3:::backups/wal/*'] })));`,
        explanation: [
          'CI policy linters block overly permissive wildcard actions/resources before IAM drifts into production.',
        ],
        expectedOutput: `bad: {"ok":false,"issues":["wildcard_resource"]}
good: {"ok":true,"issues":[]}`,
        executionVerified: true,
        complexity: { time: 'O(a + r)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Baseline defense-in-depth topology for regulated and SaaS cloud workloads.',
      realSystems: [
        { system: 'VPC Gateway Endpoints', howUsed: 'Keep backups and container image pulls strictly private and off NAT bills.' },
        { system: 'Workload Identity (IRSA / GKE WI)', howUsed: 'Eliminates static long-lived secret keys in container environment variables.' },
      ],
    },
    tradeoffs: {
      benefits: ['Drastically shrinks external attack surface and accidental data egress cost.'],
      costsAndLimits: ['Private subnets need NAT/endpoints or bastion/SSM Session Manager for admin debugging.'],
      whenToUse: ['Every production cloud account hosting private services or databases.'],
      whenNotToUse: ['Never place databases in public subnets "just while testing".'],
      alternatives: [
        { option: 'Zero-Trust Access Proxy (SSM/Tailscale)', strengths: 'No exposed port 22 SSH', weaknesses: 'Small setup overhead', bestFor: 'Private ops administration' },
      ],
    },
    commonMistakes: [
      { mistake: 'Opening DB port 5432 to 0.0.0.0/0 inside security groups.', whyItHappens: 'Debugging laptop access quickly.', howToAvoid: 'Use private subnets + SSM/bastion tunneling only.' },
      { mistake: 'Using overlapping VPC CIDRs (10.0.0.0/16 everywhere).', whyItHappens: 'Default copy-paste templates.', howToAvoid: 'Plan non-overlapping CIDR blocks upfront before VPC peering.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which subnet should host a production PostgreSQL database?',
        options: ['Public subnet with public IP', 'Private subnet allowing ingress only from the app security group', 'CDN edge PoP', 'Browser localStorage'],
        correctIndex: 1,
        explanation: 'Databases should never accept direct traffic from the public Internet.',
      },
      {
        id: 'q2',
        question: 'Why prefer a VPC Gateway Endpoint for S3 over routing through a NAT Gateway?',
        options: ['Encrypts JSON better', 'Keeps traffic off the public path and avoids per-GB NAT Gateway processing charges', 'Replaces IAM', 'Skips backups'],
        correctIndex: 1,
        explanation: 'VPC endpoints route cloud-native storage access privately and cheaply.',
      },
    ],
    exercises: [
      {
        id: 'ex-les103-1',
        title: 'Choose storage class for 3 cloud workloads',
        prompt: 'Pick Block, File, or Object storage for: (a) PostgreSQL data files, (b) 10 TB raw video archives, (c) shared POSIX config directory across legacy Linux workers.',
        requirements: ['Explain latency/sharing fit.'],
        hints: ['Low-latency disk, immutable HTTP blobs, shared POSIX mount.'],
        evaluationCriteria: ['Accurate pairing for all 3.'],
        solution: '(a) Block storage (low-latency random IOPS). (b) Object storage (durable, cheap tiered lifecycle). (c) Shared File storage (POSIX NFS/EFS semantics).',
      },
    ],
    interviewConnection: {
      summary: 'Commonly asked in cloud architecture, platform, and security reviews.',
      qbankSubjects: ['cloud-devops', 'security'],
      commonPrompts: [
        'Design a secure 3-tier VPC isolating app and database layers cleanly.',
        'Compare Block, File, and Object storage trade-offs.',
      ],
      followUps: ['How do Security Groups differ from NACLs?', 'Why do static IAM keys create higher blast radius than Workload Identity?'],
    },
    furtherLearning: [
      { title: 'Auto Scaling, Cost Management (FinOps) and Multi-Region DR Strategies', reason: 'Scale across regions cleanly without runaway bills or split-brain.', lessonId: 'LES-104' },
    ],
    references: [
      { title: 'AWS VPC Architecture Guide', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/how-it-works.html', kind: 'doc', note: 'Subnets, route tables, NAT, and endpoints.' },
      { title: 'Google Cloud IAM Least Privilege', url: 'https://cloud.google.com/iam/docs/using-iam-securely', kind: 'doc', note: 'Scoped workload roles and audit hygiene.' },
    ],
  },
  {
    id: 'LES-104',
    domainId: 'DOM-15',
    courseId: 'CRS-25',
    moduleId: 'MOD-25-01',
    lessonType: 'architecture',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-103', 'LES-088', 'LES-098'],
    relatedLessonIds: ['LES-110', 'LES-113'],
    prevLessonId: 'LES-103',
    nextLessonId: 'LES-105',
    tags: ['auto-scaling', 'finops', 'multi-region', 'active-passive', 'active-active', 'dr', 'data-residency'],
    title: 'Auto Scaling, Cost Management (FinOps) and Multi-Region DR Strategies',
    summary: 'Tune reactive vs predictive auto scaling safely, control cloud spend (FinOps), and compare Backup/Restore, Pilot Light, Warm Standby, and Active-Active multi-region architectures honestly.',
    outcomePreview: 'You will match DR tier to exact RPO/RTO budget and explain why Active-Active multiplies data consistency and split-brain complexity.',
    whyItMatters: 'Every organization wants "99.999% Active-Active multi-region" until they price cross-region replication, latency RTT, and conflict resolution.',
    learningObjectives: [
      'Compare 4 DR tiers (Backup & Restore, Pilot Light, Warm Standby, Active-Active) across RPO, RTO, cost, and consistency complexity.',
      'Explain data residency laws (EU data stays in EU), cross-region RTT latency, and split-brain DNS failover hazards.',
      'Apply core FinOps practices (right-sizing, reserved/spot mix, egress awareness, TTL storage tiers).',
    ],
    prerequisiteReview: [
      { concept: 'Replication Lag & RPO/RTO', recap: 'Async cross-region replication risks small recent write loss during sudden region death.', lessonId: 'LES-088' },
    ],
    coreExplanation: {
      intuition: 'Disaster recovery is buying fire insurance: a spare fire extinguisher in the closet costs little (Backup/Restore); owning a fully staffed duplicate office across town costs double every single month (Active-Active).',
      definition: 'Auto scaling adjusts compute dynamically from saturation signals (CPU, queue depth, RPS/pod) with cooldowns and hard max caps (FinOps safety!). Multi-region DR trades running cost and data-consistency engineering against acceptable RPO (data loss) and RTO (downtime).',
      keyTerms: [
        { term: 'Pilot Light vs Warm Standby', meaning: 'Pilot Light keeps core DB replicating with app servers scaled to 0; Warm Standby keeps a small scaled-down live stack ready to ramp fast.' },
        { term: 'Data Residency', meaning: 'Legal constraint requiring certain customer PII to stay physically stored and processed inside specific regions (e.g., EU).' },
        { term: 'FinOps Unit Cost', meaning: 'Measuring cloud spend per business unit (cost per 1M requests or per active customer) instead of staring at raw monthly invoice totals.' },
      ],
      mechanics: [
        'Active-Active writes face the speed of light: either pay cross-region consensus RTT on every write (PC/EC) or accept regional eventual consistency/CRDTs (PA/EL) or pin each tenant to a single home region ("cell-based / home-region routing")!',
        'DNS-based failover caches slowly (TTL!); combine short TTLs with Anycast global LB or health-checked routing.',
      ],
      internalSteps: [
        'Quantify real business downtime cost per hour before choosing DR tier.',
        'Default to Multi-AZ + tested cross-region backups/Pilot Light unless SLA mandates Active-Active.',
        'Use home-region tenant pinning before attempting global multi-leader writes.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les104-dr',
        kind: 'comparison',
        title: 'Multi-Region Disaster Recovery Spectrum',
        caption: 'Tighter RPO/RTO raises running cost and operational complexity steeply.',
        explanation: 'Test failover drills regularly; untested DR plans fail during real crises.',
        table: {
          headers: ['Strategy', 'Typical RPO / RTO', 'Cost Profile', 'Data Consistency'],
          rows: [
            ['Backup & Restore', 'Hours / Hours', 'Lowest ($)', 'Restored snapshot'],
            ['Pilot Light', 'Minutes / Tens of min', 'Low ($$)', 'Async DB replica'],
            ['Warm Standby', 'Sec-Min / Minutes', 'Medium ($$$)', 'Live scaled-down copy'],
            ['Active-Active', 'Near 0 / Near 0', 'Highest ($$$$)', 'Complex (Raft / Home-region / CRDT)'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Home-region pinning for a multi-region B2B SaaS',
        scenario: 'EU customers require GDPR residency and low latency; US customers want US-East speed.',
        steps: [
          'Pin each tenant to one authoritative home region (eu-central-1 or us-east-1).',
          'Global router inspects tenant token/domain and routes straight to the home region.',
          'Keeps ACID SQL simple, fast, AND legally compliant with zero multi-leader conflicts!',
        ],
        conclusion: 'Cell/home-region routing gives global latency + residency without Active-Active write headaches.',
      },
    ],
    codeExamples: [
      {
        title: 'FinOps auto-scaling safety cap & cost estimator in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function scalePlan({ rps, rpsPerPod = 100, minPods = 2, maxPods = 12, monthlyPodUsd = 45 }) {
  const needed = Math.ceil((rps * 1.3) / rpsPerPod); // 30% headroom
  const pods = Math.min(maxPods, Math.max(minPods, needed));
  return { pods, capped: needed > maxPods, estMonthlyUsd: pods * monthlyPodUsd };
}
console.log('normal:', JSON.stringify(scalePlan({ rps: 250 })));
console.log('bot_spike:', JSON.stringify(scalePlan({ rps: 5000 })));`,
        explanation: [
          'Always apply minPods >= 2 across AZs and an explicit maxPods cap preventing DDoS/bot floods from exploding cloud bills.',
        ],
        expectedOutput: `normal: {"pods":4,"capped":false,"estMonthlyUsd":180}
bot_spike: {"pods":12,"capped":true,"estMonthlyUsd":540}`,
        executionVerified: true,
        complexity: { time: 'O(1)', space: 'O(1)' },
      },
    ],
    practicalApplication: {
      summary: 'Connects cloud reliability directly to CFO-level engineering discipline.',
      realSystems: [
        { system: 'AWS Cell-Based Architectures', howUsed: 'Isolates regional failures and simplifies residency via independent home-region cells.' },
        { system: 'Spot/Preemptible Batch Workers', howUsed: 'Runs fault-tolerant CI/ETL/transcoding jobs cheaply while keeping stateful DBs on reserved nodes.' },
      ],
    },
    tradeoffs: {
      benefits: ['Protects against full-region outages while keeping budgets bounded.'],
      costsAndLimits: ['Active-Active creates tough split-brain, clock-skew, and cross-region billing surprises.'],
      whenToUse: ['Pick Pilot Light / Warm Standby for strong cost-to-resilience balance; home-region cells for global SaaS.'],
      whenNotToUse: ['Never build Active-Active multi-leader writes before testing simpler Multi-AZ + Pilot Light.'],
      alternatives: [
        { option: 'Home-region pinning', strengths: 'Fast local ACID + residency compliance', weaknesses: 'Single-region failover still needed', bestFor: 'Global B2B SaaS' },
      ],
    },
    commonMistakes: [
      { mistake: 'Configuring auto-scaling with zero maxPods ceiling.', whyItHappens: 'Forgetting bot floods or runaway bug loops.', howToAvoid: 'Pair explicit maxPods caps with WAF rate limits and budget alerts.' },
      { mistake: 'Claiming Active-Active DR works without ever testing real failover.', whyItHappens: 'Fear of breaking prod.', howToAvoid: 'Run scheduled game days draining one region safely.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which multi-region pattern keeps core DB replication running while keeping app compute scaled down until failover?',
        options: ['Single AZ', 'Pilot Light', 'Static CDN', 'Unreplicated Backup'],
        correctIndex: 1,
        explanation: 'Pilot Light balances low standing cost against fast recovery.',
      },
      {
        id: 'q2',
        question: 'How does home-region tenant pinning simplify global SaaS architecture?',
        options: ['Eliminates backups', 'Keeps each tenant writes strictly local to one authoritative region, avoiding multi-leader conflicts and satisfying residency laws', 'Removes TLS', 'Disables SQL'],
        correctIndex: 1,
        explanation: 'Single-home ACID per tenant avoids speed-of-light cross-region write consensus.',
      },
    ],
    exercises: [
      {
        id: 'ex-les104-1',
        title: 'Recommend a DR tier for 2 businesses',
        prompt: 'Pick a DR tier (Backup/Restore, Pilot Light, Warm Standby, Active-Active) for: (a) internal weekly payroll tool, (b) global card authorization gateway.',
        requirements: ['Include rough RPO/RTO trade-off justification.'],
        hints: ['Compare downtime tolerance vs annual infra budget.'],
        evaluationCriteria: ['Pragmatic match without over-engineering payroll.'],
        solution: '(a) Internal payroll: Backup & Restore + Multi-AZ (tolerates hours of restore; saves huge cost). (b) Card authorization gateway: Warm Standby or cell-based Active-Active across regions (seconds RTO, strict continuity).',
      },
    ],
    interviewConnection: {
      summary: 'Distinguishes pragmatic architects who understand both distributed latency and real cloud spend.',
      qbankSubjects: ['cloud-devops', 'high-level-design', 'sre'],
      commonPrompts: [
        'Compare Pilot Light, Warm Standby, and Active-Active multi-region architectures.',
        'How do you balance auto-scaling responsiveness against runaway cloud bills?',
      ],
      followUps: ['Why does Active-Active hurt write latency under strong consistency?', 'What happens to DNS caching during regional failover?'],
    },
    furtherLearning: [
      { title: 'SLIs, SLOs, SLAs, Error Budgets and Availability Calculations', reason: 'Turn availability goals into measurable operational budgets.', lessonId: 'LES-110' },
    ],
    references: [
      { title: 'AWS Disaster Recovery Options in the Cloud', url: 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html', kind: 'guide', note: 'Canonical 4-tier DR comparison.' },
      { title: 'FinOps Foundation Framework', url: 'https://www.finops.org/framework/', kind: 'guide', note: 'Unit-economics approach to cloud cost ownership.' },
    ],
  },
];
