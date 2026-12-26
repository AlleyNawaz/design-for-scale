import { STRUCTURED_COURSES } from '@/data/lessons-v2';
import type { CatalogCourse, CatalogLesson, LearningPathDefinition } from './types';

/** Course prerequisites copied from docs/curriculum/curriculum-data.json. CRS-37 and CRS-38 are unpublished. */
export const COURSE_PREREQUISITES: Record<string, string[]> = {
  'CRS-01': [],
  'CRS-02': ['CRS-01'],
  'CRS-03': ['CRS-01'],
  'CRS-04': ['CRS-01'],
  'CRS-05': ['CRS-04'],
  'CRS-06': ['CRS-03', 'CRS-04'],
  'CRS-07': ['CRS-06'],
  'CRS-08': ['CRS-02', 'CRS-03'],
  'CRS-09': ['CRS-08'],
  'CRS-10': ['CRS-03'],
  'CRS-11': ['CRS-10'],
  'CRS-12': ['CRS-03', 'CRS-10'],
  'CRS-13': ['CRS-03', 'CRS-04'],
  'CRS-14': ['CRS-07', 'CRS-09', 'CRS-13'],
  'CRS-15': ['CRS-14'],
  'CRS-16': ['CRS-01'],
  'CRS-17': ['CRS-16'],
  'CRS-18': ['CRS-03', 'CRS-17'],
  'CRS-19': ['CRS-08', 'CRS-14', 'CRS-17'],
  'CRS-20': ['CRS-19'],
  'CRS-21': ['CRS-08', 'CRS-14', 'CRS-17'],
  'CRS-22': ['CRS-21'],
  'CRS-23': ['CRS-05', 'CRS-15', 'CRS-20', 'CRS-21'],
  'CRS-24': ['CRS-06', 'CRS-11'],
  'CRS-25': ['CRS-09', 'CRS-17'],
  'CRS-26': ['CRS-09', 'CRS-25'],
  'CRS-27': ['CRS-12', 'CRS-26'],
  'CRS-28': ['CRS-05', 'CRS-21', 'CRS-26'],
  'CRS-29': ['CRS-18', 'CRS-19'],
  'CRS-30': ['CRS-25', 'CRS-26', 'CRS-29'],
  'CRS-31': ['CRS-19', 'CRS-21'],
  'CRS-32': ['CRS-14', 'CRS-31'],
  'CRS-33': ['CRS-07', 'CRS-14'],
  'CRS-34': ['CRS-03', 'CRS-05'],
  'CRS-35': ['CRS-02', 'CRS-21', 'CRS-33', 'CRS-34'],
  'CRS-36': ['CRS-22', 'CRS-23', 'CRS-27'],
  'CRS-39': ['CRS-12', 'CRS-28', 'CRS-36'],
};

