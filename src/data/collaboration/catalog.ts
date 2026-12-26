export interface CollaborationGroupGuide {
  id: string;
  title: string;
  description: string;
  objectives: string[];
  lessonIds: string[];
  projectIds: string[];
}

export interface CollaborationActivity {
  id: string;
  title: string;
  kind: 'architecture' | 'code_review' | 'team_design' | 'debugging' | 'retrospective' | 'explanation';
  instructions: string[];
  outcomes: string[];
  minChars: number;
}

export interface CollaborationWorkflow {
  id: string;
  title: string;
  summary: string;
  practices: string[];
  failures: string[];
}

export interface CollaborationKnowledgeNote {
  id: string;
  title: string;
  topic: string;
  tags: string[];
  body: string;
  reviewStatus: 'official';
}

export interface CollaborationReviewFixture {
  id: string;
  title: string;
  kind: 'code_review';
  submission: string;
  criteria: string[];
}

export const COLLABORATION_GROUPS: CollaborationGroupGuide[] = [
  {
    id: 'grp-guide-database',
    title: 'Database Engineering',
    description: 'Study relational modeling, transactions, indexes, and operational database choices with published lessons and studio work.',
    objectives: [
      'Explain isolation and index trade-offs with evidence.',
      'Review a schema change for compatibility and rollback.',
    ],
    lessonIds: ['LES-055', 'LES-059', 'LES-061'],
    projectIds: ['stu-task-store'],
  },
  {
    id: 'grp-guide-distributed',
    title: 'Distributed Systems',
    description: 'Study partial failure, replication, consensus, and recovery using published distributed-systems lessons.',
    objectives: [
      'Compare consistency choices against a stated failure model.',
      'Document retries, timeouts, and idempotency for a service boundary.',
    ],
    lessonIds: ['LES-087', 'LES-089', 'LES-092'],
    projectIds: ['stu-replicated-kv'],
  },
  {
    id: 'grp-guide-backend',
    title: 'Backend Engineering',
    description: 'Study request handling, authentication, caching, and reliable service behavior.',
    objectives: [
      'Trace a request through authentication and authorization.',
      'Identify a cache or session failure and a safe recovery.',
    ],
    lessonIds: ['LES-079', 'LES-081', 'LES-082'],
    projectIds: ['stu-auth-service'],
  },
  {
    id: 'grp-guide-system-design',
    title: 'System Design',
    description: 'Practice scoping, capacity, and architecture trade-offs with published design lessons.',
    objectives: [
      'Write requirements before drawing components.',
      'Defend one design against a named alternative.',
    ],
    lessonIds: ['LES-096', 'LES-097', 'LES-098'],
    projectIds: ['stu-url-shortener'],
  },
  {
    id: 'grp-guide-cloud',
    title: 'Cloud Infrastructure',
    description: 'Study cloud architecture, containers, and deployment safety.',
    objectives: [
      'Explain a rollout and rollback for a service change.',
      'Identify a secret or identity risk in a deployment plan.',
    ],
    lessonIds: ['LES-102', 'LES-105', 'LES-109'],
    projectIds: ['stu-safe-release'],
  },
  {
    id: 'grp-guide-testing',
    title: 'Software Testing',
    description: 'Study risk-based testing, CI gates, and evidence that a change is ready.',
    objectives: [
      'Choose tests that can fail the change.',
      'Separate unit, contract, and operational checks.',
    ],
    lessonIds: ['LES-053', 'LES-054'],
    projectIds: ['stu-ci-quality-gate'],
  },
  {
    id: 'grp-guide-api',
    title: 'API Engineering',
    description: 'Study REST contracts, pagination, compatibility, and webhook safety.',
    objectives: [
      'Review an API change for compatibility.',
      'Write an error contract another client can implement.',
    ],
    lessonIds: ['LES-084', 'LES-085', 'LES-086'],
    projectIds: ['stu-legacy-api-refactor'],
  },
  {
    id: 'grp-guide-oss',
    title: 'Open Source Development',
    description: 'Study repository investigation, review, and documentation habits used in shared codebases.',
    objectives: [
      'Write an issue another engineer can reproduce.',
      'Leave a review that names the risk and a next step.',
    ],
    lessonIds: ['LES-051', 'LES-052', 'LES-159'],
    projectIds: ['stu-dependency-audit'],
  },
];

