import type { EaCourse, EaLesson } from './types';

function mkL(
  id: string,
  title: string,
  minutes: number,
  summary: string,
  whyItMatters: string,
  explanation: string[],
  misconception: string,
  tradeoff: string,
  exPrompt: string,
  exSol: string,
  refTitle: string,
  refUrl: string,
): EaLesson {
  return {
    id,
    title,
    minutes,
    summary,
    whyItMatters,
    objectives: [`Apply ${title} in real enterprise contexts.`, 'Weigh organizational, cost, and reliability tradeoffs.'],
    explanation,
    misconception,
    tradeoff,
    exercise: { prompt: exPrompt, solution: exSol },
    quiz: {
      question: `Which statement best fits ${title}?`,
      options: [explanation[0], 'Ignore organizational reality', 'Skip tradeoff reasoning', 'Assume zero migration risk'],
      correctIndex: 0,
      explanation: explanation[0],
    },
    interviewPrompt: `Walk through ${title} in an enterprise design review.`,
    references: [{ title: refTitle, url: refUrl }],
  };
}

function mkC(
  n: number,
  levelGroup: string,
  title: string,
  level: EaCourse['level'],
  hours: number,
  summary: string,
  prereqs: string[],
  core: string[],
  standards: string[],
  dedup: string,
  lessons: EaLesson[],
): EaCourse {
  return {
    id: `EA-${String(n).padStart(2, '0')}`,
    number: n,
    levelGroup,
    title,
    level,
    estimatedHours: hours,
    summary,
    prerequisites: prereqs,
    pairedCoreLessons: core,
    standardsReferenced: standards,
    dedupNote: dedup,
    lessons,
  };
}

