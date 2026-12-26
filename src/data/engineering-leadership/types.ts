export type CareerStageCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface CareerStage {
  code: CareerStageCode;
  id: 'junior' | 'mid' | 'senior' | 'staff' | 'principal' | 'em';
  title: string;
  trackType: 'IC Track' | 'Management Track';
  summary: string;
  behaviors: string[];
  growthFocus: string;
}

export interface ProfessionalCourse {
  id: string;
  title: string;
  domain: string;
  modules: string[];
  keyTakeaway: string;
  pairedLesson: string;
}

export interface LeadershipCaseStudy {
  id: string;
  number: number;
  title: string;
  provenance: 'educational_simulation';
  context: string;
  problem: string;
  options: string[];
  recommendedApproach: string;
  risksAndTradeoffs: string;
  lessonsLearned: string;
}

export interface LeadershipLab {
  id: string;
  number: number;
  category: 'Codebase' | 'Code Review' | 'Git' | 'Open Source' | 'Writing' | 'Leadership' | 'Strategy';
  title: string;
  scenario: string;
  deliverable: string;
  evaluationFocus: string;
  hint: string;
  solutionOutline: string;
}

export interface DocumentTemplate {
  id: string;
  title: string;
  purpose: string;
  audience: string;
  requiredSections: string[];
  commonMistake: string;
  starterBody: string;
}

export interface WorkbenchScenario {
  id: string;
  level: 'Staff' | 'Principal';
  title: string;
  context: string;
  stakeholders: string;
  constraints: string;
  prompt: string;
  referenceHint: string;
}

export interface LearningPathSpec {
  id: string;
  title: string;
  audience: string;
  objectives: string[];
  pairedAssets: string;
  evidenceRequired: string;
}

export interface AssessmentCriterion {
  id: string;
  title: string;
  whyItMatters: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  expert: string;
  evidence: string;
}