export const COLLABORATION_ACTIVITIES: CollaborationActivity[] = [
  {
    id: 'col-act-architecture',
    title: 'Architecture discussion',
    kind: 'architecture',
    instructions: [
      'Compare a modular monolith and a small set of services for a booking API with one team and a modest write rate.',
      'Name the constraint that decides the choice.',
      'State one cost of the rejected option.',
    ],
    outcomes: [
      'You can compare two designs with a named constraint.',
      'You can explain a trade-off without ranking people.',
    ],
    minChars: 80,
  },
  {
    id: 'col-act-code-review',
    title: 'Code review challenge',
    kind: 'code_review',
    instructions: [
      'Review the published cache invalidation fixture in the peer-review practice.',
      'Write one blocking issue and one non-blocking suggestion.',
      'Keep the comment about the change, not the author.',
    ],
    outcomes: [
      'You can separate blocking defects from optional improvements.',
      'You can give feedback another engineer can act on.',
    ],
    minChars: 80,
  },
  {
    id: 'col-act-team-design',
    title: 'Team system design',
    kind: 'team_design',
    instructions: [
      'Design a distributed job processor for three future teammates.',
      'Assign ownership for API, workers, and storage.',
      'Name the integration contract that keeps those parts compatible.',
    ],
    outcomes: [
      'You can divide work without hiding the integration points.',
      'You can reuse a Project Studio specification instead of inventing a second project.',
    ],
    minChars: 80,
  },
  {
    id: 'col-act-debugging',
    title: 'Debugging collaboration',
    kind: 'debugging',
    instructions: [
      'A checkout service returns 200 while inventory stays reserved after payment failure.',
      'Write the first three investigation steps and the evidence each step should produce.',
      'Name who would own the API, the worker, and the incident note.',
    ],
    outcomes: [
      'You can investigate a failure with shared evidence.',
      'You can assign investigation ownership without blaming a person.',
    ],
    minChars: 80,
  },
  {
    id: 'col-act-retrospective',
    title: 'Project retrospective',
    kind: 'retrospective',
    instructions: [
      'Choose a studio project you have opened.',
      'Write what worked, what failed, and one change for the next iteration.',
      'Base the note on the work, not on activity counts.',
    ],
    outcomes: [
      'You can review a project with evidence.',
      'You can name an improvement without inventing team metrics.',
    ],
    minChars: 80,
  },
  {
    id: 'col-act-explanation',
    title: 'Technical explanation',
    kind: 'explanation',
    instructions: [
      'Explain idempotency to a teammate who can write code but has not designed retries.',
      'Use one concrete request example.',
      'Name one failure that appears if the explanation is ignored.',
    ],
    outcomes: [
      'You can explain a difficult idea in plain language.',
      'You can connect the idea to a failure another engineer can recognize.',
    ],
    minChars: 80,
  },
];

