export interface DeLesson {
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

export interface DeCourse {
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
  lessons: DeLesson[];
}

export interface DeDiagram {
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

export interface DeProject {
  id: string;
  number: number;
  title: string;
  courseId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  problemStatement: string;
  codeExample: string;
  testedExampleFile: string;
}

export interface DeCaseStudy {
  id: string;
  number: number;
  title: string;
  sourceType: 'publicly_documented_architecture' | 'educational_simulation';
  problem: string;
  architecture: string;
  tradeoffs: string;
  failureScenario: string;
  recovery: string;
  sources: Array<{ title: string; url: string }>;
}

export interface DeGlossaryEntry {
  term: string;
  definition: string;
  courseId: string;
  lessonRef: string;
}
