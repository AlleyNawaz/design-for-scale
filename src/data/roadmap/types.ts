import type { LabId } from '@/data/curriculum/types';

export type RoadmapLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
export type TopicProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface RoadmapTopic {
  id: string;
  title: string;
  sectionNumber: number;
  subsectionTitle: string;
  difficulty: RoadmapLevel;
  /** Optional link to an authored 13-part deep lesson */
  lessonId?: string;
  /** Optional link to an interactive simulation lab */
  labId?: LabId;
  /** Optional link to a case study preset in the Playground */
  presetId?: string;
  /** Brief honest description or focus note when no full lesson is linked yet */
  note?: string;
}

export interface RoadmapSubsection {
  id: string;
  title: string;
  topics: string[];
  difficulty?: RoadmapLevel;
}

export interface RoadmapSection {
  number: number;
  id: string;
  part: string;
  title: string;
  summary: string;
  difficulty: RoadmapLevel;
  estimatedHours: number;
  prerequisites: number[];
  subsections: RoadmapSubsection[];
  interviewQuestions: string[];
  relatedLessonIds?: string[];
  relatedLabIds?: LabId[];
}

export interface CaseStudyCatalogItem {
  number: number;
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'extended';
  focus: string[];
  presetId?: string;
}

export interface TechEcosystemRow {
  area: string;
  technologies: string[];
}

export interface InterviewLevelTrack {
  id: string;
  tier: string;
  roleTitle: string;
  focus: string[];
}

export interface MasterTrackerGroup {
  id: string;
  number: number;
  title: string;
  items: Array<{ id: string; label: string; sectionNumbers: number[] }>;
}

export interface MasteryLevelSpec {
  level: number;
  label: string;
  description: string;
  example: string;
}

export interface EightStepItem {
  step: number;
  title: string;
  description: string;
}

export interface RoadmapResource {
  id: string;
  title: string;
  url: string;
  category: 'official' | 'third-party';
  kind: 'book' | 'doc' | 'repo' | 'platform' | 'video' | 'framework' | 'roadmap' | 'paper' | 'rfc';
  description: string;
}
