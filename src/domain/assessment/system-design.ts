export interface RubricDimension {
  id: string;
  label: string;
  prompt: string;
}

export interface SystemDesignLab {
  id: string;
  title: string;
  relatedLessonIds: string[];
  relatedLabIds: string[];
  problem: string;
  businessRequirements: string[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  constraints: string[];
  deliverables: string[];
  designQuestions: string[];
  tradeoffs: string[];
  hints: string[];
  rubric: RubricDimension[];
  referenceDiscussion: string;
}

export interface SystemDesignSubmission {
  labId: string;
  requirements: string;
  estimates: string;
  dataModel: string;
  architecture: string;
  tradeoffs: string;
  failures: string;
  selfScores: Record<string, number>;
  submittedAt: string;
}

export const SYSTEM_DESIGN_RUBRIC: RubricDimension[] = [
  { id: 'requirements', label: 'Requirement understanding', prompt: 'Did you separate functional requirements, non-functional requirements, and non-goals?' },
  { id: 'architecture', label: 'Architecture correctness', prompt: 'Do the main components match the required workflows?' },
  { id: 'scalability', label: 'Scalability', prompt: 'Can the design grow with traffic without a single obvious bottleneck?' },
  { id: 'reliability', label: 'Reliability', prompt: 'What happens when a dependency, replica, or region fails?' },
  { id: 'consistency', label: 'Data consistency', prompt: 'Which operations need strong consistency, and which can be eventual?' },
  { id: 'security', label: 'Security', prompt: 'How are authentication, authorization, and abuse controls handled?' },
  { id: 'performance', label: 'Performance', prompt: 'Where do latency and storage estimates come from?' },
  { id: 'tradeoffs', label: 'Trade-off reasoning', prompt: 'Did you explain why one approach is preferred over a plausible alternative?' },
  { id: 'failures', label: 'Failure handling', prompt: 'Did you cover retries, idempotency, timeouts, and degraded modes?' },
  { id: 'communication', label: 'Communication', prompt: 'Can another engineer follow the design without guessing missing pieces?' },
];

export function scoreSystemDesignSelfAssessment(selfScores: Record<string, number>): {
  average: number | null;
  scoredCount: number;
  note: string;
} {
  const values = SYSTEM_DESIGN_RUBRIC.map((item) => selfScores[item.id]).filter(
    (value): value is number => typeof value === 'number' && value >= 1 && value <= 5,
  );
  if (values.length === 0) {
    return {
      average: null,
      scoredCount: 0,
      note: 'No rubric scores yet. Open-ended architecture work is not auto-graded as a single correct answer.',
    };
  }
  const average = Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
  return {
    average,
    scoredCount: values.length,
    note: 'These scores are your own rubric review. The platform does not claim automated judgment of every architecture decision.',
  };
}

export function submissionHasSubstance(submission: Pick<SystemDesignSubmission, 'requirements' | 'architecture' | 'tradeoffs'>): boolean {
  return (
    submission.requirements.trim().length >= 20 &&
    submission.architecture.trim().length >= 20 &&
    submission.tradeoffs.trim().length >= 20
  );
}
