export interface RweProjectLevel {
  level: 1 | 2 | 3 | 4;
  name: 'Beginner MVP' | 'Intermediate Engineering' | 'Advanced Production-Like' | 'Expert Architecture Challenge';
  summary: string;
  keyDeliverables: string[];
}

export interface RweProjectSpec {
  id: string;
  number: number;
  title: string;
  domain: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  estimatedHours: number;
  stack: string[];
  starterClassification: 'working_reference_module' | 'starter_template' | 'documented_specification';
  starterCodePath?: string;
  pairedCoreLessons: string[];
  overview: string;
  requirements: { fr: string[]; nfr: string[]; outOfScope: string[] };
  architecture: string;
  adrSummary: string;
  databaseDesign: string;
  apiDesign: string;
  frontendNotes: string;
  backendNotes: string;
  securityNotes: string;
  testingNotes: string;
  deploymentNotes: string;
  observabilityNotes: string;
  operationsNotes: string;
  demoScript: string;
  levels: RweProjectLevel[];
}

export interface RweImplementationLab {
  id: string;
  number: number;
  title: string;
  skill: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  objective: string;
  prerequisites: string[];
  steps: string[];
  codeExample: string;
  expectedOutput: string;
  commonMistake: string;
  extensionChallenge: string;
}

export interface RweEngineeringScenario {
  id: string;
  number: number;
  title: string;
  domains: string[];
  startingState: string;
  observableEvidence: string[];
  investigationSteps: string[];
  hints: string[];
  solution: string;
  explanation: string;
}

export interface RweRubricCriterion {
  id: string;
  number: number;
  title: string;
  whatIsEvaluated: string;
  whyItMatters: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  expert: string;
  commonMistake: string;
}

export interface RweProjectQuestion {
  id: string;
  projectId: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  provenance: 'original_practice';
  question: string;
  answer: string;
  tradeoff: string;
}

export interface RweCapstoneStage {
  stage: number;
  title: string;
  focus: string;
  deliverables: string[];
  hint: string;
  referenceSolution: string;
}
