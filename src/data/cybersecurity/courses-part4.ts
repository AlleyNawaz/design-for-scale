import type { CyberCourse } from './types';

export const CYBER_COURSES_PART4: CyberCourse[] = [
  {
    id: 'CYB-16',
    number: 16,
    title: 'Security Operations and Incident Response',
    level: 'Intermediate',
    estimatedHours: 14,
    summary: 'Covers SIEM, structured security logs, event correlation, detection engineering, alert triage, severity, NIST IR lifecycle, evidence preservation, chain of custody, comms/breach notification, playbooks, threat intel/IOCs, metrics, and tabletop exercises.',
    prerequisites: ['CYB-01', 'CYB-10', 'LES-110..113'],
    pairedCoreLessons: ['LES-110', 'LES-113'],
    pairedLabIds: ['cyb-lab-28'],
    standardsReferenced: ['NIST SP 800-61 Rev 3', 'MITRE ATT&CK (defensive mapping)'],
    dedupNote: 'Complements Step 09/13 SRE observability with SIEM correlation, detection engineering, chain of custody, and breach notification workflow.',
    modules: [
      {
        id: 'CYB-16-M1',
        title: 'Monitoring, Detection Engineering and IR Lifecycle',
        lessons: [
          {
            id: 'CYB-16-L01',
            title: 'SIEM, Alert Triage, Playbooks and NIST Incident Response Lifecycle',
            minutes: 55,
            summary: 'Detects suspicious events reliably, runs calm containment/eradication/recovery playbooks, and drives blameless post-incident improvement.',
            whyItMatters: 'Prevention eventually misses something; fast detection and practiced response shrink outage and breach blast radius dramatically.',
            objectives: [
              'Execute Preparation, Detection & Analysis, Containment, Eradication, Recovery, and Post-Incident Review in order.',
              'Measure MTTD, MTTR, and detection signal-to-noise without rewarding silent alert suppression.',
            ],
            keyTerms: [
              { term: 'SIEM', meaning: 'Security Information and Event Management aggregating and correlating logs across identity, cloud, app, and host layers.' },
              { term: 'IOC', meaning: 'Indicator of Compromise such as anomalous IPs, file hashes, or unexpected OAuth grants.' },
              { term: 'Containment', meaning: 'Stopping further damage (revoke tokens, isolate node) while preserving forensic evidence.' },
            ],
            explanation: [
              'High-value telemetry includes authentication failures/MFA resets, role escalations, secret reads, DB bulk exports, outbound unexpected egress, and deploy metadata. Remember OWASP A09:2025 pairs Logging with Alerting.',
              'During incident response, assign an Incident Commander, isolate affected credentials/hosts safely, preserve logs before rebuilding, coordinate legal/privacy teams before external breach notifications, and run blameless lessons-learned reviews.',
            ],
            mechanisms: [
              'Version detection rules as code with unit tests using synthetic log events to suppress noisy false positives.',
            ],
            unsafeVsSafe: {
              label: 'First response to compromised VM',
              unsafe: 'Immediately terminate VM and erase logs to "clean up quickly".',
              safe: 'Snapshot disk/memory for forensics, revoke attached IAM/credentials, isolate network egress, then rebuild from clean immutable image.',
              whySafeWorks: 'Stops ongoing access without destroying evidence of initial root cause.',
            },
            preventionAndTesting: ['Run quarterly tabletop simulations covering leaked cloud keys, ransomware recovery, and customer communication.'],
            exercise: {
              prompt: 'Outline immediate containment steps when a CI secret key appears in a public Git commit.',
              solution: '1) Revoke/rotate the key immediately. 2) Check audit logs for unauthorized usage window. 3) Replace with short-lived OIDC federation. 4) Enable pre-commit secret scanning.',
            },
            quiz: {
              question: 'Why must forensic snapshots and logs be captured before wiping a compromised host?',
              options: ['Saves disk cost', 'Preserves evidence needed to find root cause and confirm full eradication', 'Speeds DNS', 'Required by HTTP'],
              correctIndex: 1,
              explanation: 'Wiping first erases attacker entry evidence and increases risk of immediate re-compromise.',
            },
            interviewPrompt: 'Walk through how you design alerts and respond during the first 30 minutes of a suspected production credential leak.',
            references: [{ title: 'NIST Computer Security Incident Handling Guide', url: 'https://csrc.nist.gov/publications/detail/sp/800-61/rev-3/final' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-17',
    number: 17,
    title: 'Digital Forensics and Security Investigation Fundamentals',
    level: 'Intermediate',
    estimatedHours: 12,
    summary: 'Covers defensive forensics principles, evidence integrity, chain of custody, acquisition/disk images, metadata, filesystem artifacts, log/timeline analysis, memory/network/browser artifacts, malware investigation basics, hash verification, documentation, and legal/ethical limits.',
    prerequisites: ['CYB-10', 'CYB-16'],
    pairedCoreLessons: ['LES-041'],
    pairedLabIds: ['cyb-lab-29'],
    standardsReferenced: ['NIST SP 800-86'],
    dedupNote: 'New defensive domain focused strictly on authorized evidence handling, timeline reconstruction, and hash verification.',
    modules: [
      {
        id: 'CYB-17-M1',
        title: 'Evidence Integrity, Timelines and Investigation Reporting',
        lessons: [
          {
            id: 'CYB-17-L01',
            title: 'Chain of Custody, Disk Images, Volatility Order and Log Timelines',
            minutes: 50,
            summary: 'Collects, hashes, documents, and analyzes digital artifacts defensibly inside authorized lab environments.',
            whyItMatters: 'Sloppy handling alters timestamps, invalidates evidence integrity, and misleads root-cause conclusions.',
            objectives: [
              'Maintain cryptographic SHA-256 hashes and unbroken chain-of-custody records.',
              'Order collection from most volatile (RAM, live sockets) to least volatile (disks, backups).',
            ],
            keyTerms: [
              { term: 'Chain of Custody', meaning: 'Chronological signed log documenting every transfer, access, and storage action for an artifact.' },
              { term: 'Order of Volatility', meaning: 'Collect ephemeral evidence (memory, network connections, running processes) before slower persistent storage.' },
            ],
            explanation: [
              'Use hardware/software write blockers when imaging disks, compute SHA-256/SHA-512 hashes immediately, lock originals in read-only storage, and analyze working copies only.',
              'Reconstruct incident timelines in UTC correlating auth logs, DNS/netflow logs, filesystem MACB timestamps, and browser/process artifacts while separating observed facts from working hypotheses.',
            ],
            mechanisms: [
              'Synchronize system clocks via NTP so cross-host log correlation does not drift by minutes.',
            ],
            unsafeVsSafe: {
              label: 'Analyzing suspect disk artifact',
              unsafe: 'Mount original volume read-write and run desktop searches directly.',
              safe: 'Acquire bit-for-bit image via write blocker, hash original + copy, analyze copy read-only.',
              whySafeWorks: 'Guarantees zero inadvertent metadata modification.',
            },
            preventionAndTesting: ['Document exact tools, versions, UTC timestamps, hashes, and legal authority inside investigation reports.'],
            exercise: {
              prompt: 'Arrange these in order of volatility (collect first to last): archival backup, RAM, active TCP sockets, disk image.',
              solution: '1) Active TCP sockets / live state, 2) RAM, 3) Disk image, 4) Archival backup.',
            },
            quiz: {
              question: 'Why are investigation timelines normalized to UTC?',
              options: ['Smaller file size', 'Eliminates timezone and daylight-saving ambiguity across distributed systems', 'Encrypts logs', 'Required by SQL'],
              correctIndex: 1,
              explanation: 'UTC keeps sequence ordering accurate across multi-region servers.',
            },
            interviewPrompt: 'Explain hash verification, chain of custody, and why forensic reports separate verified facts from hypotheses.',
            references: [{ title: 'NIST SP 800-86 Forensics Guide', url: 'https://csrc.nist.gov/publications/detail/sp/800-86/final' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-18',
    number: 18,
    title: 'Privacy Engineering and Data Governance',
    level: 'Intermediate',
    estimatedHours: 12,
    summary: 'Covers privacy vs security, Privacy by Design, data minimization, purpose limitation, classification, consent, retention/deletion/portability, data subject rights, DPIAs, privacy threat modeling, telemetry privacy, cookies, secure sharing, AI privacy, and global legal scope awareness.',
    prerequisites: ['CYB-01', 'CYB-11'],
    pairedCoreLessons: ['LES-068'],
    pairedLabIds: ['cyb-lab-25'],
    standardsReferenced: ['NIST Privacy Framework', 'GDPR (EU scope)', 'CCPA/CPRA (California scope)'],
    dedupNote: 'Extends database security with privacy engineering principles, purpose limitation, DPIAs, and jurisdiction-accurate summaries (not legal advice).',
    modules: [
      {
        id: 'CYB-18-M1',
        title: 'Privacy by Design, Minimization and Governance',
        lessons: [
          {
            id: 'CYB-18-L01',
            title: 'Privacy vs Security, Data Minimization, DPIAs and AI Privacy',
            minutes: 50,
            summary: 'Builds privacy guarantees directly into schemas, telemetry, APIs, and AI pipelines.',
            whyItMatters: 'A perfectly secured database collecting excessive personal data still creates severe privacy harm and regulatory risk.',
            objectives: [
              'Apply data minimization, purpose limitation, retention TTLs, and automated deletion/export pipelines.',
              'Identify jurisdictions accurately (e.g., EU GDPR, California CCPA/CPRA) without presenting engineering notes as legal advice.',
            ],
            keyTerms: [
              { term: 'Data Minimization', meaning: 'Collect only personal attributes strictly required for the stated user-facing feature.' },
              { term: 'DPIA', meaning: 'Data Protection Impact Assessment evaluating high-risk personal data processing before launch.' },
              { term: 'Purpose Limitation', meaning: 'Do not silently repurpose collected data (e.g., turning security phone numbers into ad targeting).' },
            ],
            explanation: [
              'Security protects data from unauthorized actors; privacy governs whether you should collect, keep, link, or share personal data at all, even among authorized employees.',
              'For telemetry and AI features: strip PII before logging or LLM prompts, document training-data opt-outs, honor consent withdrawal, and treat legal interpretation as a question for qualified counsel.',
            ],
            mechanisms: [
              'Tag personal-data columns inside schema registries so deletion/export jobs discover every table automatically.',
            ],
            unsafeVsSafe: {
              label: 'Application telemetry design',
              unsafe: 'Log raw request bodies containing emails, home addresses, and IP addresses indefinitely.',
              safe: 'Emit aggregated counts and opaque hashed session IDs with explicit 30-day retention TTL.',
              whySafeWorks: 'Preserves operational visibility while drastically shrinking privacy liability.',
            },
            preventionAndTesting: ['Test data-subject export and deletion workflows end-to-end across DB, caches, search indexes, and backups.'],
            exercise: {
              prompt: 'Name three engineering controls reducing privacy exposure inside an analytics pipeline.',
              solution: '1) Field allowlisting dropping direct identifiers at ingest. 2) Short TTL retention. 3) Aggregated/k-anonymous reporting.',
            },
            quiz: {
              question: 'Which statement accurately separates privacy from security?',
              options: ['They are identical', 'Security prevents unauthorized access; privacy governs lawful, minimal, and transparent collection and use', 'Privacy replaces encryption', 'Security replaces consent'],
              correctIndex: 1,
              explanation: 'You can have strong security while still violating privacy through excessive collection or unexpected reuse.',
            },
            interviewPrompt: 'How do you architect user data deletion across primary SQL, caches, search indexes, event logs, and encrypted backups?',
            references: [{ title: 'NIST Privacy Framework', url: 'https://www.nist.gov/privacy-framework' }],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-19',
    number: 19,
    title: 'AI Security and Emerging Cybersecurity Challenges',
    level: 'Advanced',
    estimatedHours: 14,
    summary: 'Covers ML risks (poisoning, extraction, inversion, adversarial inputs) and OWASP Top 10 for LLM Applications 2026 (LLM01..LLM10) including direct/indirect prompt injection, sensitive disclosure, excessive agency, hidden context, RAG/vector DB security, model supply chain, and output handling.',
    prerequisites: ['CYB-02', 'CYB-08', 'LES-116'],
    pairedCoreLessons: ['LES-116', 'LES-130'],
    pairedLabIds: ['cyb-lab-30'],
    standardsReferenced: ['OWASP Top 10 for LLM Applications 2026', 'NIST AI RMF'],
    dedupNote: 'Uses the verified OWASP LLM Top 10:2026 categories published August 2026. The 2025 list is previous, including the older LLM07 System Prompt Leakage numbering.',
    modules: [
      {
        id: 'CYB-19-M1',
        title: 'OWASP LLM Top 10:2026, RAG and Agent Security',
        lessons: [
          {
            id: 'CYB-19-L01',
            title: 'Prompt Injection, Excessive Agency, RAG Isolation and ML Risks',
            minutes: 60,
            summary: 'Secures LLM applications, vector stores, connected tools, and ML pipelines using deterministic engineering boundaries.',
            whyItMatters: 'Probabilistic models cannot reliably enforce authorization rules written only inside English system prompts.',
            objectives: [
              'Differentiate all 10 categories of OWASP LLM Top 10:2026 and note that the 2025 numbering is previous.',
              'Apply deterministic ACL pre-filtering in RAG, least-privilege tool allowlists, output escaping, and token budgets.',
            ],
            keyTerms: [
              { term: 'Indirect Prompt Injection', meaning: 'Untrusted instructions embedded inside retrieved web pages, emails, or RAG documents steering model behavior.' },
              { term: 'LLM03 Excessive Agency', meaning: 'Granting an AI agent overly broad tool permissions, write scope, or autonomous execution without approvals.' },
              { term: 'LLM09 Vector/Embedding Weaknesses', meaning: 'Access-control leakage, poisoning, or inversion risks inside RAG vector databases.' },
            ],
            explanation: [
              'OWASP LLM Top 10:2026, published August 2026, lists: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Excessive Agency, LLM04 Supply Chain, LLM05 Data and Model Poisoning, LLM06 Unbounded Consumption, LLM07 Misinformation, LLM08 Hidden Context Exposure, LLM09 Vector and Embedding Weaknesses, and LLM10 Improper Output Handling. The 2025 list is previous.',
              'Separate risks by layer: model layer (adversarial inputs, extraction, inversion, poisoning), data/RAG layer (cross-tenant embeddings, poisoned docs), application layer (output XSS/SSRF, hidden context leaks, token DoS), and tool layer (unscoped deletes/emails/transfers).',
            ],
            mechanisms: [
              'Filter vector database queries by verified caller tenant/ACL metadata BEFORE returning chunks to the model context.',
              'Validate tool-call arguments strictly with typed schemas and require human confirmation for high-impact/irreversible actions.',
            ],
            unsafeVsSafe: {
              label: 'RAG retrieval authorization',
              unsafe: 'Retrieve top-5 global embeddings and ask the LLM prompt "only mention documents the user may read".',
              safe: 'Apply mandatory tenant_id and ACL metadata filters inside the vector DB query before prompt assembly.',
              whySafeWorks: 'Unauthorized chunks never enter the LLM context window at all.',
            },
            preventionAndTesting: ['Verify model weights/adapters via trusted hashes, cap tokens/cost per user, escape rendered Markdown/HTML, and test indirect injection defenses safely in staging.'],
            exercise: {
              prompt: 'Name three deterministic controls protecting an AI support agent with access to refund and email tools.',
              solution: '1) Hard server-side refund cap + human approval above threshold. 2) Strict typed argument validation checking caller owns order ID. 3) Tool allowlist scoped strictly per session + rate/token budget.',
            },
            quiz: {
              question: 'Why must authorization checks live outside the LLM system prompt?',
              options: ['Prompts run too fast', 'LLMs are probabilistic and cannot guarantee immunity against direct or indirect prompt injection', 'JSON disables prompts', 'Vector DBs ignore prompts'],
              correctIndex: 1,
              explanation: 'Only deterministic application/database code enforces reliable access boundaries.',
            },
            interviewPrompt: 'Threat-model a multi-tenant RAG assistant that summarizes customer emails and can file support tickets.',
            references: [
              { title: 'OWASP Top 10 for LLM Applications 2026', url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/' },
              { title: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'CYB-20',
    number: 20,
    title: 'Security Governance, Standards and Professional Practice',
    level: 'Intermediate',
    estimatedHours: 12,
    summary: 'Covers security governance, policies/procedures/standards, audits, compliance limits, ISO/IEC 27001 & 27002, NIST CSF 2.0 & RMF, CIS Controls/Benchmarks, SOC 2, PCI DSS, coordinated vulnerability disclosure, third-party risk, maturity, metrics, ethics, and legal boundaries.',
    prerequisites: ['CYB-01', 'CYB-02'],
    pairedCoreLessons: ['LES-114'],
    pairedLabIds: ['cyb-lab-05'],
    standardsReferenced: ['ISO/IEC 27001:2022', 'NIST CSF 2.0 (Feb 2024)', 'CIS Controls v8.1', 'SOC 2', 'PCI DSS v4.0'],
    dedupNote: 'Integrates governance across the entire curriculum while emphasizing that checklists do not automatically guarantee security or compliance.',
    modules: [
      {
        id: 'CYB-20-M1',
        title: 'Frameworks, Audits, Third-Party Risk and Ethics',
        lessons: [
          {
            id: 'CYB-20-L01',
            title: 'ISO 27001, NIST CSF 2.0, CIS, SOC 2, PCI DSS and Ethics',
            minutes: 55,
            summary: 'Compares major security frameworks honestly, clarifies their scope and limits, and establishes ethical/legal engineering practice.',
            whyItMatters: 'Confusing a compliance badge with real security creates dangerous blind spots, while ignoring frameworks leaves risk management ad hoc.',
            objectives: [
              'Identify the purpose and six functions of NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover).',
              'Differentiate ISO 27001 (ISMS), SOC 2 (Trust Services Criteria attestation), PCI DSS (cardholder data scope), and CIS Controls/Benchmarks.',
            ],
            keyTerms: [
              { term: 'NIST CSF 2.0', meaning: 'Released Feb 26, 2024; adds Govern as the sixth function overseeing Identify, Protect, Detect, Respond, and Recover.' },
              { term: 'Coordinated Vulnerability Disclosure', meaning: 'Reporting bugs privately to maintainers with reasonable remediation windows before public disclosure.' },
              { term: 'Third-Party Risk Management', meaning: 'Assessing vendor security posture, data boundaries, sub-processors, and breach notification clauses.' },
            ],
            explanation: [
              'Compliance verifies documented adherence to a defined control scope at a point in time or audit period; it does NOT automatically prove absence of exploitable flaws.',
              'Professional security practice requires explicit written authorization before testing, honest reporting of residual risks, respect for user privacy, and clear ownership metrics tied to risk reduction.',
            ],
            mechanisms: [
              'Map engineering controls once to a unified internal control matrix so ISO 27001, SOC 2, and NIST CSF 2.0 audits reuse shared automated evidence.',
            ],
            unsafeVsSafe: {
              label: 'Treating compliance audits',
              unsafe: 'Rush screenshot checklists once a year before auditor visits and ignore controls afterward.',
              safe: 'Automate continuous evidence collection tied to real operational health (MFA coverage, patch SLAs, restore tests).',
              whySafeWorks: 'Keeps real security posture aligned with audit statements year-round.',
            },
            preventionAndTesting: ['Publish a clear security.txt / vulnerability disclosure policy and maintain an updated vendor risk register.'],
            exercise: {
              prompt: 'Why did NIST CSF 2.0 add Govern as a sixth core function in 2024?',
              solution: 'To make leadership risk strategy, policy ownership, supply-chain oversight, and accountability foundational across Identify, Protect, Detect, Respond, and Recover.',
            },
            quiz: {
              question: 'Which statement accurately reflects the relationship between compliance and real security?',
              options: ['Passing SOC 2 guarantees zero vulnerabilities', 'Compliance validates controls within a defined scope, not total immunity from attacks', 'ISO 27001 replaces patching', 'Checklists replace threat modeling'],
              correctIndex: 1,
              explanation: 'Compliance is a useful structured baseline, never a guarantee of absolute security.',
            },
            interviewPrompt: 'Compare ISO/IEC 27001, NIST CSF 2.0, SOC 2, and PCI DSS for a growing SaaS startup handling payments.',
            references: [
              { title: 'NIST CSF 2.0', url: 'https://www.nist.gov/cyberframework' },
              { title: 'CIS Controls', url: 'https://www.cisecurity.org/controls' },
            ],
          },
        ],
      },
    ],
  },
];
