import type { EngineeringCaseStudy } from '@/domain/engineering-case';

function hypotheticalCase(input: {
  id: string;
  title: string;
  shortDescription: string;
  difficulty: EngineeringCaseStudy['difficulty'];
  architectureType: string;
  problem: string;
  components: Array<{ name: string; responsibility: string }>;
  decisionTitle: string;
  followUp: string;
}): EngineeringCaseStudy {
  return {
    id: input.id,
    title: input.title,
    shortDescription: input.shortDescription,
    domain: 'Security engineering',
    difficulty: input.difficulty,
    learningObjectives: [
      'Separate this hypothetical design from any named company architecture.',
      'Place authentication, authorization, and audit checks on the server path.',
      'Name remaining risk after the chosen control is applied.',
    ],
    prerequisites: ['LES-114', 'LES-116'],
    estimatedReadingMinutes: 18,
    technicalConcepts: ['Trust boundary', 'Authorization', 'Audit logging', 'Least privilege'],
    architectureComponents: input.components.map((item) => item.name),
    relatedLessonIds: ['LES-114', 'LES-116', 'LES-117'],
    relatedPathIds: ['path-security-engineering', 'path-security'],
    glossaryTerms: ['Availability', 'Idempotency', 'Observability', 'Lockfile'],
    practiceLabIds: ['sd-news-feed'],
    followUpCaseIds: [input.followUp],
    publicationStatus: 'published',
    evidenceClass: 'hypothetical_scenario',
    architectureType: input.architectureType,
    studySequence: [
      'Read LES-114 and LES-116.',
      'Study this hypothetical design.',
      'Complete the security challenge.',
      'Open the security engineering labs and review the related control.',
    ],
    problemBackground: {
      system: 'A hypothetical teaching system, not a named company architecture.',
      purpose: input.problem,
      users: 'Application developers, security reviewers, and on-call engineers.',
      problem: input.problem,
      whyInteresting: 'Usability, least privilege, and auditability pull the design in different directions.',
    },
    requirements: {
      functional: ['Authenticate the caller.', 'Authorize the requested object.', 'Record a security-relevant action.'],
      nonFunctional: ['Fail closed when identity or policy cannot be checked.', 'Keep secrets out of logs and client responses.'],
      performance: ['Educational target: keep the authorization check on the request path, not a measured production SLA.'],
      availability: ['A failed auth check should deny the request rather than skip the control.'],
      security: ['The server decides access.', 'Tenant and object ownership are checked on every sensitive read and write.'],
      data: ['Sensitive fields stay out of default API responses.'],
      operational: ['Security events are reviewable without storing passwords or raw tokens.'],
    },
    claims: [
      { statement: 'This case is a hypothetical engineering scenario created for teaching.', kind: 'hypothetical_example', sourceIds: [] },
      { statement: 'A hidden button is not authorization. The server must deny an unauthorized caller.', kind: 'engineering_interpretation', sourceIds: [] },
      { statement: 'The identifiers and timings in this case are educational assumptions, not measurements from a live system.', kind: 'educational_assumption', sourceIds: [] },
    ],
    architecture: {
      components: input.components,
      dataFlow: ['A request crosses a public trust boundary.', 'Identity is verified.', 'Authorization is checked for the object.', 'The action is recorded without secret values.'],
      communication: ['Synchronous user or service requests.', 'Asynchronous audit events.'],
      storage: ['Application data behind a private store.', 'Audit records with restricted readers.'],
      externalDependencies: ['A real system would use an identity provider and a secret store. This case does not connect them.'],
      failureBoundaries: ['An invalid token is rejected.', 'A missing authorization check is treated as a defect, not a convenience.'],
    },
    diagrams: [
      {
        id: `${input.id}-flow`,
        kind: 'flowchart',
        title: input.title,
        caption: 'Hypothetical security flow for teaching.',
        explanation: 'The request is authenticated, authorized, filtered, and logged. Each step is a server decision.',
        items: input.components.map((item) => ({ label: item.name, detail: item.responsibility, tone: 'default' as const })),
      },
    ],
    decisions: [
      {
        id: `${input.id}:access-gate`,
        title: input.decisionTitle,
        context: 'Teams want a fast feature and also need a reliable access check.',
        problem: 'Skipping a server check reduces delay and can expose another tenant or object.',
        constraints: ['Authorization stays on the server.', 'Logs do not store secrets.'],
        alternatives: [
          { name: 'Trust the client UI', summary: 'Faster to ship and weaker against a modified request.' },
          { name: 'Check identity and object ownership on the server', summary: 'More work and a safer default.' },
        ],
        chosenApproach: 'Verify identity, authorize the object, filter the response, and write an audit record.',
        reasoning: 'A rendered page can hide a button. A crafted request can still reach the API.',
        tradeoffs: ['Server checks add a lookup.', 'Client-only checks fail open.'],
        risks: ['A forgotten secondary path such as export or search can bypass the primary check.'],
        consequences: ['Reviewers test negative cases with a second user or tenant.'],
        reconsiderWhen: ['The endpoint is intentionally public and returns only public data.'],
      },
    ],
    scalingChallenges: ['Authorization lookups can become a hotspot.', 'Audit volume grows with traffic.', 'Shared caches can leak tenant data if keys omit the tenant id.'],
    failureScenarios: [
      { title: 'Cross-object read', whatHappens: 'A caller requests another user object by changing an id.', architectureResponse: 'The server compares the caller with the owner and returns 404 or 403.', remainingVulnerability: 'A later export path can still leak the object if it skips the same check.' },
      { title: 'Expired credential', whatHappens: 'A token or session is presented after expiry.', architectureResponse: 'The server rejects the credential and requires a fresh login or rotated refresh token.', remainingVulnerability: 'A stolen unexpired token still works until revocation or expiry.' },
    ],
    lessons: {
      important: ['Keep authorization on the server.', 'Test the negative path with a second identity.'],
      misconceptions: ['HTTPS does not authorize a caller.', 'A passing happy-path test does not prove tenant isolation.'],
      tradeoffs: ['Failing closed can interrupt users when the identity service is down.'],
      recommendations: ['Allowlist response fields.', 'Record admin and auth events.', 'Keep this case labeled hypothetical.'],
      relatedConcepts: ['Trust boundary', 'Least privilege', 'Audit logging'],
      furtherQuestions: ['Which secondary endpoints skip the owner check?', 'Where is the audit log stored?'],
    },
    challenges: [
      {
        id: `${input.id}:access-choice`,
        title: input.decisionTitle,
        kind: 'architecture_decision',
        prompt: 'Choose where an object read is authorized.',
        requirements: ['Keep the check on the server.', 'Name a negative test.', 'State remaining risk.'],
        alternatives: ['Hide the button in the UI.', 'Authorize the object on every server read.'],
        evaluationCriteria: ['The answer keeps authorization on the server.', 'The answer names a second identity or tenant.'],
        referenceDiscussion: 'Authorize the object on the server and test a second identity. This is a hypothetical teaching design.',
      },
    ],
    assessmentQuestions: [
      { id: `${input.id}:q1`, question: 'Where should object authorization run?', options: ['Only in the browser UI', 'On the server for every sensitive read and write'], correctIndex: 1, explanation: 'A client can be modified. The server must decide access.' },
      { id: `${input.id}:q2`, question: 'What does a happy-path test with one user miss?', options: ['A missing stylesheet', 'A cross-user or cross-tenant read'], correctIndex: 1, explanation: 'Isolation failures appear when a second identity requests the first identity object.' },
    ],
    sources: [],
  };
}

