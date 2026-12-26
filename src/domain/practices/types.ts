export type PracticeTopicId =
  | 'codebase'
  | 'git'
  | 'branching'
  | 'quality'
  | 'review'
  | 'testing'
  | 'api'
  | 'docs'
  | 'debugging'
  | 'refactoring'
  | 'dependencies'
  | 'release'
  | 'cicd'
  | 'security'
  | 'collaboration'
  | 'decisions'
  | 'maintenance';

export type PracticeExerciseKind = 'choice' | 'multi' | 'review' | 'sequence';

export interface PracticeChoice {
  id: string;
  label: string;
}

export interface PracticeFinding {
  id: string;
  label: string;
  blocking: boolean;
  explanation: string;
}

export interface PracticeExercise {
  id: string;
  topicId: PracticeTopicId;
  title: string;
  kind: PracticeExerciseKind;
  relatedLessonIds: string[];
  relatedStudioProjectIds: string[];
  scenario: string;
  prompt: string;
  honestyLabel: string;
  fixture?: string;
  choices: PracticeChoice[];
  correctChoiceIds: string[];
  findings: PracticeFinding[];
  sequence: string[];
  rubric: string[];
  explanation: string;
}

export interface PracticeSimulation {
  id: string;
  topicId: PracticeTopicId;
  title: string;
  honestyLabel: string;
  summary: string;
  relatedLessonIds: string[];
}

export interface PracticeTopic {
  id: PracticeTopicId;
  title: string;
  summary: string;
  briefing: string[];
  lessonIds: string[];
  exerciseIds: string[];
  simulationIds: string[];
  studioProjectIds: string[];
}

export interface PracticeAssessment {
  id: string;
  topicId: PracticeTopicId;
  title: string;
  items: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface PracticeProgress {
  completedExerciseIds: string[];
  completedSimulationIds: string[];
  assessmentScores: Record<string, number>;
  studioWorkflow: Record<string, string[]>;
}

export interface PracticeValidationIssue {
  id: string;
  message: string;
}
