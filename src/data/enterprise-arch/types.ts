export interface EaLesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  whyItMatters: string;
  objectives: string[];
  explanation: string[];
  misconception: string;
  tradeoff: string;
  exercise: { prompt: string; solution: string };
  quiz: { question: string; options: string[]; correctIndex: number; explanation: string };
  interviewPrompt: string;
  references: Array<{ title: string; url: string }>;
}

export interface EaCourse {
  id: string;
  number: number;
  levelGroup: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  estimatedHours: number;
  summary: string;
  prerequisites: string[];
  pairedCoreLessons: string[];
  standardsReferenced: string[];
  dedupNote: string;
  lessons: EaLesson[];
}

export interface EaLearningPath {
  id: string;
  title: string;
  targetLearner: string;
  prerequisites: string[];
  courseIds: string[];
  milestone: string;
  expectedSkills: string[];
}

export interface EaDiagram {
  id: string;
  number: number;
  title: string;
  courseId: string;
  purpose: string;
  explanation: string;
  kind: 'flowchart' | 'sequence' | 'architecture' | 'comparison' | 'state';
  items?: Array<{ label: string; detail?: string; tone?: 'default' | 'accent' | 'ok' | 'warn' | 'danger' }>;
  messages?: Array<{ from: string; to: string; label: string; note?: string }>;
  table?: { headers: string[]; rows: string[][] };
}

export interface EaProject {
  id: string;
  number: number;
  title: string;
  courseId: string;
  difficulty: 'Intermediate' | 'Advanced' | 'Expert';
  problemStatement: string;
  deliverables: string[];
  starterCodeFile?: string;
}

export interface EaCaseStudy {
  id: string;
  number: number;
  title: string;
  sourceType: 'publicly_documented_practice' | 'educational_simulation';
  businessContext: string;
  chosenApproach: string;
  tradeoffs: string;
  failureScenario: string;
  lessonsLearned: string;
  sources: Array<{ title: string; url: string }>;
}

export interface EaInterviewQuestion {
  id: string;
  courseId: string;
  topic: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  provenance: 'original_practice' | 'publicly_documented';
  question: string;
  answer: string;
  example: string;
  followUp: string;
}

export interface EaGlossaryEntry {
  term: string;
  definition: string;
  example: string;
  courseId: string;
  lessonRef: string;
}

export interface EaLabSpec {
  id: string;
  number: number;
  group: 'Foundations & DDD' | 'Styles & Integration' | 'Tenancy & Platforms' | 'Governance & Modernization';
  courseId: string;
  title: string;
  difficulty: 'intermediate' | 'advanced';
  scenario: string;
  objective: string;
  instructions: string[];
  expectedOutcome: string;
  explanation: string;
  commonMistake: string;
  exercises: Array<{ q: string; solution: string }>;
}