export const SECURITY_ENGINEERING_CASES: EngineeringCaseStudy[] = [
  {
    id: 'ecs-log4shell-2021',
    title: 'Apache Log4j Log4Shell vulnerability, 2021',
    shortDescription:
      'A public supply-chain and logging incident: CVE-2021-44228 in Apache Log4j, with CISA and Apache guidance to inventory, patch, and hunt.',
    domain: 'Security engineering',
    difficulty: 'advanced',
    learningObjectives: [
      'Separate the published vulnerability facts from later engineering interpretation.',
      'Explain why a logging library can become a remote trust-boundary failure.',
      'Describe inventory, patching, and detection work without reproducing exploit material.',
    ],
    prerequisites: ['LES-118', 'LES-116'],
    estimatedReadingMinutes: 22,
    technicalConcepts: ['Supply chain', 'Dependency inventory', 'Patching', 'Untrusted log content', 'Incident response'],
    architectureComponents: ['Application runtime', 'Log4j library', 'Directory or naming lookup', 'Patch and inventory process'],
    relatedLessonIds: ['LES-116', 'LES-118', 'LES-114'],
    relatedPathIds: ['path-security-engineering', 'path-security'],
    glossaryTerms: ['Availability', 'Observability', 'Lockfile'],
    practiceLabIds: [],
    followUpCaseIds: ['ecs-secure-api-hypothetical'],
    publicationStatus: 'published',
    evidenceClass: 'documented_incident',
    organization: 'Apache Software Foundation',
    architectureType: 'Logging library in a Java application',
    studySequence: [
      'Read LES-118 on dependency and supply-chain security.',
      'Study the CISA advisory and Apache Log4j security page.',
      'Complete the inventory and patch challenge.',
      'Read the hypothetical secure API case for authorization follow-up.',
    ],
    problemBackground: {
      system: 'Apache Log4j 2, a Java logging library used inside many applications, as described by Apache and CISA.',
      purpose: 'Record application events. Log4j 2 also supported lookup features that could resolve values while formatting a log message.',
      users: 'Application developers, operators, and vendors who shipped products containing Log4j.',
      problem:
        'CVE-2021-44228 allowed an attacker who could control log messages or parameters to trigger a JNDI lookup that did not protect against attacker-controlled endpoints.',
      whyInteresting:
        'The public record shows how a widely embedded library, incomplete inventory, and follow-on CVEs turned one disclosure into a long patch and hunt effort.',
    },
    requirements: {
      functional: ['Applications continue to log events.', 'Untrusted content must not become executable lookup instructions.'],
      nonFunctional: ['Vendors and operators need a way to find affected versions.', 'Patches must be applied without waiting for a perfect inventory.'],
      performance: ['The public advisories do not publish a single global performance impact table.'],
      availability: ['CISA described Log4Shell as a remote code execution issue that could lead to full system control.', 'Later Log4j issues also included denial-of-service cases.'],
      security: ['Log messages and parameters are untrusted content.', 'Only log4j-core is listed by Apache as impacted by CVE-2021-44228.'],
      data: ['A successful compromise could steal information. This case does not reconstruct a specific victim dataset.'],
      operational: ['CISA recommended identifying affected assets, upgrading, and starting hunt and incident response.'],
    },
    claims: [
      {
        statement:
          'CISA advisory AA21-356A, last revised 23 December 2021, describes Log4Shell as CVE-2021-44228, disclosed on 10 December 2021, affecting Apache Log4j versions 2.0-beta9 to 2.14.1.',
        kind: 'verified_public_fact',
        sourceIds: ['cisa-aa21-356a'],
      },
      {
        statement:
          'Apache states that CVE-2021-44228 affects log4j-core, that applications using only log4j-api are not impacted by that CVE, and that the issue was discovered by Chen Zhaojun of the Alibaba Cloud Security Team.',
        kind: 'verified_public_fact',
        sourceIds: ['apache-log4j-security'],
      },
      {
        statement:
          'The durable lesson is inventory plus patching. A service can be exposed through a transitive logging dependency even when application code never mentions Log4j.',
        kind: 'engineering_interpretation',
        sourceIds: ['cisa-aa21-356a', 'apache-log4j-security'],
      },
      {
        statement:
          'This case does not reconstruct a named victim architecture, exploit payload, or unpublished incident timeline. Those details are outside the public teaching record used here.',
        kind: 'educational_assumption',
        sourceIds: ['cisa-aa21-356a'],
      },
    ],
    architecture: {
      components: [
        { name: 'Application', responsibility: 'Writes log messages that may include user-controlled text.' },
        { name: 'Log4j core', responsibility: 'Formats and writes logs. Vulnerable versions performed unsafe lookups.' },
        { name: 'Lookup destination', responsibility: 'A naming or directory endpoint that a vulnerable lookup could contact.' },
        { name: 'Inventory and patch path', responsibility: 'Find affected versions and upgrade them.' },
      ],
      dataFlow: [
        'An application logs a message or parameter.',
        'A vulnerable Log4j version could interpret lookup syntax in that content.',
        'Operators identify affected products and upgrade the library.',
      ],
      communication: ['Application to logging library in process.', 'A vulnerable lookup could create an outbound request. This case does not describe exploit construction.'],
      storage: ['Log files or a log pipeline.', 'Dependency manifests and SBOMs used for inventory.'],
      externalDependencies: ['Apache Log4j releases.', 'Vendor product updates that embed the library.'],
      failureBoundaries: [
        'Untrusted log content must not control code loading.',
        'A later CVE showed that an incomplete first fix still needed a further upgrade.',
      ],
    },
    diagrams: [
      {
        id: 'log4shell-2021-boundary',
        kind: 'architecture',
        title: 'Log4Shell trust boundary',
        caption: 'Teaching diagram of the public vulnerability class, not a victim architecture.',
        explanation: 'User-controlled text reaches a logging library. The library must treat that text as data. Inventory and patching sit beside the runtime.',
        items: [
          { label: 'Untrusted input', detail: 'May appear in a log message', tone: 'danger' },
          { label: 'Application', detail: 'Writes the log event', tone: 'default' },
          { label: 'Log4j core', detail: 'Must not execute lookups from untrusted text', tone: 'warn' },
          { label: 'Patch inventory', detail: 'Find and upgrade affected versions', tone: 'accent' },
        ],
      },
    ],
    decisions: [
      {
        id: 'log4shell-inventory-and-patch',
        title: 'Inventory affected Log4j versions and patch, rather than waiting for a complete exploit narrative',
        context: 'CISA reported active exploitation and widespread scanning after disclosure.',
        problem: 'Organizations often cannot name every product that embeds a logging library.',
        constraints: [
          'CISA recommended identifying assets, upgrading, and starting hunt procedures.',
          'Apache published version-specific fixes. Later CVEs required later versions than the first Log4Shell patch.',
        ],
        alternatives: [
          { name: 'Block only known exploit strings at the edge', summary: 'Can reduce some traffic and misses encoding variants and internal paths.' },
          { name: 'Inventory, upgrade, and hunt', summary: 'Removes the vulnerable library and looks for prior compromise.' },
        ],
        chosenApproach: 'Follow the public guidance: identify affected assets, upgrade to a fixed version, and hunt for compromise.',
        reasoning: 'A WAF rule is not a substitute for removing a vulnerable library that can be reached through many products.',
        tradeoffs: [
          'Emergency upgrades can break applications that depended on removed features.',
          'Waiting for a perfect inventory leaves known-vulnerable versions running.',
        ],
        risks: ['A nested dependency can remain after the direct package is updated.', 'An incomplete first patch can leave a later CVE open.'],
        consequences: ['Teams keep an SBOM or equivalent inventory and watch vendor advisories after the first patch.'],
        reconsiderWhen: ['A product does not include log4j-core and the vendor has confirmed that fact.'],
      },
    ],
    scalingChallenges: [
      'Log4j is widely embedded, so inventory spans first-party apps and vendor products.',
      'CISA noted that mitigations were resource intensive.',
      'Follow-on CVEs required additional upgrades after the first disclosure.',
    ],
    failureScenarios: [
      {
        title: 'Unknown transitive dependency',
        whatHappens: 'A service is exposed because a vendor package still embeds a vulnerable Log4j version.',
        architectureResponse: 'Query manifests, SBOMs, and vendor advisories, then upgrade or isolate the product.',
        remainingVulnerability: 'A product with no published inventory can still hide the library.',
      },
      {
        title: 'Incomplete first patch',
        whatHappens: 'An organization upgrades only far enough for the first CVE and misses a later related CVE.',
        architectureResponse: 'Track the Apache and CISA version guidance as it changes.',
        remainingVulnerability: 'A stale advisory snapshot can leave a later issue unpatched.',
      },
    ],
    incident: {
      label: 'documented',
      triggeringEvent:
        'CISA states that Log4Shell was disclosed on 10 December 2021. Public reporting cited by CISA said exploitation began on or around 1 December 2021.',
      rootCause:
        'Apache states that JNDI features used in configuration, log messages, and parameters did not protect against attacker-controlled LDAP and other JNDI endpoints.',
      contributingFactors: [
        'Log4j is used in many consumer, enterprise, and operational technology products.',
        'CISA said the issues were easy to exploit and that mitigations were resource intensive.',
        'Follow-on CVEs CVE-2021-45046 and CVE-2021-45105 appeared after the first disclosure.',
      ],
      detection:
        'CISA recommended hunt and incident response procedures to detect possible exploitation. This case does not publish a detection signature.',
      detectionFailure:
        'Organizations that did not know where Log4j was present could not confirm exposure quickly.',
      customerImpact:
        'CISA stated that Log4Shell could allow remote code execution and full control of a vulnerable system. This case does not invent a victim count.',
      recovery:
        'CISA recommended patching. For Java 8 or later, the December 2021 joint advisory recommended Log4j 2.17.0 or newer. Apache later documented additional fixed versions as more CVEs appeared.',
      recoveryFailure:
        'Waiting for every vendor to confirm exposure delayed upgrades. An incomplete first fix left some configurations exposed to later CVEs.',
      communication:
        'CISA, Apache, and partner agencies published advisories. This case uses those public documents and does not add unpublished victim statements.',
      prevention: [
        'Keep a dependency inventory that includes transitive libraries.',
        'Treat log content as untrusted data.',
        'Apply vendor patches and re-check after follow-on advisories.',
      ],
      followUp: [
        'Apache continues to publish Log4j security notices.',
        'This case study does not claim which library versions a named company runs in 2026.',
      ],
    },
    lessons: {
      important: [
        'A logging library sits on a trust boundary when it formats untrusted content.',
        'Inventory and patching are the primary public mitigations.',
      ],
      misconceptions: [
        'If application code never imports Log4j, the service cannot be affected.',
        'The first patched version remains sufficient after later CVEs.',
      ],
      tradeoffs: ['Emergency upgrades reduce exposure and can break features that depended on lookups.'],
      recommendations: [
        'Keep SBOMs or equivalent inventories.',
        'Do not reproduce exploit payloads in internal runbooks used for teaching.',
      ],
      relatedConcepts: ['Supply chain', 'Untrusted input', 'Patch management'],
      furtherQuestions: ['Which products embed a logging library indirectly?', 'How is a later CVE tracked after the first upgrade?'],
    },
    challenges: [
      {
        id: 'ecs-log4shell-2021:inventory',
        title: 'Choose an inventory and patch response',
        kind: 'incident_analysis',
        prompt: 'A Java service may embed Log4j through a vendor package. Choose the first response using only the public guidance.',
        requirements: ['Name inventory.', 'Name upgrade.', 'Avoid writing an exploit.'],
        alternatives: ['Wait for a public victim list.', 'Identify affected assets, upgrade, and hunt.'],
        evaluationCriteria: ['The answer includes inventory and patching.', 'The answer does not include exploit steps.'],
        referenceDiscussion:
          'CISA recommended identifying affected assets, upgrading, and starting hunt procedures. This challenge stays on those defensive steps.',
      },
    ],
    assessmentQuestions: [
      {
        id: 'ecs-log4shell-2021:q1',
        question: 'Which library did Apache say is impacted by CVE-2021-44228?',
        options: ['Only log4j-api', 'log4j-core'],
        correctIndex: 1,
        explanation: 'Apache states that only log4j-core is impacted by CVE-2021-44228.',
      },
      {
        id: 'ecs-log4shell-2021:q2',
        question: 'What did CISA recommend after disclosure?',
        options: ['Ignore vendor products', 'Identify affected assets, upgrade, and hunt'],
        correctIndex: 1,
        explanation: 'The joint advisory recommended inventory, patching, and hunt or incident response.',
      },
    ],
    sources: [
      {
        id: 'cisa-aa21-356a',
        title: 'Mitigating Log4Shell and Other Log4j-Related Vulnerabilities',
        publisher: 'CISA',
        url: 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-356a',
        publicationDate: '2021-12-23',
        accessedOn: '2026-12-27',
        sourceClass: 'primary',
        claims: [
          'Log4Shell is CVE-2021-44228, disclosed on 10 December 2021.',
          'CISA recommended identifying assets, upgrading, and hunting.',
        ],
        limitation: 'The advisory is a December 2021 snapshot. Later Apache notices updated fixed versions.',
      },
      {
        id: 'apache-log4j-security',
        title: 'Apache Log4j security vulnerabilities',
        publisher: 'Apache Software Foundation',
        url: 'https://logging.apache.org/log4j/2.x/security.html',
        accessedOn: '2026-12-27',
        sourceClass: 'primary',
        claims: [
          'CVE-2021-44228 affects log4j-core.',
          'JNDI features did not protect against attacker-controlled endpoints.',
        ],
      },
    ],
  },
  hypotheticalCase({
    id: 'ecs-secure-api-hypothetical',
    title: 'Hypothetical secure REST API',
    shortDescription: 'An educational API with server authorization, response filtering, and webhook checks. This is not a documented company architecture.',
    difficulty: 'intermediate',
    architectureType: 'Authenticated resource API',
    problem: 'A public API returns extra fields and trusts object ids from the caller.',
    components: [
      { name: 'API gateway', responsibility: 'Authenticate callers and apply rate limits.' },
      { name: 'Orders service', responsibility: 'Authorize the object and filter the response.' },
      { name: 'Private database', responsibility: 'Store orders behind the service.' },
      { name: 'Audit log', responsibility: 'Record access without secret values.' },
    ],
    decisionTitle: 'Choose server object checks versus client-only hiding',
    followUp: 'ecs-authz-boundary-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-authz-boundary-hypothetical',
    title: 'Hypothetical authorization boundary service',
    shortDescription: 'An educational identity and authorization split for users, services, and admin routes. This is not a documented company architecture.',
    difficulty: 'advanced',
    architectureType: 'Identity and policy service',
    problem: 'Admin routes and object reads currently share one loosely checked token.',
    components: [
      { name: 'Identity provider', responsibility: 'Issue and verify short-lived credentials.' },
      { name: 'Policy service', responsibility: 'Decide role, attribute, and object access.' },
      { name: 'Application service', responsibility: 'Enforce the decision before reading data.' },
      { name: 'Audit log', responsibility: 'Record privileged actions.' },
    ],
    decisionTitle: 'Choose centralized policy checks versus per-handler copies',
    followUp: 'ecs-ecommerce-threat-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-ecommerce-threat-hypothetical',
    title: 'Hypothetical e-commerce threat model',
    shortDescription: 'An educational shop design with checkout, inventory, and payment boundaries. This is not a documented company architecture.',
    difficulty: 'intermediate',
    architectureType: 'Public commerce platform',
    problem: 'Checkout, admin, and file upload paths share one flat trust zone.',
    components: [
      { name: 'Storefront', responsibility: 'Collect public browsing and checkout requests.' },
      { name: 'Checkout API', responsibility: 'Authenticate buyers and authorize orders.' },
      { name: 'Payment boundary', responsibility: 'Keep card handling on a dedicated path.' },
      { name: 'Admin console', responsibility: 'Require stronger identity and audit logging.' },
    ],
    decisionTitle: 'Choose a separate admin boundary versus a shared public API',
    followUp: 'ecs-cloud-config-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-cloud-config-hypothetical',
    title: 'Hypothetical cloud configuration review',
    shortDescription: 'An educational cloud account with storage, identity, and network checks. This is not a documented company architecture.',
    difficulty: 'intermediate',
    architectureType: 'Cloud account guardrails',
    problem: 'A public bucket and wildcard role were created for a demo and never closed.',
    components: [
      { name: 'Identity roles', responsibility: 'Grant least-privilege access to workloads.' },
      { name: 'Object store', responsibility: 'Keep customer files private.' },
      { name: 'Network boundary', responsibility: 'Keep databases off the public internet.' },
      { name: 'Audit trail', responsibility: 'Record configuration and access changes.' },
    ],
    decisionTitle: 'Choose private storage with workload identity versus a public demo bucket',
    followUp: 'ecs-ir-investigation-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-ir-investigation-hypothetical',
    title: 'Hypothetical security incident investigation',
    shortDescription: 'An educational incident with synthetic login failures, an export, and an evidence note. This is not a documented company incident.',
    difficulty: 'advanced',
    architectureType: 'Detection and response loop',
    problem: 'Repeated failed logins are followed by a successful login and a bulk export.',
    components: [
      { name: 'Auth logs', responsibility: 'Record synthetic login success and failure.' },
      { name: 'API logs', responsibility: 'Record export actions.' },
      { name: 'Detection rule', responsibility: 'Alert when a threshold and sequence appear.' },
      { name: 'Evidence store', responsibility: 'Keep a custody note for copied logs.' },
    ],
    decisionTitle: 'Choose sequence correlation versus a single failed-login alert',
    followUp: 'ecs-secure-rag-hypothetical',
  }),
  hypotheticalCase({
    id: 'ecs-secure-rag-hypothetical',
    title: 'Hypothetical secure RAG application',
    shortDescription: 'An educational retrieval application with tenant filters, tool allowlists, and output checks. This is not a documented company architecture.',
    difficulty: 'advanced',
    architectureType: 'Tenant-filtered retrieval app',
    problem: 'Retrieved documents and model output are currently treated as trusted instructions.',
    components: [
      { name: 'Retriever', responsibility: 'Filter documents by tenant before context assembly.' },
      { name: 'Model gateway', responsibility: 'Cap tokens and keep secrets out of prompts.' },
      { name: 'Tool allowlist', responsibility: 'Allow only approved actions after validation.' },
      { name: 'Output checker', responsibility: 'Treat model text as untrusted before render or tool use.' },
    ],
    decisionTitle: 'Choose deterministic retrieval filters versus prompt-only instructions',
    followUp: 'ecs-multi-tenant-saas',
  }),
];