export const COLLABORATION_WORKFLOWS: CollaborationWorkflow[] = [
  {
    id: 'col-wf-planning',
    title: 'Project planning and task breakdown',
    summary: 'A team starts from the studio specification, then splits work along contracts rather than along people.',
    practices: [
      'Write the objective, constraints, and acceptance checks before assigning tasks.',
      'Give each task an owner, an input, and a done condition.',
      'Keep shared interfaces in one document the whole team can read.',
    ],
    failures: [
      'Unclear responsibilities leave the same endpoint half-built by two people.',
      'Tasks named only "backend" hide the missing contract.',
    ],
  },
  {
    id: 'col-wf-ownership',
    title: 'Technical ownership and branch responsibilities',
    summary: 'Ownership means a person is accountable for a boundary. It does not mean exclusive knowledge.',
    practices: [
      'Name an owner for each module and a reviewer who is not the owner.',
      'Keep branches short and tied to one task.',
      'Record the decision when two modules must change together.',
    ],
    failures: [
      'Conflicting changes appear when two branches edit the same contract without a shared note.',
      'Unreviewed code lands because ownership was treated as permission to skip review.',
    ],
  },
  {
    id: 'col-wf-review',
    title: 'Pull request coordination and review assignment',
    summary: 'Review is a scheduled engineering activity. This platform does not connect to GitHub or another forge.',
    practices: [
      'Request review with the risk, the test evidence, and the rollback note.',
      'Assign a reviewer who did not write the change.',
      'Resolve blocking comments before merge.',
    ],
    failures: [
      'Poor communication turns review into a surprise at the end of the week.',
      'A review that only says "looks good" leaves the next engineer without evidence.',
    ],
  },
  {
    id: 'col-wf-docs',
    title: 'Documentation ownership, milestones, and handover',
    summary: 'A milestone is complete when the behavior, tests, and operating notes are all present.',
    practices: [
      'Give documentation an owner for each milestone.',
      'Review the milestone against the studio rubric, not against message counts.',
      'Write a handover that names open risks and the next decision.',
    ],
    failures: [
      'Missing documentation forces the next engineer to reconstruct intent.',
      'Inconsistent technical decisions appear when milestone reviews are skipped.',
    ],
  },
];

export const COLLABORATION_KNOWLEDGE: CollaborationKnowledgeNote[] = [
  {
    id: 'col-kn-review',
    title: 'How to write an actionable review',
    topic: 'code review',
    tags: ['review', 'feedback', 'quality'],
    body: 'Name the file or behavior, the risk, the evidence, and the requested change. Separate blocking defects from optional suggestions. Do not score the author. This note is official platform teaching, not a community post.',
    reviewStatus: 'official',
  },
  {
    id: 'col-kn-handover',
    title: 'Team handover checklist',
    topic: 'team workflow',
    tags: ['handover', 'documentation', 'ownership'],
    body: 'A handover lists the current objective, completed acceptance checks, open risks, owners, and the next decision. Activity counts are not contribution evidence. This note is official platform teaching.',
    reviewStatus: 'official',
  },
  {
    id: 'col-kn-privacy',
    title: 'What never belongs in a public discussion',
    topic: 'safety',
    tags: ['privacy', 'moderation', 'safety'],
    body: 'Do not post email addresses, credentials, private keys, personal data, or unpublished private team work. Report harassment, spam, and impersonation. Official lesson text remains the instructional source.',
    reviewStatus: 'official',
  },
];

export const COLLABORATION_REVIEW_FIXTURE: CollaborationReviewFixture = {
  id: 'col-rev-cache-ttl',
  title: 'Review a cache invalidation change',
  kind: 'code_review',
  submission: [
    'Proposed change: after a product price update, the service writes the new price to the database and leaves the cache entry until its 10 minute TTL expires.',
    'The author says the TTL is short enough, so invalidation is unnecessary.',
    'Checkout reads the cached price. A stale price can charge the wrong amount.',
  ].join(' '),
  criteria: [
    'Identify whether stale reads can violate correctness.',
    'Name a safer invalidation or versioning approach.',
    'Keep the comment respectful and specific.',
    'Do not claim the code was executed or security-tested.',
  ],
};

export const LESSON_DISCUSSION_CATEGORIES = [
  'Concept clarification',
  'Code example questions',
  'Practical implementation',
  'Common mistakes',
  'Alternative approaches',
  'Further reading',
] as const;

export const COLLABORATION_SEARCH_INDEX = [
  ...COLLABORATION_GROUPS.map((group) => ({
    id: group.id,
    title: group.title,
    summary: group.description,
    targetId: 'groups',
  })),
  ...COLLABORATION_ACTIVITIES.map((activity) => ({
    id: activity.id,
    title: activity.title,
    summary: activity.instructions[0],
    targetId: 'activities',
  })),
  ...COLLABORATION_KNOWLEDGE.map((note) => ({
    id: note.id,
    title: note.title,
    summary: note.body,
    targetId: 'knowledge',
  })),
  {
    id: 'col-hub',
    title: 'Collaborative engineering learning',
    summary: 'Local study for team workflows, peer review practice, and lesson reflection. Live multi-user collaboration is not configured.',
    targetId: 'overview',
  },
];
