export interface CyberLesson {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  whyItMatters: string;
  objectives: string[];
  keyTerms: Array<{ term: string; meaning: string }>;
  explanation: string[];
  mechanisms: string[];
  unsafeVsSafe: {
    label: string;
    unsafe: string;
    safe: string;
    whySafeWorks: string;
  };
  preventionAndTesting: string[];
  exercise: {
    prompt: string;
    solution: string;
  };
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  interviewPrompt: string;
  references: Array<{ title: string; url: string }>;
}

export interface CyberModule {
  id: string;
  title: string;
  lessons: CyberLesson[];
}

export interface CyberCourse {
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
  walkthroughs?: Array<{ title: string; summary: string; keyControls: string[] }>;
  modules: CyberModule[];
}

export interface CyberDiagram {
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

export interface CyberProject {
  id: string;
  number: number;
  title: string;
  courseId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  problemStatement: string;
  learningOutcomes: string[];
  prerequisites: string[];
  architecture: string;
  threatModel: string[];
  requirements: string[];
  stages: string[];
  directoryStructure: string[];
  implementationGuidance: string;
  codeExample: string;
  testingPlan: string[];
  securityValidation: string[];
  failureScenarios: string[];
  troubleshooting: string[];
  completionChecklist: string[];
  extensions: string[];
  testedExampleFile?: string;
}

export interface CyberCaseStudy {
  id: string;
  number: number;
  title: string;
  sourceType: 'publicly_documented_incident' | 'educational_simulation';
  year?: string;
  background: string;
  documentedFacts: string[];
  systemContext: string;
  securityWeakness: string;
  rootCause: string;
  impactBroad: string;
  detection: string;
  response: string;
  remediation: string;
  preventiveControls: string[];
  engineeringLessons: string[];
  discussionQuestions: string[];
  sources: Array<{ title: string; url: string }>;
}

export interface CyberGlossaryEntry {
  term: string;
  definition: string;
  courseId: string;
  lessonRef: string;
}
