export interface SreLesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  whyItMatters: string;
  objectives: string[];
  keyTerms: Array<{ term: string; meaning: string }>;
  explanation: string[];
  mechanisms: string[];
  tradeoffNote: string;
  failureScenario: string;
  exercise: { prompt: string; solution: string };
  quiz: { question: string; options: string[]; correctIndex: number; explanation: string };
  interviewPrompt: string;
  references: Array<{ title: string; url: string }>;
}

export interface SreCourse {
  id: string;
  number: number;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  estimatedHours: number;
  summary: string;
  prerequisites: string[];
  pairedCoreLessons: string[];
  pairedLabIds: string[];
  standardsReferenced: string[];
  dedupNote: string;
  architectures?: Array<{ title: string; summary: string; keyControls: string[] }>;
  lessons: SreLesson[];
}

export interface SreDiagram {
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

export interface SreProject {
  id: string;
  number: number;
  title: string;
  courseId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  problemStatement: string;
  architecture: string;
  codeExample: string;
  testedExampleFile: string;
}

export interface SreCaseStudy {
  id: string;
  number: number;
  title: string;
  sourceType: 'publicly_documented_incident' | 'educational_simulation';
  year?: string;
  background: string;
  symptoms: string;
  rootCause: string;
  contributingFactors: string[];
  resolution: string;
  prevention: string[];
  sloImpact: string;
  lessonsLearned: string[];
  discussionQuestion: string;
  sources: Array<{ title: string; url: string }>;
}

export interface SreGlossaryEntry {
  term: string;
  definition: string;
  courseId: string;
  lessonRef: string;
}
