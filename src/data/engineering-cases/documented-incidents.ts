import type { EngineeringCaseStudy } from '@/domain/engineering-case';

const ACCESSED = '2026-12-26';

export const DOCUMENTED_INCIDENT_CASES: EngineeringCaseStudy[] = [
  {
    id: 'ecs-gitlab-2017-database',
    title: 'GitLab.com database deletion and failed recovery, 2017',
    shortDescription:
      'A public postmortem of accidental primary database deletion, silent backup failure, and a long restore from a staging snapshot.',
    domain: 'Database engineering',
    difficulty: 'intermediate',
    learningObjectives: [
      'Separate the triggering deletion from the backup and restore failures that extended the outage.',
      'Explain why replication is a failover tool and not a complete disaster recovery plan.',
      'Design backup ownership, restore tests, and host safety checks from the public lessons.',
    ],
    prerequisites: ['LES-063', 'LES-112'],
    estimatedReadingMinutes: 22,
    technicalConcepts: ['Replication', 'Durability', 'Backups', 'Point-in-time recovery', 'Incident analysis'],
    architectureComponents: ['PostgreSQL primary', 'Hot standby', 'pg_dump backups', 'LVM snapshots', 'Staging restore path'],
    relatedLessonIds: ['LES-063', 'LES-088', 'LES-112', 'LES-113'],
    relatedPathIds: ['path-database', 'path-reliability'],
    glossaryTerms: ['Replication', 'Durability', 'Availability', 'Fault tolerance'],
    practiceLabIds: [],
    followUpCaseIds: ['ecs-postgres-standby', 'ecs-google-cloud-2019-network'],
    publicationStatus: 'published',
    evidenceClass: 'documented_incident',
    organization: 'GitLab',
    architectureType: 'Primary and standby database',
    studySequence: [
      'Read LES-063 on replicas, backups, and recovery objectives.',
      'Study this incident with the public postmortem open.',
      'Complete the restore-proof challenge.',
      'Read the PostgreSQL standby case for current product mechanics.',
    ],
    problemBackground: {
      system: 'GitLab.com, the hosted GitLab service, as described in the February 10, 2017 postmortem.',
      purpose: 'Host Git repositories, issues, merge requests, comments, and related application data for GitLab.com users.',
      users: 'GitLab.com users. The postmortem states that GitLab Enterprise, GitHost, and self-managed GitLab CE users were not affected.',
      problem:
        'An engineer removed the PostgreSQL data directory on the primary while trying to rebuild the secondary. Several backup paths then failed, so recovery used an older staging snapshot and lost a window of database changes.',
      whyInteresting:
        'The public write-up shows how one operational mistake became a long outage because backups, notifications, and restore practice were already broken.',
    },
    requirements: {
      functional: [
        'Keep GitLab.com application data available for reads and writes.',
        'Preserve repositories and wikis stored outside the deleted database directory.',
        'Restore service after a primary database loss.',
      ],
      nonFunctional: [
        'Database durability for recently written application data.',
        'A restore path that operators can execute under incident pressure.',
      ],
      performance: [
        'The postmortem reports increased database load on the day of the incident. It does not publish a full request-rate table.',
      ],
      availability: [
        'The postmortem states that GitLab.com was unavailable for many hours.',
        'The postmortem five-whys analysis says GitLab.com was down for about 18 hours.',
      ],
      security: [
        'Direct access to staging and production databases was restricted.',
        'The public document later noted that engineer names should be redacted in future incident write-ups.',
      ],
      data: [
        'The postmortem opening states that database modifications between 17:20 and 00:00 UTC on January 31, 2017 were lost. A later impact section in the same postmortem says data created between 17:20 and 23:30 UTC was lost. Recovery restored the database to 17:20 UTC.',
        'Git repositories and wikis were stored separately and were not removed by the database deletion.',
      ],
      operational: [
        'At the time, GitLab.com used one primary and one hot standby used only for failover.',
        'WAL archiving was not in use.',
      ],
    },
    claims: [
      {
        statement:
          'On January 31, 2017, GitLab.com lost production database data after an accidental removal of the primary PostgreSQL data directory.',
        kind: 'verified_public_fact',
        sourceIds: ['gitlab-postmortem'],
      },
      {
        statement:
          'The pg_dump backup procedure failed because it ran PostgreSQL 9.2 tools against a PostgreSQL 9.6 database, and failure emails were rejected because DMARC was not enabled for those cron emails.',
        kind: 'verified_public_fact',
        sourceIds: ['gitlab-postmortem'],
      },
      {
        statement:
          'The durable lesson is that untested backups are assumptions. A replica that can be wiped during the same procedure is not an independent recovery copy.',
        kind: 'engineering_interpretation',
        sourceIds: ['gitlab-postmortem'],
      },
      {
        statement:
          'A modern team should also keep continuous WAL archiving and point-in-time recovery. That recommendation is an educational follow-up, not a claim that GitLab.com still runs the 2017 topology.',
        kind: 'educational_assumption',
        sourceIds: ['gitlab-postmortem'],
      },
    ],
    architecture: {
      components: [
        { name: 'Primary PostgreSQL', responsibility: 'Served all GitLab.com database load at the time of the incident.' },
        { name: 'Hot standby', responsibility: 'Failover target only. It was not used for reads in the described setup.' },
        { name: 'Nightly pg_dump', responsibility: 'Intended logical backup uploaded to Amazon S3 every 24 hours.' },
        { name: 'LVM snapshots', responsibility: 'Copied production disk state into staging, normally every 24 hours.' },
        { name: 'Azure disk snapshots', responsibility: 'Used for some hosts such as NFS servers. They were not enabled for the database servers.' },
      ],
      dataFlow: [
        'Application servers wrote to the single primary.',
        'The standby received replication data from the primary.',
        'Staging received a copy of an LVM snapshot for safer testing.',
      ],
      communication: [
        'Streaming replication between primary and standby.',
        'Manual operator sessions on database hosts during recovery.',
      ],
      storage: [
        'PostgreSQL data directory on the primary.',
        'S3 for intended pg_dump backups.',
        'LVM snapshots stored on the hosts that produced them.',
      ],
      externalDependencies: ['Amazon S3 for the intended dump backups.', 'Azure storage for disk snapshots and staging disks.'],
      failureBoundaries: [
        'Primary and standby were not independent recovery domains once both data directories were wiped.',
        'Backup failure notifications depended on email delivery that was already broken.',
      ],
    },
    diagrams: [
      {
        id: 'gitlab-2017-recovery',
        kind: 'architecture',
        title: 'GitLab.com 2017 recovery boundaries',
        caption: 'Historical topology described in the February 2017 postmortem.',
        explanation:
          'The primary served application writes. The standby was a failover copy, not a backup. After both directories were wiped, recovery depended on an LVM snapshot copied through slow staging disks. This diagram is a teaching reconstruction of the public description, not a current GitLab architecture.',
        items: [
          { label: 'App servers', detail: 'GitLab.com requests', tone: 'default' },
          { label: 'Primary DB', detail: 'db1, single writer', tone: 'danger' },
          { label: 'Standby DB', detail: 'failover only', tone: 'warn' },
          { label: 'LVM snapshot', detail: 'staging copy, about 6 hours old', tone: 'accent' },
          { label: 'Broken pg_dump', detail: 'empty S3 backups', tone: 'danger' },
        ],
      },
    ],
    decisions: [
      {
        id: 'gitlab-replication-vs-backup',
        title: 'Treat replication as failover, and keep an independent backup',
        context: 'GitLab.com used one primary and one hot standby. Replication was listed as a failover tool, not as disaster recovery.',
        problem: 'A recovery procedure wiped both the secondary and then the primary. Failover was no longer possible.',
        constraints: [
          'The standby data directory had already been removed to rebuild replication.',
          'WAL archiving was not enabled, so the replica could not catch up after missing WAL segments.',
        ],
        alternatives: [
          { name: 'Rely on the standby alone', summary: 'Fast failover if the primary host dies and the replica stays intact.' },
          { name: 'Nightly logical dumps', summary: 'Independent copy if the dump actually succeeds and can be restored.' },
          { name: 'Snapshots plus WAL archiving', summary: 'Restore a base copy and replay changes up to a chosen time.' },
        ],
        chosenApproach:
          'The public lesson is to keep failover replicas and independent, tested backups. The 2017 system had the replica and several backup mechanisms, but the backups were untested or incomplete.',
        reasoning:
          'Replication copies mistakes and deletions as well as healthy writes. A dump, snapshot, or archived WAL stream that lives outside the pair can survive a mistaken wipe, if restore has been practiced.',
        tradeoffs: [
          'A hot standby shortens host failover and still shares the same logical data fate.',
          'Independent backups add storage cost and restore time.',
          'WAL archiving reduces the data-loss window and adds operational work.',
        ],
        risks: [
          'Operators may believe a green replica means recovery is safe.',
          'A backup job can fail silently if nobody owns restore tests.',
        ],
        consequences: [
          'GitLab listed restore testing, WAL archiving, and clearer host prompts among the follow-up work.',
        ],
        reconsiderWhen: [
          'A second region or delayed replica is required for regional disaster recovery.',
          'The recovery time objective is shorter than a full dump restore.',
        ],
      },
    ],
    scalingChallenges: [
      'The postmortem states that a single database had to handle all GitLab.com load, which was already a known weakness.',
      'A load spike caused replication to fall behind until the primary removed WAL segments the standby still needed.',
      'Restore time was dominated by slow staging disks, not by CPU.',
    ],
    failureScenarios: [
      {
        title: 'Replication lag after a load spike',
        whatHappens: 'The standby could not keep up, and required WAL files were already gone from the primary.',
        architectureResponse: 'Operators tried to rebuild the standby with pg_basebackup.',
        remainingVulnerability: 'Without WAL archiving, a lagging replica can become unusable until a full rebuild finishes.',
      },
      {
        title: 'Backup restore during an incident',
        whatHappens: 'The S3 dump location was empty, and database disk snapshots were not enabled.',
        architectureResponse: 'Engineers restored from an LVM snapshot taken about six hours earlier.',
        remainingVulnerability: 'A snapshot used for staging is a weak disaster-recovery plan unless restore time and data loss are accepted and tested.',
      },
    ],
    incident: {
      label: 'documented',
      triggeringEvent:
        'While rebuilding replication, an engineer wiped the PostgreSQL data directory and realized a second or two later that the command had run on the primary. About 300 GB had already been removed.',
      rootCause:
        'GitLab used the five whys. The immediate cause of downtime was removal of the primary data directory instead of the secondary directory. The deeper recovery failure was that standard backups and failover copies were unavailable.',
      contributingFactors: [
        'A spam spike and an accidental user-removal job increased database load.',
        'Replication stopped because WAL segments were removed before the standby consumed them.',
        'pg_basebackup appeared hung while waiting for the primary, and runbooks did not make that wait obvious.',
        'Host prompts did not clearly distinguish primary and secondary.',
        'pg_dump version mismatch, rejected failure emails, untested restores, and missing database disk snapshots.',
      ],
      detection:
        'The engineer noticed the mistake almost immediately. The wider service impact followed from the missing primary data.',
      detectionFailure:
        'Backup failures were not detected earlier because cron failure emails were rejected by DMARC checks.',
      customerImpact:
        'The postmortem five-whys analysis says GitLab.com was down for about 18 hours. The opening states that database modifications between 17:20 and 00:00 UTC were lost. The later impact section says data created between 17:20 and 23:30 UTC was lost. This case records both published windows and treats 17:20 UTC as the restore target. GitLab estimated roughly 5,000 projects, 5,000 comments, and about 700 new user accounts were affected. Repositories and wikis were unavailable during the outage and were not part of that data loss.',
      recovery:
        'Engineers restored from the LVM snapshot created about six hours before the outage. Copying data from staging to production took about 18 hours because the staging disks were slow. Webhooks were restored from a separate snapshot copy.',
      recoveryFailure:
        'The standard dump restore could not run. Azure disk snapshots were not available for the database servers. The wiped standby could not be used for failover.',
      communication:
        'GitLab kept a public progress document, streamed the recovery, and posted status updates. The company later said future write-ups would redact engineer names.',
      prevention: [
        'Test database restores on a schedule and assign an owner.',
        'Alert on backup failure through a path that does not depend on a single email check.',
        'Make host and environment identity obvious before destructive commands run.',
        'Keep WAL archiving or an equivalent recovery stream if the data-loss window must stay small.',
      ],
      followUp: [
        'GitLab published a list of recovery improvements, including backup monitoring, restore tests, and replication runbooks.',
        'This case study does not claim which of those items are still in force in 2026.',
      ],
    },
    lessons: {
      important: [
        'A replica is not a backup.',
        'A backup that has never been restored is an untested assumption.',
        'Incident recovery time is often set by the slowest copy path, not by the restore command itself.',
      ],
      misconceptions: [
        'Nightly backups are useful only when the job, the stored artifact, and the restore procedure are all proven.',
        'Blameless review still names the mistaken command. It also names the missing safeguards around that command.',
      ],
      tradeoffs: [
        'Cheap staging disks saved cost and later dominated restore time.',
        'A single primary simplified the 2017 topology and concentrated risk.',
      ],
      recommendations: [
        'Practice restore drills against a spare environment.',
        'Keep recovery copies outside the blast radius of the same operator session.',
        'Monitor backup success as a first-class reliability signal.',
      ],
      relatedConcepts: ['RPO and RTO', 'WAL archiving', 'Blameless postmortems'],
      furtherQuestions: [
        'Which restore path would you test every week, and how would you prove it worked?',
        'Where should a delayed replica sit if the main risk is operator error rather than disk failure?',
      ],
    },
    challenges: [
      {
        id: 'ecs-gitlab-2017-database:restore-proof',
        title: 'Prove a database can be restored',
        kind: 'failure_analysis',
        prompt:
          'Design a recovery plan for a hosted application database. Assume one primary and one standby. The plan must survive a mistaken directory wipe and a failed nightly dump.',
        requirements: [
          'Name the independent recovery copies.',
          'State how restore success is proven.',
          'Separate failover from disaster recovery.',
        ],
        alternatives: [
          'Keep only the hot standby and take dumps when someone remembers.',
          'Keep dumps, snapshots, and WAL archives, and restore them on a schedule.',
          'Add a delayed replica that applies changes hours later.',
        ],
        evaluationCriteria: [
          'The plan survives loss of both live database directories.',
          'Backup failure is detected without waiting for a real incident.',
          'The write-up uses blameless language and still names system gaps.',
        ],
        referenceDiscussion:
          'A strong plan keeps the standby for host failover, stores dumps or base backups off the database hosts, archives WAL for a smaller data-loss window, and restores those copies on a calendar. Alerts must fire when a backup job fails. A delayed replica can reduce the damage of a mistaken deletion if the delay is longer than detection time. None of these tools replaces a tested restore.',
      },
    ],
    capacity: {
      title: 'Educational restore-time estimate',
      assumptions: [
        'This estimate uses only figures published in the GitLab postmortem.',
        'The copy volume was about 300 GB of database data in the public account of the wipe, and the restore copy was about the same size as the data directory.',
        'Staging disk throughput was reported around 60 Mbps.',
      ],
      steps: [
        { label: 'Published copy size', formula: 'about 300 GB', result: 'about 300 GB' },
        { label: 'Published disk rate', formula: 'about 60 Mbps', result: 'about 7.5 MB/s' },
        { label: 'Rough transfer time', formula: '300 GB / 7.5 MB/s', result: 'about 11 hours of raw transfer, before restore work' },
      ],
      uncertainty:
        'The postmortem reports that copying took around 18 hours. The rough arithmetic is an educational check, not a reconstruction of every restore step.',
    },
    cost: {
      title: 'Cost drivers visible in the public account',
      currency: 'USD',
      pricingDate: '2017 incident context; no current vendor quote is used',
      region: 'Staging and production hosts described by GitLab, without a published price sheet',
      pricingAssumptions: [
        'The postmortem says staging used cheaper Azure classic disks without Premium Storage.',
        'No current cloud price is applied here.',
      ],
      infrastructureAssumptions: [
        'Restore bandwidth was limited by those staging disks.',
      ],
      drivers: ['Staging disk class', 'Backup storage', 'Restore duration and staff time'],
      note: 'Pricing was not invented. The public postmortem describes cheaper staging disks and a long copy, without a full cost table.',
    },
    assessmentQuestions: [
      {
        id: 'gitlab-q1',
        question: 'Why could GitLab.com not fail over to the standby after the primary data directory was removed?',
        options: [
          'The standby had already been wiped while operators tried to rebuild replication.',
          'PostgreSQL standbys cannot be promoted.',
          'Git repositories were stored only on the standby.',
          'The standby was in another company.',
        ],
        correctIndex: 0,
        explanation:
          'The postmortem states that the secondary data directory was wiped as part of restoring replication, so failover was unavailable.',
      },
      {
        id: 'gitlab-q2',
        question: 'Which statement matches the public backup failure?',
        options: [
          'The dump files were present, but operators chose not to use them.',
          'pg_dump 9.2 failed against PostgreSQL 9.6, and failure emails were rejected.',
          'S3 deleted the backups during the restore.',
          'Replication lag rewrote the dump files.',
        ],
        correctIndex: 1,
        explanation:
          'GitLab reported a major-version mismatch in pg_dump and DMARC rejection of the failure emails.',
      },
    ],
    sources: [
      {
        id: 'gitlab-postmortem',
        title: 'Postmortem of database outage of January 31',
        publisher: 'GitLab',
        url: 'https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/',
        publicationDate: '2017-02-10',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'Accidental primary data-directory removal',
          'Broken pg_dump backups and rejected failure emails',
          'Restore from an LVM snapshot and published data-loss window',
        ],
        limitation:
          'This is the 2017 GitLab.com topology and incident. It is not a description of current GitLab architecture. The same postmortem states two data-loss windows: 17:20 to 00:00 UTC in the opening, and 17:20 to 23:30 UTC in the later impact section.',
      },
    ],
  },
  {
    id: 'ecs-cloudflare-2019-waf',
    title: 'Cloudflare WAF regex outage, July 2, 2019',
    shortDescription:
      'A public postmortem of a global HTTP outage caused by a WAF rule, fast configuration rollout, and missing CPU safeguards.',
    domain: 'Reliability engineering',
    difficulty: 'intermediate',
    learningObjectives: [
      'Treat configuration changes as production releases with blast-radius controls.',
      'Separate the regex defect from the rollout, testing, and recovery problems around it.',
      'Explain why a control plane that depends on the failing edge can slow an incident response.',
    ],
    prerequisites: ['LES-109', 'LES-112'],
    estimatedReadingMinutes: 20,
    technicalConcepts: ['Progressive delivery', 'Regular expression backtracking', 'Global configuration', 'Incident response'],
    architectureComponents: ['Edge HTTP proxy', 'WAF managed rules', 'Quicksilver configuration distribution', 'Global terminate control'],
    relatedLessonIds: ['LES-109', 'LES-111', 'LES-112', 'LES-095'],
    relatedPathIds: ['path-reliability', 'path-cloud'],
    glossaryTerms: ['Availability', 'Observability', 'Fault tolerance', 'Latency'],
    practiceLabIds: [],
    followUpCaseIds: ['ecs-google-cloud-2019-network', 'ecs-cascading-overload'],
    publicationStatus: 'published',
    evidenceClass: 'documented_incident',
    organization: 'Cloudflare',
    architectureType: 'Global edge configuration',
    studySequence: [
      'Read LES-109 on deployment safety.',
      'Study the Cloudflare timeline and the list of converging causes.',
      'Complete the staged-rollout challenge.',
      'Compare with the Google Cloud 2019 automation incident.',
    ],
    problemBackground: {
      system: 'Cloudflare HTTP, HTTPS, CDN, and WAF serving path, as described in the July 12, 2019 postmortem.',
      purpose: 'Proxy and protect customer websites at Cloudflare points of presence.',
      users: 'Cloudflare customers and the visitors of sites behind Cloudflare.',
      problem:
        'A WAF managed-rule update contained a regular expression that backtracked heavily and exhausted CPU on machines serving HTTP and HTTPS worldwide.',
      whyInteresting:
        'The rule change followed the ordinary review and CI path. The outage came from the combination of regex cost, missing CPU tests, global rollout, and recovery friction.',
    },
    requirements: {
      functional: [
        'Serve customer HTTP and HTTPS traffic through the Cloudflare edge.',
        'Apply WAF managed rules, including simulate-mode rules that still execute.',
        'Distribute configuration changes quickly when a threat requires it.',
      ],
      nonFunctional: [
        'Keep edge CPU available for proxying.',
        'Limit the blast radius of a bad rule.',
      ],
      performance: [
        'The postmortem shows HTTP-serving CPU rising to nearly 100 percent in a point of presence during the incident.',
      ],
      availability: [
        'Customers saw HTTP 502 errors. Cloudflare described a 27-minute global outage of core proxying, CDN, and WAF functionality.',
      ],
      security: [
        'WAF rules exist to respond quickly to new attacks.',
        'Internal Access and dashboard paths depended on the same edge that was failing.',
      ],
      data: [
        'The incident was a serving failure. The postmortem does not describe customer data loss.',
      ],
      operational: [
        'WAF rules were deployed through Quicksilver, which Cloudflare described as able to push changes globally in seconds.',
        'Software releases used dogfood, guinea-pig, and canary points of presence. The WAF SOP allowed global rule deployment.',
      ],
    },
    claims: [
      {
        statement:
          'On July 2, 2019, Cloudflare deployed a WAF managed-rule change that exhausted CPU on cores handling HTTP and HTTPS traffic worldwide.',
        kind: 'verified_public_fact',
        sourceIds: ['cloudflare-postmortem'],
      },
      {
        statement:
          'The rule was deployed at 13:42 UTC. A global WAF terminate was executed at 14:07, and traffic returned toward expected levels by 14:09. The WAF was re-enabled globally at 14:52.',
        kind: 'verified_public_fact',
        sourceIds: ['cloudflare-postmortem'],
      },
      {
        statement:
          'The durable design lesson is that a fast global configuration path needs the same staged protection as a binary release, plus runtime limits for expensive matching.',
        kind: 'engineering_interpretation',
        sourceIds: ['cloudflare-postmortem'],
      },
      {
        statement:
          'This case does not describe Cloudflare architecture after 2019. Later engine and rollout changes are outside the cited postmortem.',
        kind: 'educational_assumption',
        sourceIds: ['cloudflare-postmortem'],
      },
    ],
    architecture: {
      components: [
        { name: 'Edge HTTP servers', responsibility: 'Terminate and proxy customer HTTP and HTTPS traffic.' },
        { name: 'WAF managed rules', responsibility: 'Inspect requests with rules that may run even in simulate mode.' },
        { name: 'Quicksilver', responsibility: 'Distribute configuration, including WAF rules, across the Cloudflare network.' },
        { name: 'CI and change tickets', responsibility: 'Build, test, approve, and record rule deployments.' },
        { name: 'Global terminate', responsibility: 'Disable one component worldwide when operators can reach the control path.' },
      ],
      dataFlow: [
        'A visitor request reaches a Cloudflare point of presence.',
        'The WAF evaluates managed rules as part of HTTP serving.',
        'A costly rule can consume the CPU that proxying also needs.',
      ],
      communication: [
        'Rule updates propagate through Quicksilver.',
        'Operators use internal control systems that, during this incident, depended on Cloudflare Access and the edge.',
      ],
      storage: ['Rule definitions built by CI and distributed as configuration.'],
      externalDependencies: ['Customer origin sites behind the proxy.', 'Internal tools such as Jira and the build system.'],
      failureBoundaries: [
        'A global rule push shares one blast radius across points of presence.',
        'Incident tooling that sits behind the failing edge is not an independent recovery path.',
      ],
    },
    diagrams: [
      {
        id: 'cloudflare-2019-waf-flow',
        kind: 'flowchart',
        title: 'July 2, 2019 WAF rule path',
        caption: 'Teaching reconstruction of the public deployment path.',
        explanation:
          'A reviewed rule passed CI and was pushed through Quicksilver. Simulate mode still executed the expression. Edge CPU rose, proxy processes became unreachable, and visitors saw 502 responses until the WAF was terminated globally.',
        items: [
          { label: 'Rule merge and CI', detail: '13:31 to 13:37 UTC', tone: 'default' },
          { label: 'Global WAF deploy', detail: '13:42 UTC via Quicksilver', tone: 'warn' },
          { label: 'Edge CPU exhaustion', detail: 'HTTP and HTTPS cores', tone: 'danger' },
          { label: 'Visitor 502 errors', detail: 'proxy processes unreachable', tone: 'danger' },
          { label: 'Global WAF terminate', detail: '14:07 UTC', tone: 'ok' },
        ],
      },
    ],
    decisions: [
      {
        id: 'cloudflare-global-vs-staged',
        title: 'Choose global speed or staged rule rollout',
        context: 'WAF rules must sometimes move quickly to block a newly published attack. Software releases already used staged points of presence.',
        problem: 'A non-emergency XSS rule used the global path and reached the whole network in seconds.',
        constraints: [
          'Threat response benefits from fast deployment.',
          'A bad rule can exhaust the same CPU used for proxying.',
        ],
        alternatives: [
          { name: 'Always global', summary: 'Fastest protection and the largest blast radius.' },
          { name: 'Always staged', summary: 'Safer for ordinary rules and slower for emergency blocks.' },
          { name: 'Staged by default, global for active attacks', summary: 'Keeps emergency speed without using it for every rule.' },
        ],
        chosenApproach:
          'After the incident, Cloudflare said it would stage ordinary rule rollouts and keep emergency global deployment for active attacks.',
        reasoning:
          'The need for speed is real. The July 2 change was not described as an emergency block of an active attack. Ordinary changes can absorb a slower rollout.',
        tradeoffs: [
          'Staged rollout delays full protection.',
          'Global rollout shortens exposure to a new attack and also shortens the time to a global outage.',
        ],
        risks: [
          'Teams may classify ordinary work as emergency work to keep the fast path.',
        ],
        consequences: [
          'Configuration changes need rollback that is faster than a full double build.',
        ],
        reconsiderWhen: [
          'A rule engine can bound matching cost, which reduces but does not remove the value of staging.',
        ],
      },
    ],
    scalingChallenges: [
      'A rule that is cheap on a quiet test request can become expensive on live traffic.',
      'Global configuration makes one mistake planetary.',
      'CPU exhaustion on the proxy path takes down many products at once.',
    ],
    failureScenarios: [
      {
        title: 'Simulate mode still executes',
        whatHappens: 'A rule intended only to measure false positives still runs against customer traffic.',
        architectureResponse: 'After the incident, Cloudflare reintroduced CPU protection and planned regex engines with runtime guarantees.',
        remainingVulnerability: 'Any inspection that runs on the serving path can still consume serving capacity.',
      },
      {
        title: 'Control plane depends on the failing edge',
        whatHappens: 'Operators could not authenticate to the internal control panel while Access was down.',
        architectureResponse: 'A rarely used bypass was eventually used. The WAF was then terminated globally.',
        remainingVulnerability: 'Break-glass paths fail when they are not drilled.',
      },
    ],
    incident: {
      label: 'documented',
      triggeringEvent: 'At 13:42 UTC on July 2, 2019, an automatic process deployed a WAF managed-rule change for XSS detection.',
      rootCause:
        'Cloudflare refused a single-cause story. The poorly written regular expression was necessary, and several other conditions made a global outage possible.',
      contributingFactors: [
        'A CPU protection for regular expressions had been removed during an earlier WAF refactor.',
        'The regex engine had no complexity guarantee.',
        'CI did not test for runaway CPU use.',
        'The SOP allowed a global rollout for this rule change.',
        'Rollback required a long rebuild.',
        'The first global traffic-drop alert was late, and status communication lagged.',
      ],
      detection:
        'Three minutes after deployment, a synthetic WAF test paged. End-to-end failures, a global traffic drop, 502 errors, and point-of-presence CPU alerts followed.',
      detectionFailure:
        'The postmortem lists a late global traffic-drop alert and slow status-page updates among the contributing problems.',
      customerImpact:
        'Visitors to Cloudflare domains saw HTTP 502 errors. Core proxying, CDN, and WAF functionality were down for 27 minutes. Customer dashboard and API access that passed through the edge also failed.',
      recovery:
        'At 14:00 the WAF was identified. At 14:07 operators executed a global WAF terminate. By 14:09 traffic and CPU were back toward expected levels. The WAF was re-enabled globally at 14:52 after tests in one city.',
      recoveryFailure:
        'Access, Jira, and build systems were hard to reach. Some credentials had timed out. The bypass procedure was not well practiced. Rollback of the rule build was slow.',
      communication:
        'Cloudflare later published a detailed public postmortem. During the incident, status-page updates were slower than the company wanted.',
      prevention: [
        'Restore CPU protection and inspect rules for backtracking.',
        'Add performance profiling to the WAF test suite.',
        'Move toward a regex engine with runtime guarantees.',
        'Stage ordinary rule deployments.',
        'Keep dashboard and API access available when the edge fails.',
      ],
      followUp: [
        'The postmortem lists completed and dated follow-up work from July 2019.',
        'This case study does not assert the 2026 state of Cloudflare WAF internals.',
      ],
    },
    lessons: {
      important: [
        'A configuration push can have the blast radius of a software release.',
        'Passing functional tests does not prove a change is safe for CPU or latency.',
        'Incident response needs a path that still works when the product is down.',
      ],
      misconceptions: [
        'Simulate mode is not free. The rule still executes.',
        'A reviewed pull request can still ship a global outage.',
      ],
      tradeoffs: [
        'Fast global rule updates help defenders and also spread mistakes quickly.',
      ],
      recommendations: [
        'Bound expensive matching on the request path.',
        'Canary configuration, not only binaries.',
        'Drill break-glass access.',
      ],
      relatedConcepts: ['Canary deployment', 'Backtracking', 'Fail-open versus fail-closed inspection'],
      furtherQuestions: [
        'Which configuration systems in your stack can still go global in one step?',
        'How would you test CPU cost for a rule that only becomes expensive on some inputs?',
      ],
    },
    challenges: [
      {
        id: 'ecs-cloudflare-2019-waf:staged-config',
        title: 'Design a safe configuration rollout',
        kind: 'architecture_decision',
        prompt:
          'A global edge service must ship inspection rules. Some rules respond to active attacks. Ordinary rules improve detection over time. Design the rollout and rollback path.',
        requirements: [
          'Separate emergency and ordinary changes.',
          'Detect CPU or latency regressions before a global push.',
          'Keep a terminate path that operators can reach during an edge outage.',
        ],
        alternatives: [
          'Push every rule globally after unit tests pass.',
          'Stage every rule through dogfood, a small traffic slice, and then global rollout.',
          'Stage ordinary rules and keep a separately authorized emergency path.',
        ],
        evaluationCriteria: [
          'The design names blast radius and rollback time.',
          'The design includes a runtime cost check, not only match correctness.',
          'The design keeps incident controls reachable if the product edge fails.',
        ],
        referenceDiscussion:
          'Ordinary rules should move through a small blast radius with CPU and latency gates. Emergency rules can use a faster path with explicit authorization and a ready global disable. Functional tests stay necessary and still miss runaway cost. Control access should not depend only on the system being repaired.',
      },
    ],
    assessmentQuestions: [
      {
        id: 'cf-q1',
        question: 'What did visitors typically see during the July 2, 2019 outage?',
        options: [
          'HTTP 502 errors from front-line servers that could not reach HTTP serving processes',
          'Successful pages with missing images only',
          'DNS failures for every domain on the internet',
          'A planned maintenance page',
        ],
        correctIndex: 0,
        explanation: 'Cloudflare reported 502 errors generated by front-line servers that still had some CPU and could not reach HTTP serving processes.',
      },
      {
        id: 'cf-q2',
        question: 'Why is simulate mode relevant to this incident?',
        options: [
          'Simulate mode skipped rule execution, so the regex never ran.',
          'Simulate mode still executed the rule against real traffic, so a costly regex could consume CPU.',
          'Simulate mode disabled the proxy.',
          'Simulate mode applied only to DNS.',
        ],
        correctIndex: 1,
        explanation: 'Cloudflare stated that simulate-mode rules still execute even though they do not block.',
      },
    ],
    sources: [
      {
        id: 'cloudflare-postmortem',
        title: 'Details of the Cloudflare outage on July 2, 2019',
        publisher: 'Cloudflare',
        url: 'https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/',
        publicationDate: '2019-07-12',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'WAF rule deployment and global CPU exhaustion',
          'Timeline from 13:42 to 14:52 UTC',
          'Quicksilver distribution and staged software rollout contrast',
        ],
        limitation: 'This postmortem describes the 2019 incident and the planned 2019 follow-up. It is not a current architecture document.',
      },
    ],
  },
  {
    id: 'ecs-google-cloud-2019-network',
    title: 'Google Cloud network congestion from maintenance automation, 2019',
    shortDescription:
      'A public incident report on multi-region packet loss caused by maintenance automation that descheduled network control jobs across locations.',
    domain: 'Cloud infrastructure',
    difficulty: 'advanced',
    learningObjectives: [
      'Explain how automation can couple failure domains that were designed to be independent.',
      'Separate the maintenance trigger from the misconfigurations and software bug that widened the blast radius.',
      'Describe fail-static behavior and why recovery tooling must survive the outage it is meant to debug.',
    ],
    prerequisites: ['LES-102', 'LES-112'],
    estimatedReadingMinutes: 22,
    technicalConcepts: ['Failure domains', 'Network control plane', 'Blast radius', 'Fail static', 'Incident response'],
    architectureComponents: ['Regional network control plane', 'Cluster management software', 'Maintenance automation', 'Fail-static data plane'],
    relatedLessonIds: ['LES-102', 'LES-104', 'LES-111', 'LES-112'],
    relatedPathIds: ['path-cloud', 'path-reliability'],
    glossaryTerms: ['Availability', 'Fault tolerance', 'Observability', 'Throughput'],
    practiceLabIds: [],
    followUpCaseIds: ['ecs-cloudflare-2019-waf', 'ecs-cascading-overload'],
    publicationStatus: 'published',
    evidenceClass: 'documented_incident',
    organization: 'Google Cloud',
    architectureType: 'Multi-region network control plane',
    studySequence: [
      'Read LES-102 on regions and availability zones.',
      'Study incident 19009 with the public report.',
      'Complete the blast-radius challenge.',
      'Compare automation risk with the Cloudflare configuration outage.',
    ],
    problemBackground: {
      system: 'Google Cloud networking and dependent services in several US and nearby regions, as described in incident 19009.',
      purpose: 'Provide regional compute, storage, and connectivity on Google network infrastructure.',
      users: 'Google Cloud customers, and also some G Suite and YouTube users named in the status report.',
      problem:
        'A maintenance event, two misconfigurations, and an automation bug descheduled network control-plane jobs in multiple physical locations. After a short fail-static period, BGP routes were withdrawn and network capacity collapsed in affected regions.',
      whyInteresting:
        'Multi-region redundancy failed because a global maintenance tool crossed physical locations. The data plane kept working briefly, then failed as routes were withdrawn.',
    },
    requirements: {
      functional: [
        'Keep regional Google Cloud services reachable for customer workloads.',
        'Allow datacenter maintenance without taking unrelated regions offline.',
      ],
      nonFunctional: [
        'Independent failure domains across physical locations.',
        'A network that can run for a period without the control plane.',
      ],
      performance: [
        'The report describes elevated packet loss, higher latency, and intermittent errors. Impact varied by region.',
      ],
      availability: [
        'The incident began at 2019-06-02 11:45 US/Pacific and ended at 15:40 US/Pacific on the status page summary.',
        'The later issue summary describes packet loss lasting between 3 hours 19 minutes and 4 hours 25 minutes, depending on region.',
      ],
      security: [
        'The public report focuses on availability and congestion. It does not describe a confidentiality incident.',
      ],
      data: [
        'The public report describes reachability and error impact. It does not publish a customer data-loss total.',
      ],
      operational: [
        'Debugging tools competed for the congested network.',
        'After control-plane jobs were descheduled, configuration data had to be rebuilt.',
      ],
    },
    claims: [
      {
        statement:
          'On June 2, 2019, Google Cloud projects in multiple US regions experienced elevated packet loss from network congestion.',
        kind: 'verified_public_fact',
        sourceIds: ['gcp-19009'],
      },
      {
        statement:
          'Google attributed the start of the outage to two misconfigurations and a software bug that allowed maintenance automation to deschedule network control-plane jobs in multiple physical locations.',
        kind: 'verified_public_fact',
        sourceIds: ['gcp-19009'],
      },
      {
        statement:
          'The teaching point is that redundancy fails when a shared automation plane can act on several supposedly independent domains at once.',
        kind: 'engineering_interpretation',
        sourceIds: ['gcp-19009'],
      },
      {
        statement:
          'This case uses only the public 2019 report. It does not describe later Google network architecture.',
        kind: 'educational_assumption',
        sourceIds: ['gcp-19009'],
      },
    ],
    architecture: {
      components: [
        { name: 'Physical locations', responsibility: 'Host machines in separate datacenter sites.' },
        { name: 'Logical clusters', responsibility: 'Run with dedicated cluster managers so one manager failure stays local.' },
        { name: 'Network control plane', responsibility: 'Manage routing and network configuration for a location.' },
        { name: 'Maintenance automation', responsibility: 'Deschedule or move jobs during datacenter maintenance.' },
        { name: 'Fail-static data plane', responsibility: 'Continue forwarding for a period after control-plane loss.' },
      ],
      dataFlow: [
        'Customer traffic uses the regional data plane.',
        'The control plane installs and maintains routing state.',
        'If the control plane disappears, forwarding can continue until routes are withdrawn.',
      ],
      communication: [
        'BGP routing between physical locations.',
        'Cluster management sessions that decide whether a job is moved or stopped during maintenance.',
      ],
      storage: ['Control-plane configuration that, in this incident, was lost when all jobs in several locations were descheduled.'],
      externalDependencies: ['Customer interconnects, VPN, and regional cloud services that depend on the same network.'],
      failureBoundaries: [
        'Logical clusters were meant to isolate manager failure.',
        'The maintenance bug crossed physical locations and collapsed that isolation.',
      ],
    },
    diagrams: [
      {
        id: 'gcp-2019-blast-radius',
        kind: 'architecture',
        title: 'Intended isolation and the 2019 blast radius',
        caption: 'Teaching reconstruction of the public incident report.',
        explanation:
          'Locations were designed with multiple cluster managers. Maintenance automation was supposed to act inside one event. In this incident the automation descheduled network control jobs across locations. After fail-static forwarding ended, routes were withdrawn and capacity dropped.',
        items: [
          { label: 'Maintenance event', detail: 'started in one location', tone: 'warn' },
          { label: 'Automation bug', detail: 'descheduled jobs across locations', tone: 'danger' },
          { label: 'Control plane stopped', detail: 'several physical sites', tone: 'danger' },
          { label: 'Fail-static window', detail: 'minutes of continued forwarding', tone: 'accent' },
          { label: 'BGP withdrawal', detail: 'capacity collapse', tone: 'danger' },
        ],
      },
    ],
    decisions: [
      {
        id: 'gcp-fail-static',
        title: 'Keep the data plane running when the control plane disappears',
        context: 'Network control software can fail. Customer traffic still needs a path.',
        problem: 'If forwarding stops the moment the control plane stops, every control-plane incident becomes an immediate data-plane outage.',
        constraints: [
          'Stale routes can become wrong if they live too long.',
          'Recovery still needs time to restore the control plane.',
        ],
        alternatives: [
          { name: 'Fail closed immediately', summary: 'Stop forwarding when control state is uncertain.' },
          { name: 'Fail static for a bounded window', summary: 'Keep the last known good forwarding state while operators recover.' },
          { name: 'Fail open with no timeout', summary: 'Keep old routes indefinitely and risk black holes or leaks.' },
        ],
        chosenApproach:
          'Google reported that the network was designed to fail static and ran normally for several minutes after the control plane was descheduled.',
        reasoning:
          'A bounded fail-static window buys recovery time. The incident still became severe because the control plane stayed down past that window and routes were withdrawn.',
        tradeoffs: [
          'A longer fail-static window hides control-plane loss and can preserve stale routes.',
          'A shorter window reduces stale-route risk and leaves less time to recover.',
        ],
        risks: ['Operators may treat fail-static as a complete substitute for control-plane redundancy.'],
        consequences: [
          'Google later said it would extend fail-static duration and persist control-plane configuration to speed recovery.',
        ],
        reconsiderWhen: [
          'The data plane can safely recompute routes without the failed control plane.',
        ],
      },
    ],
    scalingChallenges: [
      'A global maintenance tool has a blast radius as large as the set of jobs it can mark eligible.',
      'Congestion can disable the tools needed to diagnose congestion.',
      'Multi-region customer designs still fail together if they share the impaired backbone.',
    ],
    failureScenarios: [
      {
        title: 'Control-plane configuration loss',
        whatHappens: 'All control-plane jobs in several locations were descheduled, and configuration had to be rebuilt.',
        architectureResponse: 'Engineers restored the control plane and rolled out new configuration starting at 14:03 US/Pacific.',
        remainingVulnerability: 'Recovery stays slow if configuration is not persisted independently of the running jobs.',
      },
      {
        title: 'Dependent services fail together',
        whatHappens: 'Compute, interconnect, VPN, storage, and other regional services lost reachability or saw packet loss.',
        architectureResponse: 'Some services redirected traffic away from affected regions.',
        remainingVulnerability: 'Redirects cannot help a workload whose only healthy copy sits in an unreachable region.',
      },
    ],
    incident: {
      label: 'documented',
      triggeringEvent:
        'At 11:45 US/Pacific on June 2, 2019, a maintenance event started in a single physical location. Automation then descheduled in-scope jobs, including network control jobs in other physical locations.',
      rootCause:
        'Google reported that multiple failures combined. Network control jobs were configured to stop for that maintenance type, cluster managers running those jobs were eligible for the event, and the maintenance software had a bug that descheduled independent clusters in different physical locations.',
      contributingFactors: [
        'The data plane withdrew BGP routes after the fail-static period.',
        'Debugging tools competed for the congested network.',
        'Lost control-plane configuration had to be rebuilt during the incident.',
      ],
      detection: 'Google engineers were alerted two minutes after the failure began.',
      detectionFailure:
        'The report says the scope of the outage and damage to tooling made it initially difficult to identify impact and communicate accurately.',
      customerImpact:
        'Customers saw latency, intermittent errors, and connectivity loss in several regions, including us-central1, us-east1, us-east4, us-west2, northamerica-northeast1, and southamerica-east1. Impact differed by service and region.',
      recovery:
        'The cause was identified at 13:01 US/Pacific, and the responsible automation was halted. Configuration rollout began at 14:03. Network capacity recovery started at 15:19. Full service resumed at 16:10 US/Pacific according to the root-cause section.',
      recoveryFailure:
        'Backup debugging procedures, including travel to secure facilities and traffic-priority changes, added time. Rebuilding lost configuration was slow.',
      communication:
        'Google posted status updates during the incident and later published a detailed issue summary on the status dashboard.',
      prevention: [
        'Keep maintenance automation from descheduling jobs in multiple physical locations at once.',
        'Make cluster management software reject unsafe deschedule requests.',
        'Persist network control-plane configuration.',
        'Extend fail-static operation long enough for recovery.',
        'Test emergency tooling against network failure.',
      ],
      followUp: [
        'The June 6, 2019 report describes immediate prevention work and says the postmortem process was still underway.',
        'This case study does not claim the later completed state of those actions.',
      ],
    },
    lessons: {
      important: [
        'Failure domains are only independent if shared automation respects them.',
        'Fail-static behavior is a timer, not a full recovery plan.',
        'Observability and communication paths need their own survival design.',
      ],
      misconceptions: [
        'Deploying in two regions does not help if both regions lose the same backbone.',
        'A maintenance task can be as dangerous as a code deploy.',
      ],
      tradeoffs: [
        'Powerful datacenter automation reduces routine toil and can synchronize failure.',
      ],
      recommendations: [
        'Cap automation blast radius by physical location.',
        'Persist control state outside the jobs that serve it.',
        'Keep a debug path that does not depend on the impaired network.',
      ],
      relatedConcepts: ['Correlated failure', 'Control plane versus data plane', 'Regional evacuation'],
      furtherQuestions: [
        'Which global tools in your environment can touch every region in one action?',
        'How long can your data plane run on last-known-good state?',
      ],
    },
    challenges: [
      {
        id: 'ecs-google-cloud-2019-network:blast-radius',
        title: 'Cap the blast radius of maintenance automation',
        kind: 'architecture_decision',
        prompt:
          'Design maintenance automation for a multi-region service. The automation may move or stop jobs. It must not be able to remove network control capacity from several regions in one event.',
        requirements: [
          'Define the failure domain the automation must respect.',
          'Describe a fail-static or equivalent data-plane behavior.',
          'Keep incident tooling usable during network congestion.',
        ],
        alternatives: [
          'Allow global maintenance jobs and rely on fast rollback.',
          'Limit each maintenance action to one physical location and reject wider requests.',
          'Disable automation and perform every maintenance step by hand.',
        ],
        evaluationCriteria: [
          'The design names a hard blast-radius cap.',
          'The design separates control-plane recovery from data-plane forwarding.',
          'The design includes a communication path that can survive the outage.',
        ],
        referenceDiscussion:
          'A sound design treats physical location as a hard boundary, rejects automation requests that cross that boundary, and keeps the data plane forwarding on last-known-good state for a bounded window. Control configuration should survive job descheduling. Debug and status tools need a path that remains usable when the production network is congested.',
      },
    ],
    assessmentQuestions: [
      {
        id: 'gcp-q1',
        question: 'What happened after the network control plane was descheduled?',
        options: [
          'The network ran normally for several minutes, then BGP routes were withdrawn.',
          'All traffic failed in the same second with no remaining forwarding.',
          'Only DNS was affected.',
          'The control plane restarted automatically within one second.',
        ],
        correctIndex: 0,
        explanation: 'Google reported a short fail-static period, then BGP withdrawal and reduced capacity.',
      },
      {
        id: 'gcp-q2',
        question: 'Which combination started the outage according to the public report?',
        options: [
          'A single disk failure in one virtual machine',
          'Two misconfigurations plus a maintenance-automation bug that crossed physical locations',
          'A customer traffic spike in Europe',
          'An expired TLS certificate',
        ],
        correctIndex: 1,
        explanation: 'The report names two normally benign misconfigurations and a specific software bug.',
      },
    ],
    sources: [
      {
        id: 'gcp-19009',
        title: 'Google Cloud Networking Incident #19009',
        publisher: 'Google Cloud Status Dashboard',
        url: 'https://status.cloud.google.com/incident/cloud-networking/19009',
        publicationDate: '2019-06-06',
        accessedOn: ACCESSED,
        sourceClass: 'primary',
        claims: [
          'June 2, 2019 multi-region packet loss',
          'Maintenance automation root-cause description',
          'Fail-static behavior and recovery timeline',
        ],
        limitation: 'The public report is a 2019 incident summary. It is not a complete Google network design document.',
      },
    ],
  },
];