export const STRUCTURED_LEARNING_PATHS: LearningPathDefinition[] = [
  {
    id: 'path-foundations',
    title: 'System design foundations',
    objective:
      'Build the computing, programming, hardware, and networking base used by later design work.',
    audience: 'New learners',
    courseIds: ['CRS-01', 'CRS-03', 'CRS-02', 'CRS-16'],
    purpose: 'Give a new learner the vocabulary and machine model needed before backend or design courses.',
    requiredKnowledge: ['No prior systems course is required.', 'Comfort using a computer and reading short programs helps.'],
    learningObjectives: [
      'Explain how programs, memory, and the network move data.',
      'Read basic code and reason about types, control flow, and errors.',
    ],
    checkpoints: ['LES-006', 'LES-018', 'LES-012', 'LES-071'],
    expectedSkills: ['Trace a request from process to packet.', 'Estimate simple latency and size costs.'],
    completionCriteria: 'Complete every published lesson in CRS-01, CRS-03, CRS-02, and CRS-16.',
  },
  {
    id: 'path-software-eng',
    title: 'Software engineering fundamentals',
    objective: 'Learn programming practice, object design, testing, Git, and delivery habits used on real teams.',
    audience: 'Learners moving from first programs to team software work',
    courseIds: ['CRS-03', 'CRS-10', 'CRS-11', 'CRS-12'],
    purpose: 'Connect language-independent programming to design, tests, and delivery.',
    requiredKnowledge: ['CRS-01 computing basics, or equivalent comfort with files, processes, and the command line.'],
    learningObjectives: [
      'Write and test small programs with clear types and error handling.',
      'Apply SOLID-style design and common patterns without treating patterns as decoration.',
      'Use Git, tests, and CI as the default delivery path.',
    ],
    checkpoints: ['LES-018', 'LES-047', 'LES-054'],
    expectedSkills: ['Refactor a small module safely.', 'Write a test plan for a change.'],
    completionCriteria: 'Complete every published lesson in CRS-03, CRS-10, CRS-11, and CRS-12.',
  },
  {
    id: 'path-backend',
    title: 'Backend engineering',
    objective: 'Move from browser and HTTP behavior to backend services, APIs, and application security.',
    audience: 'Web and API developers',
    courseIds: ['CRS-18', 'CRS-19', 'CRS-20', 'CRS-29'],
    purpose: 'Teach request handling, caching, auth, APIs, and application defenses as one backend path.',
    requiredKnowledge: ['HTTP and TLS basics from CRS-17.', 'Programming fundamentals from CRS-03.'],
    learningObjectives: [
      'Design cache, upload, session, and API flows with explicit failure cases.',
      'Separate authentication from authorization.',
    ],
    checkpoints: ['LES-080', 'LES-082', 'LES-086', 'LES-116'],
    expectedSkills: ['Choose cache headers safely.', 'Verify a signed webhook.', 'Prevent IDOR on an object API.'],
    completionCriteria: 'Complete every published lesson in CRS-18, CRS-19, CRS-20, and CRS-29.',
  },
  {
    id: 'path-database',
    title: 'Database engineering',
    objective: 'Learn relational modeling, storage internals, transactions, and modern data stores.',
    audience: 'Backend and data engineers',
    courseIds: ['CRS-13', 'CRS-14', 'CRS-15'],
    purpose: 'Move from SQL modeling to indexes, transactions, replication, and specialized stores.',
    requiredKnowledge: ['CRS-03 programming and CRS-04 discrete math, or equivalent set and logic skills.'],
    learningObjectives: [
      'Model relational data and write correct SQL.',
      'Explain indexes, MVCC, isolation anomalies, replicas, and sharding.',
    ],
    checkpoints: ['LES-058', 'LES-060', 'LES-062', 'LES-063'],
    expectedSkills: ['Choose an index for a query.', 'Prevent a lost update.', 'Explain why replication is not a backup.'],
    completionCriteria: 'Complete every published lesson in CRS-13, CRS-14, and CRS-15.',
  },
  {
    id: 'path-distributed',
    title: 'Distributed systems',
    objective: 'Study replication, consistency, consensus, clocks, and event-driven messaging.',
    audience: 'Backend and infrastructure engineers',
    courseIds: ['CRS-21', 'CRS-22', 'CRS-31'],
    purpose: 'Teach partial failure, replication, consensus, and messaging without CAP slogans.',
    requiredKnowledge: ['CRS-08 concurrency, CRS-14 database internals, CRS-17 application networking.'],
    learningObjectives: [
      'Handle timeouts as unknown outcomes.',
      'Compare replication topologies and consistency models.',
      'Choose queues versus logs and implement idempotent consumers.',
    ],
    checkpoints: ['LES-087', 'LES-089', 'LES-092', 'LES-120'],
    expectedSkills: ['Compute a quorum.', 'Explain split-brain fencing.', 'Make a consumer safe under retries.'],
    completionCriteria: 'Complete every published lesson in CRS-21, CRS-22, and CRS-31.',
  },
  {
    id: 'path-system-design',
    title: 'System design',
    objective: 'Apply high-level and low-level design method using published design courses.',
    audience: 'Engineers preparing for design interviews and production architecture work',
    courseIds: ['CRS-23', 'CRS-24', 'CRS-21'],
    purpose: 'Practice estimation, component design, and distributed constraints with canonical lessons.',
    requiredKnowledge: ['Backend, database, and networking foundations.'],
    learningObjectives: [
      'Scope a system with measurable requirements and capacity estimates.',
      'Design a component API and data model.',
      'Name consistency and failure trade-offs.',
    ],
    checkpoints: ['LES-096', 'LES-101', 'LES-089'],
    expectedSkills: ['Write a capacity estimate.', 'Design a rate limiter.', 'Defend a consistency choice.'],
    completionCriteria: 'Complete every published lesson in CRS-23, CRS-24, and CRS-21.',
  },
  {
    id: 'path-cloud',
    title: 'Cloud and infrastructure',
    objective: 'Learn cloud architecture, containers, and infrastructure as code using published operations courses.',
    audience: 'Engineers deploying and operating services',
    courseIds: ['CRS-25', 'CRS-26', 'CRS-27'],
    purpose: 'Connect cloud primitives, Kubernetes operations, and deployment safety.',
    requiredKnowledge: ['CRS-09 Linux and containers basics.', 'CRS-17 networking.'],
    learningObjectives: [
      'Explain regions, IAM, and multi-AZ failure.',
      'Read a container and Kubernetes deployment with probes and limits.',
      'Describe rolling, blue-green, and expand-contract change.',
    ],
    checkpoints: ['LES-103', 'LES-106', 'LES-109'],
    expectedSkills: ['Sketch a multi-AZ service.', 'Separate liveness and readiness probes.'],
    completionCriteria: 'Complete every published lesson in CRS-25, CRS-26, and CRS-27.',
  },
  {
    id: 'path-reliability',
    title: 'Reliability engineering',
    objective: 'Practice SLOs, incident response, cloud resilience, and container operations.',
    audience: 'Engineers operating production systems',
    courseIds: ['CRS-28', 'CRS-25', 'CRS-26'],
    purpose: 'Make reliability measurable and operational.',
    requiredKnowledge: ['Basic cloud and service architecture.'],
    learningObjectives: [
      'Define SLIs, SLOs, and error budgets.',
      'Plan incident response, disaster recovery, and safe chaos experiments.',
    ],
    checkpoints: ['LES-110', 'LES-112', 'LES-113'],
    expectedSkills: ['Calculate downtime budgets.', 'Write a recovery objective.'],
    completionCriteria: 'Complete every published lesson in CRS-28, CRS-25, and CRS-26.',
  },
  {
    id: 'path-performance',
    title: 'Performance engineering',
    objective: 'Connect hardware, performance math, estimation, and production measurement.',
    audience: 'Engineers diagnosing latency and capacity problems',
    courseIds: ['CRS-02', 'CRS-05', 'CRS-23', 'CRS-28'],
    purpose: 'Teach latency, throughput, tail latency, and measurement with existing courses.',
    requiredKnowledge: ['CRS-01 computing fundamentals.'],
    learningObjectives: [
      'Explain caches, memory hierarchy, and tail latency.',
      'Estimate capacity and measure SLIs close to the user.',
    ],
    checkpoints: ['LES-010', 'LES-024', 'LES-097', 'LES-111'],
    expectedSkills: ['Read a p99 number.', 'Identify whether a bottleneck is CPU, disk, or network.'],
    completionCriteria: 'Complete every published lesson in CRS-02, CRS-05, CRS-23, and CRS-28.',
  },
  {
    id: 'path-security',
    title: 'Security engineering',
    objective: 'Study browser security, application cryptography, OWASP defenses, and infrastructure security.',
    audience: 'Engineers responsible for auth, data protection, and secure delivery',
    courseIds: ['CRS-18', 'CRS-29', 'CRS-30'],
    purpose: 'Keep security lessons on one published path without duplicating content.',
    requiredKnowledge: ['HTTP, cookies, and backend request handling.'],
    learningObjectives: [
      'Choose hashing, encryption, and signatures correctly.',
      'Defend against common web injection and request-forgery bugs.',
      'Handle secrets, supply chain, and container hardening.',
    ],
    checkpoints: ['LES-078', 'LES-115', 'LES-116', 'LES-118'],
    expectedSkills: ['Store passwords safely.', 'Reject a tampered webhook.', 'Keep secrets out of images.'],
    completionCriteria: 'Complete every published lesson in CRS-18, CRS-29, and CRS-30.',
  },
  {
    id: 'path-architecture',
    title: 'Software architecture',
    objective: 'Connect object design, patterns, low-level design, and evolutionary architecture.',
    audience: 'Engineers designing components and services',
    courseIds: ['CRS-10', 'CRS-11', 'CRS-24', 'CRS-36'],
    purpose: 'Move from class design to modular architecture and legacy migration.',
    requiredKnowledge: ['CRS-03 programming and CRS-12 delivery basics.'],
    learningObjectives: [
      'Apply design principles and patterns to a component.',
      'Draw service boundaries and a strangler migration.',
    ],
    checkpoints: ['LES-047', 'LES-101', 'LES-132'],
    expectedSkills: ['Write a bounded-context split.', 'Justify a modular monolith versus microservices.'],
    completionCriteria: 'Complete every published lesson in CRS-10, CRS-11, CRS-24, and CRS-36.',
  },
  {
    id: 'path-leadership',
    title: 'Architecture and technical leadership',
    objective: 'Combine architecture, reliability judgment, and technical communication for staff-level work.',
    audience: 'Senior engineers moving into design ownership',
    courseIds: ['CRS-36', 'CRS-28', 'CRS-39'],
    purpose: 'Reuse canonical architecture, reliability, and leadership lessons. Case-study courses stay unpublished.',
    requiredKnowledge: ['Software architecture and production operations experience, or the architecture and reliability paths.'],
    learningObjectives: [
      'Write a design document with goals, non-goals, and rejected alternatives.',
      'Connect architecture choices to SLOs and migration risk.',
    ],
    checkpoints: ['LES-132', 'LES-112', 'LES-158'],
    expectedSkills: ['Write an ADR.', 'Lead a blameless review of a design trade-off.'],
    completionCriteria: 'Complete every published lesson in CRS-36, CRS-28, and CRS-39.',
  },
  {
    id: 'path-professional-practices',
    title: 'Professional engineering practices',
    objective:
      'Move from reading a repository and using Git to reviewing, testing, documenting, and releasing a change with a team.',
    audience: 'Learners preparing to contribute to a shared software repository',
    courseIds: ['CRS-12', 'CRS-10', 'CRS-20', 'CRS-27', 'CRS-29', 'CRS-39'],
    purpose:
      'Compose published practices, quality, API, release, security, and communication courses without duplicating lessons.',
    requiredKnowledge: [
      'CRS-03 programming fundamentals, or equivalent comfort reading and testing a small program.',
      'Command-line basics from CRS-01 help when inspecting a repository.',
    ],
    learningObjectives: [
      'Investigate an unfamiliar codebase before changing it.',
      'Use Git, review, tests, and CI as the default contribution path.',
      'Keep API contracts, secrets, and release rollback explicit.',
    ],
    checkpoints: ['LES-052', 'LES-053', 'LES-084', 'LES-109', 'LES-159'],
    expectedSkills: [
      'Choose revert instead of force-push on a shared branch.',
      'Separate blocking review defects from style nits.',
      'Promote one artifact and keep a rollback path.',
    ],
    completionCriteria: 'Complete every published lesson in CRS-12, CRS-10, CRS-20, CRS-27, CRS-29, and CRS-39.',
  },
  {
    id: 'path-advanced-design',
    title: 'Advanced system design',
    objective: 'Apply high-level design method after distributed systems and production AI serving.',
    audience: 'Engineers preparing for senior design work',
    courseIds: ['CRS-23', 'CRS-21', 'CRS-22', 'CRS-35'],
    purpose: 'Keep the existing advanced path and add explicit completion rules.',
    requiredKnowledge: ['Distributed systems fundamentals and backend design.'],
    learningObjectives: [
      'Estimate and design a large service.',
      'Apply consensus, clocks, and failure isolation.',
    ],
    checkpoints: ['LES-098', 'LES-092', 'LES-129'],
    expectedSkills: ['Defend a multi-region trade-off.', 'Explain inference serving constraints.'],
    completionCriteria: 'Complete every published lesson in CRS-23, CRS-21, CRS-22, and CRS-35.',
  },
];

