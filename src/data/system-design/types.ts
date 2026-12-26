export interface SdLesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  whyItMatters: string;
  objectives: string[];
  explanation: string[];
  calculationNote?: string;
  misconception: string;
  tradeoff: string;
  securityNote: string;
  reliabilityNote: string;
  costNote: string;
  exercise: { prompt: string; solution: string };
  quiz: { question: string; options: string[]; correctIndex: number; explanation: string };
  interviewPrompt: string;
  references: Array<{ title: string; url: string }>;
}

export interface SdCourse {
  id: string;
  number: number;
  levelGroup: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  estimatedHours: number;
  summary: string;
  prerequisites: string[];
  pairedCoreLessons: string[];
  dedupNote: string;
  lessons: SdLesson[];
}

export interface SdLabSpec {
  id: string;
  number: number;
  group: 'Methodology & Math' | 'Data & Caching' | 'Distributed & Traffic' | 'Domains & Review';
  courseId: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  scenario: string;
  objective: string;
  instructions: string[];
  expectedOutcome: string;
  explanation: string;
  commonMistake: string;
  challenge: string;
}

export interface SdCaseStudy {
  id: string;
  number: number;
  title: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  sourceType: 'educational_reference_design';
  problemDefinition: string;
  requirements: { functional: string[]; nonFunctional: string[]; outOfScope: string[] };
  capacityEstimate: string;
  apiDesign: string[];
  dataModel: string;
  architectureSummary: string;
  workflows: string[];
  scaling: string;
  reliability: string;
  security: string;
  costAndTradeoffs: string;
  interviewDiscussion: string;
  referenceSolution: string;
}

export interface SdLldExercise {
  id: string;
  number: number;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  requirements: string;
  entities: string[];
  interfacesAndMethods: string[];
  stateTransitions: string;
  patternsUsed: string[];
  concurrencyAndPersistence: string;
  language: 'typescript' | 'python' | 'java';
  codeSnippet: string;
  unitTestCases: string[];
  alternatives: string;
}

export interface SdProject {
  id: string;
  number: number;
  title: string;
  courseId: string;
  difficulty: 'Intermediate' | 'Advanced' | 'Expert';
  problemStatement: string;
  deliverables: string[];
  rubric: string[];
  starterCodeFile?: string;
}

export interface SdDiagram {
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

export interface SdCalculation {
  id: string;
  number: number;
  title: string;
  formula: string;
  variables: string;
  workedExample: string;
  unitsNote: string;
  commonMistake: string;
  practice: { question: string; answer: string };
}

export interface SdLearningPath {
  id: string;
  title: string;
  audience: string;
  prerequisites: string[];
  courseIds: string[];
  estimatedHours: number;
  milestone: string;
}

export interface SdGlossaryEntry {
  term: string;
  shortDef: string;
  detail: string;
  example: string;
  related: string[];
  misconception: string;
  lessonRef: string;
}

export interface SdInterviewQuestion {
  id: string;
  courseId: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  provenance: 'original_practice';
  question: string;
  answer: string;
  reasoning: string;
  example: string;
  commonMistake: string;
  followUp: string;
}
