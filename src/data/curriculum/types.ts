export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ContentStatus = 'published' | 'planned';
export type LessonStatus = 'draft' | 'in_review' | 'verified' | 'published';

export type DiagramId =
  | 'memory-hierarchy'
  | 'littles-law'
  | 'virtual-memory-paging'
  | 'web-request-lifecycle'
  | 'rate-limiter-bucket'
  | 'load-balancer-tiers'
  | 'btree-vs-lsm'
  | 'mvcc-versions'
  | 'cache-aside-stampede'
  | 'quorum-replication'
  | 'raft-election'
  | 'llm-kv-cache'
  | 'adr-lifecycle';

export type LabId =
  | 'cpu-architecture'
  | 'os-scheduling'
  | 'dsa-hashing'
  | 'cidr-tcp'
  | 'networking'
  | 'load-balancing'
  | 'rate-limiter'
  | 'caching'
  | 'btree-acid'
  | 'consistent-hashing'
  | 'quorum-cap'
  | 'message-queue'
  | 'solid-patterns'
  | 'git-refactoring'
  | 'sql-mvcc-lab'
  | 'storage-sharding-lab'
  | 'http-dns-lab'
  | 'auth-browser-lab'
  | 'capacity-tail-lab'
  | 'stampede-cdn-lab'
  | 'ds-partition-replication'
  | 'ds-clocks'
  | 'ds-raft-election'
  | 'ds-lock-fencing'
  | 'ds-2pc-saga'
  | 'ds-retry-delivery-log'
  | 'mq-pubsub-dlq'
  | 'kafka-partitions-groups'
  | 'kafka-producer-replication'
  | 'eda-ecommerce-flow'
  | 'event-sourcing-cqrs'
  | 'stream-windows-outbox'
  | 'cloud-vpc-routing'
  | 'cloud-iam-security'
  | 'cloud-az-autoscale'
  | 'cloud-storage-db'
  | 'cloud-iac-finops'
  | 'cloud-dr-multicloud'
  | 'linux-perms-systemd'
  | 'git-history-cicd'
  | 'docker-layers-cgroups'
  | 'k8s-ops-rbac'
  | 'iac-ansible-gitops'
  | 'supply-chain-dora';

export interface MisconceptionItem {
  myth: string;
  reality: string;
}

export interface LessonExercise {
  id: string;
  title: string;
  prompt: string;
  placeholder?: string;
  hints: string[];
  solution: string;
  verificationNote?: string;
}

export interface Domain {
  id: string;
  slug: string;
  title: string;
  summary: string;
  levelRange: string;
  order: number;
  modules: ModuleItem[];
}

export interface ModuleItem {
  id: string;
  title: string;
  difficulty: Difficulty;
  topics: TopicItem[];
}

export interface TopicItem {
  id: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  status: ContentStatus;
  lessonId?: string;
  labId?: LabId;
  prerequisites: string[];
  tags: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InterviewPrompt {
  level: Difficulty;
  question: string;
  guidance: string;
}

export interface ReferenceItem {
  title: string;
  url: string;
  kind: 'doc' | 'paper' | 'rfc' | 'book' | 'blog' | 'standard' | 'tool';
  note: string;
}

export interface LessonComparison {
  option: string;
  strengths: string;
  weaknesses: string;
  bestFor: string;
}

/**
 * Full 13-part structured teaching format mandated for every published lesson.
 */
export interface Lesson {
  id: string;
  domainId: string;
  moduleId: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  prerequisites: string[];
  relatedLessonIds: string[];
  labId?: LabId;
  status?: LessonStatus;
  diagramId?: DiagramId;
  learningObjectives: string[];
  tags: string[];
  // 13 sections:
  introduction: string;
  whyItMatters: string;
  analogy: string;
  technicalExplanation: string[];
  internalWorking: string[];
  visualHint: {
    caption: string;
    steps: string[];
  };
  workedExample?: {
    title: string;
    scenario: string;
    steps: string[];
    conclusion: string;
  };
  practicalExample: {
    title: string;
    description: string;
    language: string;
    code: string;
    expectedOutput?: string;
  };
  misconceptions?: MisconceptionItem[];
  commonMistakes?: string[];
  exercises?: LessonExercise[];
  failureScenarios: Array<{
    title: string;
    cause: string;
    mitigation: string;
  }>;
  alternatives: LessonComparison[];
  interviewQuestions: InterviewPrompt[];
  quiz: QuizQuestion[];
  summaryPoints: string[];
  nextLessonId?: string;
  references: ReferenceItem[];
}

export interface LearningPath {
  id: string;
  title: string;
  summary: string;
  audience: string;
  level: Difficulty;
  lessonIds: string[];
  labIds: LabId[];
  plannedTopics: string[];
}

export interface CaseStudy {
  id: string;
  title: string;
  domain: string;
  difficulty: Difficulty;
  summary: string;
  presetId: string;
  scaleTargets: {
    dau: string;
    peakRps: string;
    sla: string;
    latency: string;
  };
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  keyTradeoffs: string[];
  rubricChecks: Array<{
    id: string;
    label: string;
    hint: string;
  }>;
}

export interface InterviewQuestion {
  id: string;
  category:
    | 'DSA'
    | 'OS'
    | 'Networking'
    | 'Database'
    | 'Backend'
    | 'System Design'
    | 'Distributed Systems'
    | 'AI Systems';
  difficulty: Difficulty;
  prompt: string;
  testingSignal?: string;
  commonWrongAnswer?: string;
  hints: string[];
  followUps: string[];
  keyPoints: string[];
  relatedLessonId?: string;
}

export interface ResourceEntry {
  id: string;
  title: string;
  authorOrOrg: string;
  url: string;
  kind: 'book' | 'doc' | 'paper' | 'rfc' | 'blog' | 'standard' | 'tool';
  domain: string;
  description: string;
}