export const EA_COURSES_PART2: EaCourse[] = [
  mkC(19, 'Level 5: Platforms & Global', 'Cloud-Native Enterprise Architecture', 'Advanced', 5, 'Managed services, hybrid/multi-cloud tradeoffs, portability, vendor lock-in, landing zones, FinOps governance.', ['CRS-25', 'EA-18'], ['LES-102', 'LES-104'], ['Cloud Landing Zones'], 'Evaluates strategic lock-in vs multi-cloud complexity honestly.', [
    mkL('ea-19-01', 'Multi-Cloud Myths vs Intentional Portability', 40, 'Weigh real vendor exit risk against duplicating ops, security, and egress costs.', 'Multi-cloud rarely eliminates outages and frequently doubles cognitive load.', ['Use standard open protocols (Kubernetes, Postgres, OpenTelemetry, S3 API) to reduce lock-in without running duplicate stacks.', 'Multi-cloud makes sense for acquisitions, regulatory mandates, or specialized best-of-breed analytics/AI.'], 'Assuming active-active multi-cloud automatically guarantees 100% uptime.', 'Managed PaaS slashes ops labor sharply vs slightly higher switching cost later.', 'When is single-cloud multi-region preferable to multi-cloud?', 'When RPO/RTO resilience matters more than vendor leverage, keeping tooling unified and reliable.', 'AWS/GCP/Azure Arch Centers', 'https://learn.microsoft.com/en-us/azure/architecture/'),
  ]),
  mkC(20, 'Level 5: Platforms & Global', 'Distributed Enterprise Architecture and Global Systems', 'Expert', 6, 'Regional boundaries, data residency, active-active vs active-passive, global control plane vs regional data plane, cross-region DR.', ['CRS-21', 'EA-19'], ['LES-090', 'LES-104'], ['Cell-Based / Regional'], 'Extends Step 10/12 into multinational residency and control/data planes.', [
    mkL('ea-20-01', 'Global Control Planes vs Regional Data Planes', 45, 'Keep sensitive customer data pinned regionally while sharing lightweight global routing.', 'Cross-region synchronous writes violate physics RTT and legal residency laws.', ['Cell-based architectures cap regional blast radius to one independent shard/pod.', 'Separate control-plane metadata carefully so regional data planes survive control-plane blips.'], 'Replicating all global PII tables synchronously across US, EU, and APAC.', 'Active-active lowers read RTT sharply while adding conflict-resolution and cost overhead.', 'Why keep EU customer data pinned in EU regional data planes?', 'Legal data residency compliance plus lower European user RTT.', 'DDIA (Kleppmann)', 'https://dataintensive.net/'),
  ]),
  mkC(21, 'Level 6: Cross-Cutting', 'Security Architecture and Zero Trust', 'Advanced', 5, 'Enterprise trust boundaries, identity-centric Zero Trust, workload identity, secrets/KMS, tenant isolation, threat-driven reviews.', ['CRS-29', 'CRS-30'], ['LES-114', 'LES-117'], ['NIST SP 800-207'], 'Elevates Step 14 security into architecture review boards.', [
    mkL('ea-21-01', 'Zero Trust Boundaries and Workload Identity', 40, 'Authenticate and authorize every request continuously regardless of private network subnet.', 'Perimeter firewalls alone fail completely once an attacker pivots inside a VPC.', ['Short-lived workload identities (OIDC/SPIFFE/mTLS) replace long-lived static API keys.', 'Embed threat modeling directly into early RFC design reviews ahead of coding.'], 'Assuming internal RFC1918 microservice calls are inherently trustworthy.', 'Defense in depth raises resilience sharply with mild cert/policy automation work.', 'Replace a shared static DB password between 10 services.', 'Issue scoped per-service workload identities with least-privilege DB roles.', 'NIST Zero Trust', 'https://csrc.nist.gov/publications/detail/sp/800-207/final'),
  ]),
  mkC(22, 'Level 6: Cross-Cutting', 'Reliability and Resilience Architecture', 'Advanced', 5, 'Failure domains, fault containment, redundancy, graceful degradation, bulkheads, circuit breakers, architecture-level SLOs.', ['CRS-28'], ['LES-110', 'LES-113'], ['Fault Containment'], 'Connects Step 15 SRE directly to upstream architectural choices.', [
    mkL('ea-22-01', 'Composite Dependency Math and Degradation Modes', 40, 'Design optional dependencies to degrade cleanly instead of blocking core revenue.', 'Chaining five serial 99.9% dependencies drops overall availability to ~99.5%.', ['Isolate checkout from recommendations/analytics via bulkheads, caches, and fallback responses.', 'Map every critical user journey to explicit failure domains and recovery runbooks.'], 'Adding redundant app pods while leaving one single un-replicated primary DB.', 'Graceful degradation protects uptime while adding fallback test paths.', 'How do you protect checkout when recommendations crash?', 'Set tight timeout + circuit breaker returning cached popular items or empty strip.', 'Google SRE Book', 'https://sre.google/sre-book/table-of-contents/'),
  ]),
  mkC(23, 'Level 6: Cross-Cutting', 'Performance and Capacity Architecture', 'Advanced', 5, 'Performance budgets, workload modeling, caching/DB access patterns, backpressure, load distribution, cost-performance tradeoffs.', ['CRS-23'], ['LES-097', 'LES-098'], ['Little Law / Budgets'], 'Applies Step 9 math to enterprise architectural reviews.', [
    mkL('ea-23-01', 'Setting Architecture-Level Latency and Cost Budgets', 40, 'Allocate explicit ms budgets per hop and bytes-per-request limits early.', 'Discovering N+1 fan-out queries during launch week forces painful redesigns.', ['Model peak RPS, fan-out amplification, and cache hit sensitivity before provisioning hardware.', 'Add explicit queue bounds and backpressure so bursts shed gracefully instead of OOMing.'], 'Buying bigger servers repeatedly to mask algorithmic O(N^2) fan-out.', 'Caching cuts DB load sharply at invalidation and staleness complexity cost.', 'Calculate concurrency needed for 500 RPS at 40ms avg latency.', 'L = lambda * W = 500 * 0.04 = 20 concurrent in-flight requests.', 'Systems Performance', 'https://www.brendangregg.com/'),
  ]),
  mkC(24, 'Level 6: Cross-Cutting', 'Architecture for AI-Enabled Enterprise Systems', 'Advanced', 5, 'AI gateways, model routing, RAG boundaries, agent tool sandboxes, evals, OWASP LLM 2026 guardrails, cost/latency caps, knowing when NOT to use AI.', ['CRS-35', 'AI-35'], ['LES-128', 'LES-130'], ['OWASP LLM 2026'], 'Synthesizes Step 18 AI with conventional enterprise systems.', [
    mkL('ea-24-01', 'Integrating Probabilistic AI Safely Behind Gateways', 40, 'Isolate provider churn, quotas, ACLs, evals, and deterministic fallbacks inside an AI gateway.', 'Not every workflow benefits from LLMs or autonomous agents.', ['Keep authorization, billing limits, and business invariants strictly in deterministic code.', 'Use plain SQL, rules, or GBDTs when deterministic accuracy beats LLM latency/cost.'], 'Wiring direct un-budgeted LLM SDK calls straight from frontend or random services.', 'Central AI gateway simplifies auditing/routing at minor extra network hop.', 'Why route direct provider calls through an internal AI gateway?', 'Unified auth, token caps, PII scrubbing, tracing, model swaps, and outage fallbacks.', 'OWASP GenAI 2026', 'https://genai.owasp.org/'),
  ]),
  mkC(25, 'Level 6: Cross-Cutting', 'Enterprise Search, Knowledge and Information Architecture', 'Advanced', 4, 'Search boundaries, content ownership, indexing pipelines, tenant-aware permissions, federated search, knowledge graphs, hybrid retrieval.', ['CRS-33', 'SIR-22'], ['LES-124'], ['Hybrid Search'], 'Integrates Step 17 search across enterprise knowledge silos.', [
    mkL('ea-25-01', 'Federated vs Centralized Enterprise Search Indexes', 35, 'Balance real-time ACL parity against unified cross-domain ranking.', 'Federating 10 slow APIs live breaks p95 latency and prevents global relevance ranking.', ['Central CDC-fed indices deliver unified BM25+vector ranking with strict ACL metadata sync.', 'Keep authoritative source of truth inside owning domain databases; treat indices as rebuildable projections.'], 'Letting search indices become the sole durable store of business documents.', 'Centralized search boosts relevance sharply while demanding careful ACL mirror sync.', 'Why rebuildable search indices simplify enterprise upgrades?', 'Mappings, stemmers, and embeddings upgrade cleanly via alias swaps.', 'Elastic Architecture Docs', 'https://www.elastic.co/guide/'),
  ]),
  mkC(26, 'Level 6: Cross-Cutting', 'Enterprise Data, Analytics and AI Platform Architecture', 'Advanced', 5, 'Operational/analytical separation, lakehouse + warehouse + streaming + feature stores, metadata/lineage, governance, cost ownership.', ['CRS-32', 'EA-16'], ['LES-122', 'LES-123'], ['Lakehouse / Feature Store'], 'Connects Step 16 data engineering cleanly with Step 18 ML platforms.', [
    mkL('ea-26-01', 'Coupling Operational, Analytical and AI Layers Safely', 40, 'Feed immutable Bronze/Silver lakehouse data products into both BI and ML feature pipelines.', 'Training ML models straight off mutable OLTP replicas introduces leakage and load risk.', ['Standardize open columnar table formats (Iceberg/Delta/Hudi) so engines read shared truth.', 'Track lineage end-to-end from source OLTP table through transformations to dashboards and model versions.'], 'Running hourly Spark ML jobs directly on the checkout Postgres primary.', 'Open lakehouse separation raises reliability and reuse while adding compaction ops.', 'How do you stop training-serving skew across offline and online features?', 'Share feature definitions inside a single feature store or versioned transform library.', 'Apache Iceberg Docs', 'https://iceberg.apache.org/'),
  ]),
  mkC(27, 'Level 7: Governance & Docs', 'Architecture Documentation and Modeling', 'Intermediate', 5, 'C4 model, UML, ArchiMate, Mermaid, Structurizr, ADRs, RFCs, architecture-as-code, living maintenance.', ['EA-01'], ['LES-158'], ['C4 Model', 'UML', 'ArchiMate'], 'Distinguishes models (C4), languages (UML/ArchiMate), and decisions (ADR).', [
    mkL('ea-27-01', 'C4 Diagrams, UML, ArchiMate and Living ADRs', 40, 'Zoom cleanly from System Context -> Container -> Component while storing decisions in ADRs.', 'Decorative boxes with unlabeled arrows mislead more than no diagram at all.', ['C4 organizes progressive zoom levels; UML/ArchiMate are formal modeling languages; ADRs record why choices won.', 'Store diagrams-as-code (Mermaid/Structurizr) and ADRs in Git right beside source code.'], 'Conflating ADRs with UML diagrams or leaving stale wiki pages untouched for 3 years.', 'Lightweight Git docs stay accurate with tiny review cost.', 'When use a C4 Container diagram vs a Sequence diagram?', 'Container shows static runtime services/DBs; Sequence shows step-by-step runtime call ordering.', 'C4 Model Official', 'https://c4model.com/'),
  ]),
  mkC(28, 'Level 7: Governance & Docs', 'Architecture Decision-Making and Tradeoff Analysis', 'Advanced', 5, 'Decision constraints, alternatives, build vs buy, managed vs self-hosted, POCs, revisiting decisions, stakeholder alignment.', ['EA-02', 'EA-27'], ['LES-158', 'LES-159'], ['Build vs Buy TCO'], 'Grounded in transparent assumptions and evidence.', [
    mkL('ea-28-01', 'Build vs Buy and Time-Boxed Architecture POCs', 40, 'Calculate 3-year total cost of ownership including maintenance, hiring, and security.', 'Sticker-price comparisons ignore on-call salary and migration engineering cost.', ['Build core differentiating capabilities; buy undifferentiated generic plumbing (auth, email, observability).', 'Run short time-boxed spikes to reduce highest technical risk before committing multi-quarter roadmaps.'], 'Treating open-source software as free (ignoring ops/upgrade labor).', 'Buying speeds time-to-market while creating vendor renewal risk.', 'What 3 hidden costs dominate homegrown internal platforms?', 'Ongoing engineer maintenance, security patching, and turnover/onboarding friction.', 'LES-159 TCO Notes', 'https://martinfowler.com/'),
  ]),
  mkC(29, 'Level 7: Governance & Docs', 'Architecture Evaluation and Quality Attribute Analysis', 'Advanced', 5, 'Quality attribute scenarios (stimulus/env/response/measure), ATAM, sensitivity vs tradeoff points, risk themes, continuous fitness functions.', ['EA-27', 'EA-28'], ['LES-158'], ['SEI ATAM'], 'Explains SEI ATAM accurately without heavy theatre.', [
    mkL('ea-29-01', 'ATAM Evaluations and Automated Fitness Functions', 40, 'Surface tradeoff points (impacting 2+ attributes) and automate architectural checks in CI.', 'Popularity never proves an architecture fits your specific quality attributes.', ['Sensitivity point changes one quality attribute sharply; tradeoff point improves one while hurting another.', 'Continuous fitness functions catch forbidden imports, bundle bloat, and latency drift automatically.'], 'Rubber-stamping designs solely because a famous tech company uses them.', 'Scenario-driven reviews catch costly design flaws early in 2 hours.', 'Contrast a sensitivity point vs a tradeoff point.', 'Larger thread pool may raise throughput (sensitivity); adding sync replication raises durability while hurting write latency (tradeoff).', 'SEI ATAM Overview', 'https://insights.sei.cmu.edu/'),
  ]),
  mkC(30, 'Level 7: Governance & Docs', 'Architecture Governance and Standards', 'Advanced', 4, 'Lightweight principles, review boards, exception paths, approved tech lists, tech lifecycle, automated compliance, avoiding bureaucracy.', ['EA-29'], ['LES-158'], ['Continuous Governance'], 'Enables velocity via guardrails rather than ticket bottlenecks.', [
    mkL('ea-30-01', 'Guardrails Over Gatekeepers', 35, 'Replace slow committee approvals with clear principles, automated checks, and transparent exceptions.', 'Rigid blocking boards train engineers to hide work or bypass architecture entirely.', ['Document time-bound exception waivers with explicit expiry and remediation owners.', 'Pair advisory design reviews early when changes remain cheap to adjust.'], 'Equating governance with saying "no" from an ivory tower.', 'Automated paved roads scale safely across dozens of autonomous squads.', 'How do you handle a justified exception to an approved stack?', 'Record a short ADR documenting context, risk mitigation, owner, and review date.', 'Thoughtworks Tech Radar', 'https://www.thoughtworks.com/radar'),
  ]),
  mkC(31, 'Level 8: Modernization & Leadership', 'Architecture Evolution, Modernization and Technical Debt', 'Advanced', 5, 'Architecture drift, debt taxonomy (code/arch/data/ops/security), WSJF prioritization, cost of delay, debt repayment strategies.', ['EA-30'], ['LES-054', 'LES-159'], ['WSJF Debt Prioritization'], 'Separates deliberate strategic debt from accidental rot.', [
    mkL('ea-31-01', 'Measuring and Prioritizing Architectural Debt', 40, 'Quantify debt via slowed delivery hotspots, outage frequency, and security exposure.', 'Not all technical debt deserves fixing immediately; dead modules cost zero.', ['Rank remediation using `WSJF = (Cost of Delay + Risk Reduction) / Effort` rather than loudest complaints.', 'Pay debt opportunistically in high-churn revenue files, leaving stable low-change code alone.'], 'Stopping product shipping for 12 months for an unmeasured rewrite.', 'Targeted incremental refactoring keeps business value flowing continuously.', 'Why leave stable rarely-changed legacy code untouched?', 'Zero change churn means near-zero ongoing drag and high regression risk if rewritten.', 'LES-159 Tech Debt Hotspots', 'https://martinfowler.com/bliki/TechnicalDebt.html'),
  ]),
  mkC(32, 'Level 8: Modernization & Leadership', 'Legacy Modernization and the Strangler Fig Pattern', 'Expert', 6, '8 Rs (rehost, replatform, refactor, rearchitect, rebuild, replace, retain, retire), Strangler Fig, ACLs, CDC data sync, dual-write risks, rollback.', ['EA-31', 'CRS-36'], ['LES-132'], ['Strangler Fig'], 'Deepens LES-132 migration execution and dual-write avoidance.', [
    mkL('ea-32-01', 'Safe Incremental Cutover Without Big-Bang Risk', 45, 'Route slice by slice behind a proxy using CDC instead of fragile dual writes.', 'Big-bang multi-year rewrites routinely ship late missing years of edge-case bug fixes.', ['Strangler Fig intercepts incoming requests, migrating low-risk slices incrementally with instant rollback.', 'Avoid uncoordinated application dual writes; use WAL-based CDC or outbox synchronization for data parity.'], 'Assuming parallel dual-writing to two databases stays consistent under crashes.', 'Incremental migration takes coordination while slashing existential cutover risk drastically.', 'What makes dual writes dangerous during DB migration?', 'Partial failure updates DB A while failing DB B with no shared atomic commit, causing silent divergence.', 'Fowler Strangler Fig', 'https://martinfowler.com/bliki/StranglerFigApplication.html'),
  ]),
  mkC(33, 'Level 8: Modernization & Leadership', 'Enterprise Architecture Portfolio and Technology Strategy', 'Expert', 5, 'Application rationalization, tech lifecycle/radar, vendor strategy, strategic roadmaps, investment prioritization.', ['EA-04', 'EA-31'], ['LES-159'], ['Technology Radar'], 'Aligns multi-year tech bets directly with business goals.', [
    mkL('ea-33-01', 'Application Rationalization and Technology Radars', 40, 'Categorize tooling clearly into Adopt, Trial, Assess, and Hold.', 'Unchecked tool sprawl fragments hiring, security patching, and on-call expertise.', ['Retire overlapping legacy apps once capabilities migrate cleanly, freeing real licensing/ops budgets.', 'Link multi-quarter platform investments directly to quantified product velocity or risk metrics.'], 'Running 4 competing message brokers because each team picked its favorite.', 'Standardization multiplies leverage while requiring narrow exception valves for real innovation.', 'Explain the 4 rings of a Technology Radar.', 'Adopt (default safe), Trial (low-risk pilot), Assess (research), Hold (stop starting new work).', 'Thoughtworks Radar', 'https://www.thoughtworks.com/radar'),
  ]),
  mkC(34, 'Level 8: Modernization & Leadership', 'Engineering Leadership and Technical Decision-Making', 'Expert', 5, 'Decision ownership, influencing without authority, resolving technical conflict, mentoring, handling failed decisions honestly.', ['EA-28'], ['LES-158', 'LES-160'], ['Disagree & Commit'], 'Practical cross-team leadership without formal management title.', [
    mkL('ea-34-01', 'Influencing Without Authority and Disagree-and-Commit', 40, 'Build alignment using written evidence, fair options analysis, and calm listening.', 'Senior engineers lose trust quickly when winning arguments via rank rather than logic.', ['Document strongest arguments for rejected options inside RFCs so critics feel genuinely heard.', 'Own failed bets openly via blameless learning reviews and pivot cleanly based on real data.'], 'Equating leadership with dominating every architecture meeting.', 'Written clarity scales influence across time zones while slowing knee-jerk verbal chats.', 'How do you break a deadlock between two strong teams?', 'Clarify shared business goals, write down measurable criteria, time-box a small POC, decide clearly with review date.', 'StaffEng Guides', 'https://staffeng.com/'),
  ]),
  mkC(35, 'Level 8: Modernization & Leadership', 'Architecture Team Leadership, Communication and Stakeholders', 'Expert', 5, 'Executive translation, RFC writing, design review facilitation, negotiation, change management, managing expectations.', ['EA-34'], ['LES-158', 'LES-160'], ['Executive Comm'], 'Tailors technical risk clearly to engineers, PMs, and executives.', [
    mkL('ea-35-01', 'Translating Technical Risk to Business Decisions', 40, 'Lead executive summaries with impact, cost, risk, options, and clear recommendation.', 'Opening a CFO presentation with Kubernetes YAML loses decision support immediately.', ['State explicitly what happens if we do nothing alongside cost and timeline of each option.', 'Separate reversible details from decisions requiring executive sponsorship.'], 'Hiding delivery uncertainty to appear confident.', 'Transparent early risk reporting builds long-term trust with leadership.', 'Structure a 1-page executive architecture memo.', 'Context -> Risk/Impact -> 2-3 Options (Cost/Time/Tradeoff) -> Recommendation -> Next Milestone.', 'StaffEng Communication', 'https://staffeng.com/guides/'),
  ]),
  mkC(36, 'Level 8: Modernization & Leadership', 'Principal Engineer Skills, Mentorship and Engineering Culture', 'Expert', 5, 'Senior/Staff/Principal archetypes, organizational leverage, Conway Law, Reverse Conway, Team Topologies, succession, avoiding bottlenecks.', ['EA-35'], ['LES-160'], ['Conway Law / Team Topologies'], 'Explicitly notes titles and expectations vary across companies.', [
    mkL('ea-36-01', 'Organizational Leverage, Conway Law and Succession', 40, 'Multiply dozens of engineers through clear standards, mentorship, and clean team boundaries.', 'Being the lone hero who personally approves every PR creates a fragile single point of failure.', ['Conway Law notes systems tend to mirror communication structures; Reverse Conway aligns teams around desired bounded contexts.', 'Invest actively in growing future Staff engineers so critical knowledge never sits in one head.'], 'Treating Conway Law as an unbreakable physical decree or assuming every company defines Principal identically.', 'High leverage grows organizational capability while demanding restraint from coding every hot task yourself.', 'How do you avoid becoming an architectural bottleneck?', 'Coach peers to author RFCs, automate guardrails, delegate ownership, and step back once patterns stabilize.', 'Team Topologies', 'https://teamtopologies.com/'),
  ]),
];
