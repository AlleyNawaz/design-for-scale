export type TechMaturity =
  | 'Established'
  | 'Production Adoption'
  | 'Emerging'
  | 'Research-Stage'
  | 'Speculative';

export interface SpecializationTrack {
  id: string;
  title: string;
  category: 'Core Systems' | 'Cloud & Platform' | 'Security' | 'Data & Storage' | 'AI & Compute' | 'Correctness & Perf';
  topics: string[];
  practicalLab: string;
  pairedAsset: string;
  summary: string;
}

export interface EmergingTechItem {
  id: string;
  number: number;
  name: string;
  maturity: TechMaturity;
  whyItExists: string;
  howItWorks: string;
  limitations: string;
  securityNote: string;
  nextStep: string;
  researchDate: string;
}

export interface IndustryDomainModule {
  id: string;
  title: string;
  coreChallenges: string[];
  caseStudySummary: string;
  projectDeliverable: string;
  safetyOrComplianceNote: string;
}

export interface ResearchTrack {
  id: string;
  number: number;
  title: string;
  question: string;
  hypothesis: string;
  method: string;
  variables: string;
  limitations: string;
  statusNote: string;
}

export interface AdvancedProjectSpec {
  id: string;
  number: number;
  title: string;
  domain: string;
  coreArchitecture: string;
  failureScenario: string;
  honestScopeNote: string;
}

export interface KnowledgeGraphNode {
  id: string;
  label: string;
  kind: 'foundation' | 'system' | 'specialization' | 'ai' | 'project';
  dependsOn: string[];
  unlocks: string[];
  targetId: string;
}
