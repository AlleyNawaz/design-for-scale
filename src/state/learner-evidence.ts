import type { LearnerEvidence } from '@/domain/learning/types';
import type { LessonProgress } from '@/state/learning-store';

export interface LearningStoreSnapshot {
  progress: Record<string, LessonProgress>;
  quizAttemptLog: LearnerEvidence['quizAttempts'];
  completedExercises: string[];
  activityLog: LearnerEvidence['activityLog'];
  learningGoals: LearnerEvidence['goals'];
  revisionMarks: LearnerEvidence['revisionMarks'];
  qualifyingActivityDays: string[];
  learnerPreferences: LearnerEvidence['preferences'];
  studySessions: LearnerEvidence['studySessions'];
  activeStructuredPathId: string;
}

export function learnerEvidenceFromStore(state: LearningStoreSnapshot): LearnerEvidence {
  return {
    progress: state.progress,
    quizAttempts: state.quizAttemptLog,
    completedExercises: state.completedExercises,
    activityLog: state.activityLog,
    goals: state.learningGoals,
    revisionMarks: state.revisionMarks,
    qualifyingDays: state.qualifyingActivityDays,
    preferences: state.learnerPreferences,
    studySessions: state.studySessions,
    activeStructuredPathId: state.activeStructuredPathId,
  };
}
