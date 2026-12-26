export type MasteryState =
  | 'not_assessed'
  | 'needs_practice'
  | 'developing'
  | 'proficient'
  | 'strong';

export type MasteryConfidence = 'none' | 'low' | 'medium' | 'high';

export type GoalType =
  | 'complete_path'
  | 'complete_lessons'
  | 'practice_course'
  | 'complete_exercises'
  | 'study_days';

export type GoalStatus = 'active' | 'completed' | 'expired' | 'removed';

export type ActivityType =
  | 'lesson_started'
  | 'lesson_completed'
  | 'quiz_attempted'
  | 'exercise_completed'
  | 'goal_completed'
  | 'topic_revised'
  | 'path_selected';

export type RevisionSource =
  | 'weak_quiz'
  | 'incomplete_exercise'
  | 'stale_completion'
  | 'learner';

export interface CatalogLesson {
  id: string;
  title: string;
  courseId: string;
  courseTitle: string;
  estimatedMinutes: number;
  prerequisites: string[];
  published: boolean;
}

export interface CatalogCourse {
  courseId: string;
  title: string;
  lessonIds: string[];
  prerequisites: string[];
}

export interface LessonProgressEvidence {
  lessonId: string;
  completed: boolean;
  bestQuizPct: number | null;
  attempts: number;
  lastViewedAt: string;
  completedAt: string | null;
}

export interface QuizAttemptEvidence {
  id: string;
  lessonId: string;
  scorePct: number;
  correctCount: number | null;
  totalCount: number | null;
  submittedAt: string;
  reconstructed: boolean;
}

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  targetId: string;
  label: string;
  at: string;
}

export interface LearningGoal {
  id: string;
  type: GoalType;
  title: string;
  targetValue: number;
  targetRef: string | null;
  startDate: string;
  targetDate: string | null;
  status: GoalStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface RevisionMark {
  lessonId: string;
  reviewedAt: string;
}

export interface LearnerPreferences {
  displayName: string | null;
  sessionTrackingEnabled: boolean;
  showAnalytics: boolean;
}

export interface StudySession {
  id: string;
  lessonId: string | null;
  startedAt: string;
  endedAt: string | null;
  activeMs: number;
  status: 'active' | 'paused' | 'ended';
}

export interface LearnerEvidence {
  progress: Record<string, LessonProgressEvidence>;
  quizAttempts: QuizAttemptEvidence[];
  completedExercises: string[];
  activityLog: ActivityEvent[];
  goals: LearningGoal[];
  revisionMarks: RevisionMark[];
  qualifyingDays: string[];
  preferences: LearnerPreferences;
  studySessions: StudySession[];
  activeStructuredPathId: string;
}

export interface CurriculumProgress {
  publishedCount: number;
  completedCount: number;
  inProgressCount: number;
  notStartedCount: number;
  percent: number;
}

export interface CourseProgress {
  courseId: string;
  title: string;
  publishedCount: number;
  completedCount: number;
  inProgressCount: number;
  percent: number;
}

export interface TopicMastery {
  lessonId: string;
  title: string;
  courseId: string;
  state: MasteryState;
  confidence: MasteryConfidence;
  quizAttempts: number;
  latestScorePct: number | null;
  bestScorePct: number | null;
  exerciseCompleted: boolean;
  lastAssessedAt: string | null;
  explanation: string;
}

export interface WeakArea {
  lessonId: string;
  title: string;
  courseId: string;
  reason: string;
  evidence: string;
  suggestedAction: string;
  latestScorePct: number;
  attempts: number;
}

export interface Recommendation {
  id: string;
  kind:
    | 'continue_lesson'
    | 'complete_prerequisite'
    | 'review_weak_topic'
    | 'practice_topic'
    | 'continue_path'
    | 'explore_topic';
  lessonId: string;
  title: string;
  actionLabel: string;
  reason: string;
  evidence: string;
  gain: string;
}

export interface LearningPathDefinition {
  id: string;
  title: string;
  objective: string;
  audience: string;
  courseIds: string[];
  purpose?: string;
  requiredKnowledge?: string[];
  learningObjectives?: string[];
  checkpoints?: string[];
  expectedSkills?: string[];
  completionCriteria?: string;
}

export interface PathProgress {
  pathId: string;
  title: string;
  publishedLessonIds: string[];
  completedCount: number;
  percent: number;
  nextLessonId: string | null;
  unmetPrerequisiteCourseIds: string[];
}

export interface GoalProgress {
  goal: LearningGoal;
  currentValue: number;
  percent: number;
  measurable: boolean;
  summary: string;
}

export interface QuizAnalytics {
  attemptCount: number;
  lessonCount: number;
  averageLatestPct: number | null;
  averageBestPct: number | null;
  recentAttempts: QuizAttemptEvidence[];
  byCourse: Array<{
    courseId: string;
    title: string;
    attempts: number;
    averageLatestPct: number | null;
  }>;
  confidenceNote: string;
}

export interface ExerciseAnalytics {
  markedCompleteCount: number;
  evidenceKind: 'self_reported';
  note: string;
}

export interface RevisionItem {
  lessonId: string;
  title: string;
  source: RevisionSource;
  reason: string;
  reviewedAt: string | null;
}

export interface StreakSummary {
  current: number;
  qualifyingDays: string[];
  todayQualified: boolean;
  explanation: string;
}
