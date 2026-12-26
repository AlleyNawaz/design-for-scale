export interface CareerTrack {
  id: string;
  code: 'A' | 'B' | 'C' | 'D' | 'E';
  title: string;
  audience: string;
  focus: string[];
  outcomeNote: string;
}

export interface DsaModule {
  number: number;
  title: string;
  topics: string[];
  keyTakeaway: string;
  pairedLesson: string;
}

export interface CodingPattern {
  name: string;
  signal: string;
  whenNotToUse: string;
  complexity: string;
  exampleProblem: string;
  commonMistake: string;
}

export interface LanguageGuide {
  id: 'cpp' | 'java' | 'python' | 'javascript' | 'typescript' | 'go';
  name: string;
  collections: string;
  sorting: string;
  priorityQueue: string;
  pitfall: string;
}

export interface CodingProblem {
  id: string;
  number: number;
  title: string;
  difficulty: 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Expert';
  topic: string;
  pattern: string;
  provenance: 'original_practice' | 'publicly_documented';
  statement: string;
  constraints: string;
  example: string;
  hint: string;
  bruteForce: string;
  optimizedApproach: string;
  timeComplexity: string;
  spaceComplexity: string;
  edgeCases: string;
  followUp: string;
  verifiedNodeModule?: string;
}

export interface TechInterviewTrack {
  id: string;
  title: string;
  focus: string[];
  sampleQuestion: string;
  answer: string;
  followUp: string;
  pairedLesson: string;
}

export interface RolePrepPath {
  number: number;
  title: string;
  coreSkills: string[];
  codingFocus: string;
  designFocus: string;
  behavioralFocus: string;
}

export interface PrepPlan {
  id: string;
  days: 30 | 60 | 90 | 180;
  title: string;
  audience: string;
  scheduleSummary: string;
  milestones: string[];
}

export interface CommExercise {
  id: string;
  title: string;
  scenario: string;
  prompt: string;
  strongOutline: string;
  avoid: string;
}

export interface BehavioralQuestion {
  id: string;
  category: string;
  question: string;
  structureHint: string;
  avoid: string;
}
