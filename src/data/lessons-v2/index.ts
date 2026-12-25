import type { LessonV2, LessonV2Meta } from '@/domain/lesson-v2-schema';

export interface StructuredCourseSummary {
  courseId: string;
  domainId: string;
  title: string;
  summary: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  lessonIds: string[];
  shardKey: string;
}

export const STRUCTURED_COURSES: StructuredCourseSummary[] = [
  {
    courseId: 'CRS-01',
    domainId: 'DOM-01',
    title: 'Computing Fundamentals, Data Representation and Command Line',
    summary: 'Complete foundational course covering hardware, binary/hex, UTF-8, compilers/VMs, POSIX pipes, and environment/process basics.',
    difficulty: 'Beginner',
    lessonIds: ['LES-001', 'LES-002', 'LES-003', 'LES-004', 'LES-005', 'LES-006'],
    shardKey: 'foundations',
  },
  {
    courseId: 'CRS-02',
    domainId: 'DOM-02',
    title: 'CPU Architecture, Memory Hierarchy and Parallel Hardware',
    summary: 'Core hardware execution cycle (LES-007 published; remaining modules in Step 04 backlog).',
    difficulty: 'Intermediate',
    lessonIds: ['LES-007'],
    shardKey: 'foundations',
  },
  {
    courseId: 'CRS-03',
    domainId: 'DOM-03',
    title: 'Core Programming Concepts and Problem Solving',
    summary: 'Complete language-independent course covering types, closures, immutability, stack/heap references, recursion, error handling, and testing.',
    difficulty: 'Beginner',
    lessonIds: ['LES-013', 'LES-014', 'LES-015', 'LES-016', 'LES-017', 'LES-018'],
    shardKey: 'programming',
  },
  {
    courseId: 'CRS-04',
    domainId: 'DOM-04',
    title: 'Discrete Mathematics, Logic and Graph Theory',
    summary: 'Complete course linking boolean logic, sets/relations, induction, combinatorics, recurrences, and graphs straight to real software.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-019', 'LES-020', 'LES-021', 'LES-022'],
    shardKey: 'cs-math',
  },
  {
    courseId: 'CRS-06',
    domainId: 'DOM-05',
    title: 'Complexity Analysis, Linear Structures and Hash Tables',
    summary: 'Complete course covering Big O/Omega/Theta, arrays/lists/queues, hash tables, sorting, binary search, sliding window, and bitmasks.',
    difficulty: 'Intermediate',
    lessonIds: ['LES-025', 'LES-026', 'LES-027', 'LES-028', 'LES-029'],
    shardKey: 'dsa-core',
  },
];

const SHARD_LOADERS: Record<string, () => Promise<LessonV2[]>> = {
  foundations: () => import('./shards/foundations').then((m) => m.FOUNDATIONS_V2_LESSONS),
  programming: () => import('./shards/programming').then((m) => m.PROGRAMMING_V2_LESSONS),
  'cs-math': () => import('./shards/cs-math').then((m) => m.CS_MATH_V2_LESSONS),
  'dsa-core': () => import('./shards/dsa-core').then((m) => m.DSA_CORE_V2_LESSONS),
};

export const STRUCTURED_LESSON_IDS: string[] = STRUCTURED_COURSES.flatMap((c) => c.lessonIds);

export function isStructuredLessonId(id: string | null | undefined): boolean {
  return Boolean(id && /^LES-\d{3}$/.test(id));
}

function getShardKeyForLesson(id: string): string | undefined {
  return STRUCTURED_COURSES.find((c) => c.lessonIds.includes(id))?.shardKey;
}

const cache = new Map<string, LessonV2[]>();

export async function loadStructuredShard(shardKey: string): Promise<LessonV2[]> {
  if (cache.has(shardKey)) return cache.get(shardKey)!;
  const loader = SHARD_LOADERS[shardKey];
  if (!loader) return [];
  const items = await loader();
  cache.set(shardKey, items);
  return items;
}

export async function loadStructuredLessonById(id: string): Promise<LessonV2 | undefined> {
  const shardKey = getShardKeyForLesson(id);
  if (!shardKey) return undefined;
  const list = await loadStructuredShard(shardKey);
  return list.find((l) => l.id === id);
}

export async function loadAllStructuredMeta(): Promise<LessonV2Meta[]> {
  const metas: LessonV2Meta[] = [];
  for (const shardKey of Object.keys(SHARD_LOADERS)) {
    const items = await loadStructuredShard(shardKey);
    for (const l of items) {
      metas.push({
        id: l.id,
        domainId: l.domainId,
        courseId: l.courseId,
        moduleId: l.moduleId,
        title: l.title,
        summary: l.summary,
        lessonType: l.lessonType,
        difficulty: l.difficulty,
        estimatedMinutes: l.estimatedMinutes,
        status: l.status,
        shardKey,
        prerequisites: l.prerequisites,
        hasCode: l.codeExamples.length > 0,
        codeVerifiedCount: l.codeExamples.filter((c) => c.executionVerified).length,
        diagramCount: l.diagrams.length,
        exerciseCount: l.exercises.length,
        quizCount: l.quiz.length,
      });
    }
  }
  return metas;
}