export const PUBLISHED_COURSE_IDS = STRUCTURED_COURSES.map((course) => course.courseId);

export function publishedCatalogCourses(): CatalogCourse[] {
  return STRUCTURED_COURSES.map((course) => ({
    courseId: course.courseId,
    title: course.title,
    lessonIds: [...course.lessonIds],
    prerequisites: COURSE_PREREQUISITES[course.courseId] ?? [],
  }));
}

export function publishedLessonIds(): string[] {
  return STRUCTURED_COURSES.flatMap((course) => course.lessonIds);
}

export function courseTitle(courseId: string): string {
  return STRUCTURED_COURSES.find((course) => course.courseId === courseId)?.title ?? courseId;
}

export function buildCatalogFromMeta(
  metas: Array<{
    id: string;
    title: string;
    courseId: string;
    estimatedMinutes: number;
    prerequisites: string[];
    status: string;
  }>,
): CatalogLesson[] {
  const publishedIds = new Set(publishedLessonIds());
  return metas
    .filter((meta) => publishedIds.has(meta.id) && meta.status === 'published')
    .map((meta) => ({
      id: meta.id,
      title: meta.title,
      courseId: meta.courseId,
      courseTitle: courseTitle(meta.courseId),
      estimatedMinutes: meta.estimatedMinutes,
      prerequisites: meta.prerequisites.filter((id) => publishedIds.has(id)),
      published: true,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** Sync fallback catalog used before lesson titles load. */
export function fallbackPublishedCatalog(): CatalogLesson[] {
  return STRUCTURED_COURSES.flatMap((course) =>
    course.lessonIds.map((id) => ({
      id,
      title: id,
      courseId: course.courseId,
      courseTitle: course.title,
      estimatedMinutes: 0,
      prerequisites: [],
      published: true,
    })),
  );
}

export function getPathById(pathId: string): LearningPathDefinition {
  return STRUCTURED_LEARNING_PATHS.find((path) => path.id === pathId) ?? STRUCTURED_LEARNING_PATHS[0];
}

export function pathLessonIds(path: LearningPathDefinition, catalog: CatalogLesson[]): string[] {
  const published = new Set(catalog.filter((lesson) => lesson.published).map((lesson) => lesson.id));
  const ids: string[] = [];
  for (const courseId of path.courseIds) {
    const course = STRUCTURED_COURSES.find((item) => item.courseId === courseId);
    if (!course) continue;
    for (const lessonId of course.lessonIds) {
      if (published.has(lessonId) && !ids.includes(lessonId)) ids.push(lessonId);
    }
  }
  return ids;
}

export function detectPrerequisiteCycle(courses: CatalogCourse[] = publishedCatalogCourses()): string[] | null {
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const byId = new Map(courses.map((course) => [course.courseId, course]));

  const walk = (id: string, stack: string[]): string[] | null => {
    if (visiting.has(id)) return [...stack, id];
    if (visited.has(id)) return null;
    visiting.add(id);
    const course = byId.get(id);
    for (const prereq of course?.prerequisites ?? []) {
      const cycle = walk(prereq, [...stack, id]);
      if (cycle) return cycle;
    }
    visiting.delete(id);
    visited.add(id);
    return null;
  };

  for (const course of courses) {
    const cycle = walk(course.courseId, []);
    if (cycle) return cycle;
  }
  return null;
}
