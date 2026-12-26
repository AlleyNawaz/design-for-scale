import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LEARNING_PATHS } from '@/data/curriculum/paths';
import type { TopicProgressStatus } from '@/data/roadmap/types';
import { STRUCTURED_LEARNING_PATHS } from '@/domain/learning/catalog';
import { calculateStreak, inferQualifyingDaysFromProgress } from '@/domain/learning/streaks';
import { localDateKey } from '@/domain/learning/time';
import type {
  ActivityEvent,
  ActivityType,
  LearnerPreferences,
  LearningGoal,
  QuizAttemptEvidence,
  RevisionMark,
  StudySession,
} from '@/domain/learning/types';
import type {
  AssessmentAttemptRecord,
  AssessmentKind,
  AssessmentQuestion,
  AssessmentScore,
  QuestionOutcome,
  QuizSessionState,
} from '@/domain/assessment/types';
import type { SystemDesignSubmission } from '@/domain/assessment/system-design';

const STORAGE_KEY = 'dfs-learning-v2';
const LEGACY_KEY = 'dfs-learning-v1';

const LessonProgressSchema = z.object({
  lessonId: z.string(),
  completed: z.boolean(),
  bestQuizPct: z.number().min(0).max(100).nullable(),
  attempts: z.number().int().min(0),
  lastViewedAt: z.string(),
  completedAt: z.string().nullable(),
});

const TopicStatusSchema = z.enum(['not_started', 'in_progress', 'completed']);

const InterviewSessionSchema = z.object({
  id: z.string(),
  questionId: z.string(),
  mode: z.enum(['study', 'practice', 'mock', 'timed', 'revision']),
  selfScore: z.number().min(0).max(10),
  missed: z.boolean(),
  completedAt: z.string(),
});

const QBankAttemptSchema = z.object({
  status: z.enum(['mastered', 'needs_review']),
  attempts: z.number().int().min(1),
  lastAttemptAt: z.string(),
  note: z.string().optional(),
});

const QuizAttemptLogSchema = z.object({
  id: z.string(),
  lessonId: z.string(),
  scorePct: z.number().min(0).max(100),
  correctCount: z.number().int().min(0).nullable(),
  totalCount: z.number().int().min(0).nullable(),
  submittedAt: z.string(),
  reconstructed: z.boolean().default(false),
});

const ActivityEventSchema = z.object({
  id: z.string(),
  type: z.enum([
    'lesson_started',
    'lesson_completed',
    'quiz_attempted',
    'exercise_completed',
    'goal_completed',
    'topic_revised',
    'path_selected',
  ]),
  targetId: z.string(),
  label: z.string(),
  at: z.string(),
});

const LearningGoalSchema = z.object({
  id: z.string(),
  type: z.enum(['complete_path', 'complete_lessons', 'practice_course', 'complete_exercises', 'study_days']),
  title: z.string(),
  targetValue: z.number().positive(),
  targetRef: z.string().nullable(),
  startDate: z.string(),
  targetDate: z.string().nullable(),
  status: z.enum(['active', 'completed', 'expired', 'removed']),
  createdAt: z.string(),
  completedAt: z.string().nullable(),
});

const RevisionMarkSchema = z.object({
  lessonId: z.string(),
  reviewedAt: z.string(),
});

const LearnerPreferencesSchema = z.object({
  displayName: z.string().max(80).nullable().default(null),
  sessionTrackingEnabled: z.boolean().default(false),
  showAnalytics: z.boolean().default(true),
});

const StudySessionSchema = z.object({
  id: z.string(),
  lessonId: z.string().nullable(),
  startedAt: z.string(),
  endedAt: z.string().nullable(),
  activeMs: z.number().min(0),
  status: z.enum(['active', 'paused', 'ended']),
});

const LearnerAnswerSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('choice'), choiceIds: z.array(z.string()) }),
  z.object({ kind: z.literal('order'), order: z.array(z.string()) }),
  z.object({ kind: z.literal('match'), pairs: z.record(z.string(), z.string()) }),
  z.object({ kind: z.literal('text'), text: z.string() }),
  z.object({ kind: z.literal('number'), value: z.number().nullable() }),
  z.object({ kind: z.literal('empty') }),
]);

const QuizSessionStateSchema = z.object({
  assessmentId: z.string(),
  kind: z.enum(['practice', 'lesson_check', 'adaptive']),
  title: z.string(),
  questionIds: z.array(z.string()),
  answers: z.record(z.string(), LearnerAnswerSchema),
  markedForReview: z.array(z.string()),
  currentIndex: z.number().int().min(0),
  startedAt: z.string(),
  submittedAt: z.string().nullable(),
  feedbackMode: z.enum(['end', 'immediate']),
  hintCounts: z.record(z.string(), z.number()),
});

const QuestionOutcomeSchema = z.object({
  questionId: z.string(),
  lessonId: z.string().nullable(),
  topic: z.string(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  correct: z.boolean(),
  unanswered: z.boolean(),
  credit: z.number(),
  assessmentId: z.string(),
  submittedAt: z.string(),
});

const AssessmentAttemptRecordSchema = z.object({
  id: z.string(),
  assessmentId: z.string(),
  kind: z.enum(['practice', 'lesson_check', 'adaptive']),
  title: z.string(),
  scorePct: z.number(),
  correctCount: z.number(),
  totalCount: z.number(),
  unansweredCount: z.number(),
  submittedAt: z.string(),
  durationMs: z.number().nullable(),
  hintCount: z.number().int().min(0).default(0),
});

const SystemDesignSubmissionSchema = z.object({
  labId: z.string(),
  requirements: z.string(),
  estimates: z.string(),
  dataModel: z.string(),
  architecture: z.string(),
  tradeoffs: z.string(),
  failures: z.string(),
  selfScores: z.record(z.string(), z.number()),
  submittedAt: z.string(),
});

const LearningStateSchema = z.object({
  progress: z.record(z.string(), LessonProgressSchema),
  topicStatuses: z.record(z.string(), TopicStatusSchema).default({}),
  topicBookmarks: z.array(z.string()).default([]),
  difficultTopics: z.array(z.string()).default([]),
  topicNotes: z.record(z.string(), z.string()).default({}),
  masterChecklist: z.array(z.string()).default([]),
  completedCaseStudies: z.array(z.string()).default([]),
  completedLabs: z.array(z.string()).default([]),
  completedExercises: z.array(z.string()).default([]),
  missedInterviewIds: z.array(z.string()).default([]),
  interviewHistory: z.array(InterviewSessionSchema).default([]),
  qbankBookmarks: z.array(z.string()).default([]),
  qbankAttempts: z.record(z.string(), QBankAttemptSchema).default({}),
  activePathId: z.string(),
  dailyGoalMinutes: z.number().int().min(5).max(240),
  studyMinutesToday: z.number().int().min(0),
  studyDays: z.array(z.string()),
  bookmarks: z.array(z.string()),
  savedResources: z.array(z.string()),
  notes: z.record(z.string(), z.string()),
  practicedInterviews: z.array(z.string()),
  recentTopics: z.array(z.string()).default([]),
  quizAttemptLog: z.array(QuizAttemptLogSchema).default([]),
  activityLog: z.array(ActivityEventSchema).default([]),
  learningGoals: z.array(LearningGoalSchema).default([]),
  revisionMarks: z.array(RevisionMarkSchema).default([]),
  qualifyingActivityDays: z.array(z.string()).default([]),
  learnerPreferences: LearnerPreferencesSchema.default({
    displayName: null,
    sessionTrackingEnabled: false,
    showAnalytics: true,
  }),
  studySessions: z.array(StudySessionSchema).default([]),
  activeStructuredPathId: z.string().default(STRUCTURED_LEARNING_PATHS[0].id),
  quizSessions: z.record(z.string(), QuizSessionStateSchema).default({}),
  questionOutcomes: z.array(QuestionOutcomeSchema).default([]),
  assessmentAttempts: z.array(AssessmentAttemptRecordSchema).default([]),
  designLabSubmissions: z.record(z.string(), SystemDesignSubmissionSchema).default({}),
  codingDrafts: z.record(z.string(), z.string()).default({}),
  markedQuestionIds: z.array(z.string()).default([]),
});

export type LessonProgress = z.infer<typeof LessonProgressSchema>;
export type InterviewSessionEntry = z.infer<typeof InterviewSessionSchema>;
export type QBankAttempt = z.infer<typeof QBankAttemptSchema>;
type PersistedLearning = z.infer<typeof LearningStateSchema>;

function todayIsoDate(): string {
  return localDateKey(new Date());
}

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function appendActivity(
  log: ActivityEvent[],
  type: ActivityType,
  targetId: string,
  label: string,
  at: string,
): ActivityEvent[] {
  return [{ id: newId('act'), type, targetId, label, at }, ...log].slice(0, 200);
}

function touchQualifyingDay(days: string[]): string[] {
  const today = todayIsoDate();
  if (!today || days.includes(today)) return days;
  return [...days, today].slice(-120);
}

const DEFAULT_STATE: PersistedLearning = {
  progress: {},
  topicStatuses: {},
  topicBookmarks: [],
  difficultTopics: [],
  topicNotes: {},
  masterChecklist: [],
  completedCaseStudies: [],
  completedLabs: [],
  completedExercises: [],
  missedInterviewIds: [],
  interviewHistory: [],
  qbankBookmarks: [],
  qbankAttempts: {},
  activePathId: LEARNING_PATHS[0].id,
  dailyGoalMinutes: 25,
  studyMinutesToday: 0,
  studyDays: [],
  bookmarks: [],
  savedResources: [],
  notes: {},
  practicedInterviews: [],
  recentTopics: [],
  quizAttemptLog: [],
  activityLog: [],
  learningGoals: [],
  revisionMarks: [],
  qualifyingActivityDays: [],
  learnerPreferences: {
    displayName: null,
    sessionTrackingEnabled: false,
    showAnalytics: true,
  },
  studySessions: [],
  activeStructuredPathId: STRUCTURED_LEARNING_PATHS[0].id,
  quizSessions: {},
  questionOutcomes: [],
  assessmentAttempts: [],
  designLabSubmissions: {},
  codingDrafts: {},
  markedQuestionIds: [],
};

function loadInitial(): PersistedLearning {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = LearningStateSchema.safeParse(JSON.parse(rawV2));
      if (parsed.success) return parsed.data;
    }
    const rawLegacy = localStorage.getItem(LEGACY_KEY);
    if (rawLegacy) {
      const parsed = LearningStateSchema.safeParse(JSON.parse(rawLegacy));
      if (parsed.success) return parsed.data;
    }
  } catch {
    // Fallback cleanly
  }
  return DEFAULT_STATE;
}

type Action =
  | { type: 'VISIT_LESSON'; lessonId: string }
  | { type: 'COMPLETE_LESSON'; lessonId: string; minutes: number }
  | { type: 'RECORD_QUIZ'; lessonId: string; pct: number; minutes: number; correctCount: number | null; totalCount: number | null }
  | { type: 'SET_TOPIC_STATUS'; topicId: string; status: TopicProgressStatus }
  | { type: 'TOGGLE_TOPIC_BOOKMARK'; topicId: string }
  | { type: 'TOGGLE_DIFFICULT_TOPIC'; topicId: string }
  | { type: 'SAVE_TOPIC_NOTE'; topicId: string; content: string }
  | { type: 'DELETE_TOPIC_NOTE'; topicId: string }
  | { type: 'TOGGLE_MASTER_ITEM'; itemId: string }
  | { type: 'RESET_MASTER_TRACKER' }
  | { type: 'TOGGLE_CASE_STUDY_DONE'; caseId: string }
  | { type: 'TOGGLE_LAB_DONE'; labId: string }
  | { type: 'TOGGLE_EXERCISE_DONE'; exerciseId: string }
  | { type: 'SET_ACTIVE_PATH'; pathId: string }
  | { type: 'SET_DAILY_GOAL'; minutes: number }
  | { type: 'TOGGLE_BOOKMARK'; lessonId: string }
  | { type: 'TOGGLE_RESOURCE'; resourceId: string }
  | { type: 'SAVE_NOTE'; lessonId: string; content: string }
  | { type: 'DELETE_NOTE'; lessonId: string }
  | { type: 'MARK_INTERVIEW_PRACTICED'; interviewId: string }
  | { type: 'LOG_INTERVIEW_SESSION'; entry: InterviewSessionEntry }
  | { type: 'TOGGLE_QBANK_BOOKMARK'; questionId: string }
  | { type: 'RECORD_QBANK_ATTEMPT'; questionId: string; status: 'mastered' | 'needs_review' }
  | { type: 'SAVE_QBANK_NOTE'; questionId: string; note: string }
  | { type: 'RESET_LEARNING' }
  | { type: 'SET_STRUCTURED_PATH'; pathId: string }
  | { type: 'UPSERT_GOAL'; goal: LearningGoal }
  | { type: 'UPDATE_GOAL'; goalId: string; patch: Partial<Pick<LearningGoal, 'title' | 'targetValue' | 'targetDate' | 'status' | 'completedAt'>> }
  | { type: 'REMOVE_GOAL'; goalId: string }
  | { type: 'MARK_REVISION'; lessonId: string }
  | { type: 'SET_PREFERENCES'; patch: Partial<LearnerPreferences> }
  | { type: 'START_SESSION'; lessonId: string | null }
  | { type: 'TICK_SESSION'; deltaMs: number }
  | { type: 'PAUSE_SESSION' }
  | { type: 'RESUME_SESSION' }
  | { type: 'END_SESSION' }
  | { type: 'SAVE_QUIZ_SESSION'; session: QuizSessionState }
  | { type: 'CLEAR_QUIZ_SESSION'; assessmentId: string }
  | {
      type: 'RECORD_ASSESSMENT';
      attempt: AssessmentAttemptRecord;
      outcomes: QuestionOutcome[];
    }
  | { type: 'SAVE_DESIGN_LAB'; submission: SystemDesignSubmission }
  | { type: 'SAVE_CODING_DRAFT'; challengeId: string; draft: string }
  | { type: 'TOGGLE_MARKED_QUESTION'; questionId: string };

function touchToday(days: string[]): string[] {
  const today = todayIsoDate();
  if (days.includes(today)) return days;
  return [...days.slice(-60), today];
}

function reducer(state: PersistedLearning, action: Action): PersistedLearning {
  const now = new Date().toISOString();
  switch (action.type) {
    case 'VISIT_LESSON': {
      const prev = state.progress[action.lessonId];
      const firstVisit = !prev;
      return {
        ...state,
        activityLog: firstVisit
          ? appendActivity(state.activityLog, 'lesson_started', action.lessonId, `Opened ${action.lessonId}`, now)
          : state.activityLog,
        progress: {
          ...state.progress,
          [action.lessonId]: {
            lessonId: action.lessonId,
            completed: prev?.completed ?? false,
            bestQuizPct: prev?.bestQuizPct ?? null,
            attempts: prev?.attempts ?? 0,
            lastViewedAt: now,
            completedAt: prev?.completedAt ?? null,
          },
        },
      };
    }
    case 'COMPLETE_LESSON': {
      const prev = state.progress[action.lessonId];
      const wasDone = prev?.completed ?? false;
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        qualifyingActivityDays: wasDone ? state.qualifyingActivityDays : touchQualifyingDay(state.qualifyingActivityDays),
        activityLog: wasDone
          ? state.activityLog
          : appendActivity(state.activityLog, 'lesson_completed', action.lessonId, `Completed ${action.lessonId}`, now),
        progress: {
          ...state.progress,
          [action.lessonId]: {
            lessonId: action.lessonId,
            completed: true,
            bestQuizPct: prev?.bestQuizPct ?? null,
            attempts: prev?.attempts ?? 0,
            lastViewedAt: now,
            completedAt: prev?.completedAt ?? now,
          },
        },
      };
    }
    case 'RECORD_QUIZ': {
      const prev = state.progress[action.lessonId];
      const best = Math.max(prev?.bestQuizPct ?? 0, action.pct);
      const attempt: QuizAttemptEvidence = {
        id: newId('quiz'),
        lessonId: action.lessonId,
        scorePct: action.pct,
        correctCount: action.correctCount,
        totalCount: action.totalCount,
        submittedAt: now,
        reconstructed: false,
      };
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        qualifyingActivityDays: touchQualifyingDay(state.qualifyingActivityDays),
        quizAttemptLog: [attempt, ...state.quizAttemptLog].slice(0, 200),
        activityLog: appendActivity(
          state.activityLog,
          'quiz_attempted',
          action.lessonId,
          `Quiz attempt on ${action.lessonId}: ${Math.round(action.pct)}%`,
          now,
        ),
        progress: {
          ...state.progress,
          [action.lessonId]: {
            lessonId: action.lessonId,
            completed: (prev?.completed ?? false) || action.pct >= 80,
            bestQuizPct: best,
            attempts: (prev?.attempts ?? 0) + 1,
            lastViewedAt: now,
            completedAt: prev?.completedAt ?? (action.pct >= 80 ? now : null),
          },
        },
      };
    }
    case 'SET_TOPIC_STATUS': {
      const nextRecent = [
        action.topicId,
        ...state.recentTopics.filter((id) => id !== action.topicId),
      ].slice(0, 8);
      return {
        ...state,
        studyDays: action.status === 'not_started' ? state.studyDays : touchToday(state.studyDays),
        recentTopics: nextRecent,
        topicStatuses: {
          ...state.topicStatuses,
          [action.topicId]: action.status,
        },
      };
    }
    case 'TOGGLE_TOPIC_BOOKMARK': {
      const exists = state.topicBookmarks.includes(action.topicId);
      return {
        ...state,
        topicBookmarks: exists
          ? state.topicBookmarks.filter((id) => id !== action.topicId)
          : [action.topicId, ...state.topicBookmarks],
      };
    }
    case 'TOGGLE_DIFFICULT_TOPIC': {
      const exists = state.difficultTopics.includes(action.topicId);
      return {
        ...state,
        difficultTopics: exists
          ? state.difficultTopics.filter((id) => id !== action.topicId)
          : [action.topicId, ...state.difficultTopics],
      };
    }
    case 'SAVE_TOPIC_NOTE':
      return {
        ...state,
        topicNotes: {
          ...state.topicNotes,
          [action.topicId]: action.content,
        },
      };
    case 'DELETE_TOPIC_NOTE': {
      const next = { ...state.topicNotes };
      delete next[action.topicId];
      return { ...state, topicNotes: next };
    }
    case 'TOGGLE_MASTER_ITEM': {
      const exists = state.masterChecklist.includes(action.itemId);
      return {
        ...state,
        studyDays: exists ? state.studyDays : touchToday(state.studyDays),
        masterChecklist: exists
          ? state.masterChecklist.filter((id) => id !== action.itemId)
          : [...state.masterChecklist, action.itemId],
      };
    }
    case 'RESET_MASTER_TRACKER':
      return { ...state, masterChecklist: [] };
    case 'TOGGLE_CASE_STUDY_DONE': {
      const exists = state.completedCaseStudies.includes(action.caseId);
      return {
        ...state,
        studyDays: exists ? state.studyDays : touchToday(state.studyDays),
        completedCaseStudies: exists
          ? state.completedCaseStudies.filter((id) => id !== action.caseId)
          : [...state.completedCaseStudies, action.caseId],
      };
    }
    case 'TOGGLE_LAB_DONE': {
      const exists = state.completedLabs.includes(action.labId);
      return {
        ...state,
        studyDays: exists ? state.studyDays : touchToday(state.studyDays),
        studyMinutesToday: exists ? state.studyMinutesToday : state.studyMinutesToday + 10,
        completedLabs: exists
          ? state.completedLabs.filter((id) => id !== action.labId)
          : [...state.completedLabs, action.labId],
      };
    }
    case 'TOGGLE_EXERCISE_DONE': {
      const exists = state.completedExercises.includes(action.exerciseId);
      return {
        ...state,
        studyDays: exists ? state.studyDays : touchToday(state.studyDays),
        qualifyingActivityDays: exists
          ? state.qualifyingActivityDays
          : touchQualifyingDay(state.qualifyingActivityDays),
        activityLog: exists
          ? state.activityLog
          : appendActivity(
              state.activityLog,
              'exercise_completed',
              action.exerciseId,
              `Marked exercise ${action.exerciseId} done`,
              now,
            ),
        completedExercises: exists
          ? state.completedExercises.filter((id) => id !== action.exerciseId)
          : [...state.completedExercises, action.exerciseId],
      };
    }
    case 'SET_ACTIVE_PATH':
      return { ...state, activePathId: action.pathId };
    case 'SET_STRUCTURED_PATH':
      return {
        ...state,
        activeStructuredPathId: action.pathId,
        activityLog: appendActivity(state.activityLog, 'path_selected', action.pathId, `Selected path ${action.pathId}`, now),
      };
    case 'UPSERT_GOAL':
      return { ...state, learningGoals: [action.goal, ...state.learningGoals.filter((goal) => goal.id !== action.goal.id)] };
    case 'UPDATE_GOAL':
      return {
        ...state,
        learningGoals: state.learningGoals.map((goal) =>
          goal.id === action.goalId ? { ...goal, ...action.patch } : goal,
        ),
        activityLog:
          action.patch.status === 'completed'
            ? appendActivity(state.activityLog, 'goal_completed', action.goalId, `Completed goal ${action.goalId}`, now)
            : state.activityLog,
        qualifyingActivityDays:
          action.patch.status === 'completed'
            ? touchQualifyingDay(state.qualifyingActivityDays)
            : state.qualifyingActivityDays,
      };
    case 'REMOVE_GOAL':
      return {
        ...state,
        learningGoals: state.learningGoals.map((goal) =>
          goal.id === action.goalId ? { ...goal, status: 'removed' } : goal,
        ),
      };
    case 'MARK_REVISION': {
      const existing = state.revisionMarks.find((mark) => mark.lessonId === action.lessonId);
      return {
        ...state,
        qualifyingActivityDays: touchQualifyingDay(state.qualifyingActivityDays),
        revisionMarks: existing
          ? state.revisionMarks.map((mark) =>
              mark.lessonId === action.lessonId ? { ...mark, reviewedAt: now } : mark,
            )
          : [...state.revisionMarks, { lessonId: action.lessonId, reviewedAt: now }],
        activityLog: appendActivity(
          state.activityLog,
          'topic_revised',
          action.lessonId,
          `Reviewed ${action.lessonId}`,
          now,
        ),
      };
    }
    case 'SET_PREFERENCES':
      return {
        ...state,
        learnerPreferences: { ...state.learnerPreferences, ...action.patch },
      };
    case 'START_SESSION': {
      if (!state.learnerPreferences.sessionTrackingEnabled) return state;
      const ended = state.studySessions.map((session) =>
        session.status === 'ended' ? session : { ...session, status: 'ended' as const, endedAt: session.endedAt ?? now },
      );
      const session: StudySession = {
        id: newId('ses'),
        lessonId: action.lessonId,
        startedAt: now,
        endedAt: null,
        activeMs: 0,
        status: 'active',
      };
      return { ...state, studySessions: [session, ...ended].slice(0, 50) };
    }
    case 'TICK_SESSION': {
      const [current, ...rest] = state.studySessions;
      if (!current || current.status !== 'active') return state;
      return {
        ...state,
        studySessions: [{ ...current, activeMs: current.activeMs + Math.max(0, action.deltaMs) }, ...rest],
      };
    }
    case 'PAUSE_SESSION': {
      const [current, ...rest] = state.studySessions;
      if (!current || current.status !== 'active') return state;
      return { ...state, studySessions: [{ ...current, status: 'paused' }, ...rest] };
    }
    case 'RESUME_SESSION': {
      const [current, ...rest] = state.studySessions;
      if (!current || current.status !== 'paused') return state;
      return { ...state, studySessions: [{ ...current, status: 'active' }, ...rest] };
    }
    case 'END_SESSION': {
      const [current, ...rest] = state.studySessions;
      if (!current || current.status === 'ended') return state;
      return {
        ...state,
        studySessions: [{ ...current, status: 'ended', endedAt: now }, ...rest],
      };
    }
    case 'SET_DAILY_GOAL':
      return { ...state, dailyGoalMinutes: action.minutes };
    case 'TOGGLE_BOOKMARK': {
      const exists = state.bookmarks.includes(action.lessonId);
      return {
        ...state,
        bookmarks: exists
          ? state.bookmarks.filter((id) => id !== action.lessonId)
          : [action.lessonId, ...state.bookmarks],
      };
    }
    case 'TOGGLE_RESOURCE': {
      const exists = state.savedResources.includes(action.resourceId);
      return {
        ...state,
        savedResources: exists
          ? state.savedResources.filter((id) => id !== action.resourceId)
          : [action.resourceId, ...state.savedResources],
      };
    }
    case 'SAVE_NOTE':
      return {
        ...state,
        notes: {
          ...state.notes,
          [action.lessonId]: action.content,
        },
      };
    case 'DELETE_NOTE': {
      const next = { ...state.notes };
      delete next[action.lessonId];
      return { ...state, notes: next };
    }
    case 'MARK_INTERVIEW_PRACTICED':
      if (state.practicedInterviews.includes(action.interviewId)) return state;
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        practicedInterviews: [...state.practicedInterviews, action.interviewId],
      };
    case 'LOG_INTERVIEW_SESSION': {
      const practiced = state.practicedInterviews.includes(action.entry.questionId)
        ? state.practicedInterviews
        : [...state.practicedInterviews, action.entry.questionId];
      const missed = action.entry.missed
        ? Array.from(new Set([...state.missedInterviewIds, action.entry.questionId]))
        : state.missedInterviewIds.filter((id) => id !== action.entry.questionId);
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        studyMinutesToday: state.studyMinutesToday + 10,
        practicedInterviews: practiced,
        missedInterviewIds: missed,
        interviewHistory: [action.entry, ...state.interviewHistory].slice(0, 50),
      };
    }
    case 'TOGGLE_QBANK_BOOKMARK': {
      const exists = state.qbankBookmarks.includes(action.questionId);
      return {
        ...state,
        qbankBookmarks: exists
          ? state.qbankBookmarks.filter((id) => id !== action.questionId)
          : [action.questionId, ...state.qbankBookmarks],
      };
    }
    case 'RECORD_QBANK_ATTEMPT': {
      const prev = state.qbankAttempts[action.questionId];
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        studyMinutesToday: state.studyMinutesToday + 5,
        qbankAttempts: {
          ...state.qbankAttempts,
          [action.questionId]: {
            status: action.status,
            attempts: (prev?.attempts ?? 0) + 1,
            lastAttemptAt: now,
            note: prev?.note,
          },
        },
      };
    }
    case 'SAVE_QBANK_NOTE': {
      const prev = state.qbankAttempts[action.questionId];
      return {
        ...state,
        qbankAttempts: {
          ...state.qbankAttempts,
          [action.questionId]: {
            status: prev?.status ?? 'needs_review',
            attempts: prev?.attempts ?? 1,
            lastAttemptAt: prev?.lastAttemptAt ?? now,
            note: action.note,
          },
        },
      };
    }
    case 'SAVE_QUIZ_SESSION': {
      return {
        ...state,
        quizSessions: { ...state.quizSessions, [action.session.assessmentId]: action.session },
        markedQuestionIds: Array.from(new Set([...state.markedQuestionIds, ...action.session.markedForReview])),
      };
    }
    case 'CLEAR_QUIZ_SESSION': {
      const next = { ...state.quizSessions };
      delete next[action.assessmentId];
      return { ...state, quizSessions: next };
    }
    case 'RECORD_ASSESSMENT': {
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        qualifyingActivityDays: touchQualifyingDay(state.qualifyingActivityDays),
        assessmentAttempts: [action.attempt, ...state.assessmentAttempts].slice(0, 200),
        questionOutcomes: [...action.outcomes, ...state.questionOutcomes].slice(0, 1000),
        activityLog: appendActivity(
          state.activityLog,
          'quiz_attempted',
          action.attempt.assessmentId,
          `${action.attempt.title}: ${Math.round(action.attempt.scorePct)}%`,
          action.attempt.submittedAt,
        ),
      };
    }
    case 'SAVE_DESIGN_LAB': {
      return {
        ...state,
        designLabSubmissions: {
          ...state.designLabSubmissions,
          [action.submission.labId]: action.submission,
        },
      };
    }
    case 'SAVE_CODING_DRAFT': {
      return {
        ...state,
        codingDrafts: { ...state.codingDrafts, [action.challengeId]: action.draft },
      };
    }
    case 'TOGGLE_MARKED_QUESTION': {
      const exists = state.markedQuestionIds.includes(action.questionId);
      return {
        ...state,
        markedQuestionIds: exists
          ? state.markedQuestionIds.filter((id) => id !== action.questionId)
          : [action.questionId, ...state.markedQuestionIds],
      };
    }
    case 'RESET_LEARNING':
      return DEFAULT_STATE;
    default:
      return state;
  }
}


interface LearningContextValue {
  progress: Record<string, LessonProgress>;
  topicStatuses: Record<string, TopicProgressStatus>;
  topicBookmarks: string[];
  difficultTopics: string[];
  topicNotes: Record<string, string>;
  masterChecklist: string[];
  completedCaseStudies: string[];
  completedLabs: string[];
  completedExercises: string[];
  missedInterviewIds: string[];
  interviewHistory: InterviewSessionEntry[];
  qbankBookmarks: string[];
  qbankAttempts: Record<string, QBankAttempt>;
  recentTopics: string[];
  activePathId: string;
  activeStructuredPathId: string;
  dailyGoalMinutes: number;
  studyMinutesToday: number;
  streakDays: number;
  quizAttemptLog: QuizAttemptEvidence[];
  activityLog: ActivityEvent[];
  learningGoals: LearningGoal[];
  revisionMarks: RevisionMark[];
  qualifyingActivityDays: string[];
  learnerPreferences: LearnerPreferences;
  studySessions: StudySession[];
  bookmarks: string[];
  savedResources: string[];
  notes: Record<string, string>;
  practicedInterviews: string[];
  completedCount: number;
  weakLessonIds: string[];
  recommendedLessonId: string;
  recentLessonIds: string[];
  visitLesson: (lessonId: string) => void;
  markLessonCompleted: (lessonId: string, minutes?: number) => void;
  recordQuizAttempt: (
    lessonId: string,
    pct: number,
    details?: { correctCount: number; totalCount: number },
  ) => void;
  setTopicStatus: (topicId: string, status: TopicProgressStatus) => void;
  toggleTopicBookmark: (topicId: string) => void;
  toggleDifficultTopic: (topicId: string) => void;
  saveTopicNote: (topicId: string, content: string) => void;
  deleteTopicNote: (topicId: string) => void;
  toggleMasterItem: (itemId: string) => void;
  resetMasterTracker: () => void;
  toggleCaseStudyDone: (caseId: string) => void;
  toggleLabCompleted: (labId: string) => void;
  toggleExerciseCompleted: (exerciseId: string) => void;
  setActivePath: (pathId: string) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  toggleBookmark: (lessonId: string) => void;
  toggleSavedResource: (resourceId: string) => void;
  saveNote: (lessonId: string, content: string) => void;
  deleteNote: (lessonId: string) => void;
  markInterviewPracticed: (interviewId: string) => void;
  logInterviewSession: (entry: InterviewSessionEntry) => void;
  toggleQBankBookmark: (questionId: string) => void;
  recordQBankAttempt: (questionId: string, status: 'mastered' | 'needs_review') => void;
  saveQBankNote: (questionId: string, note: string) => void;
  resetLearning: () => void;
  setActiveStructuredPath: (pathId: string) => void;
  upsertGoal: (goal: LearningGoal) => void;
  updateGoal: (
    goalId: string,
    patch: Partial<Pick<LearningGoal, 'title' | 'targetValue' | 'targetDate' | 'status' | 'completedAt'>>,
  ) => void;
  removeGoal: (goalId: string) => void;
  markRevision: (lessonId: string) => void;
  setLearnerPreferences: (patch: Partial<LearnerPreferences>) => void;
  startStudySession: (lessonId: string | null) => void;
  tickStudySession: (deltaMs: number) => void;
  pauseStudySession: () => void;
  resumeStudySession: () => void;
  endStudySession: () => void;
  quizSessions: Record<string, QuizSessionState>;
  questionOutcomes: QuestionOutcome[];
  assessmentAttempts: AssessmentAttemptRecord[];
  designLabSubmissions: Record<string, SystemDesignSubmission>;
  codingDrafts: Record<string, string>;
  markedQuestionIds: string[];
  saveQuizSession: (session: QuizSessionState) => void;
  clearQuizSession: (assessmentId: string) => void;
  recordAssessmentResult: (input: {
    assessmentId: string;
    kind: AssessmentKind;
    title: string;
    score: AssessmentScore;
    questions: AssessmentQuestion[];
    startedAt: string;
    hintCount?: number;
  }) => void;
  saveDesignLabSubmission: (submission: SystemDesignSubmission) => void;
  saveCodingDraft: (challengeId: string, draft: string) => void;
  toggleMarkedQuestion: (questionId: string) => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable
    }
  }, [state]);

  const completedCount = useMemo(
    () => Object.values(state.progress).filter((p) => p.completed).length,
    [state.progress],
  );

  const weakLessonIds = useMemo(
    () =>
      Object.values(state.progress)
        .filter((p) => p.attempts > 0 && p.bestQuizPct !== null && p.bestQuizPct < 80)
        .map((p) => p.lessonId),
    [state.progress],
  );

  const recentLessonIds = useMemo(
    () =>
      Object.values(state.progress)
        .sort((a, b) => b.lastViewedAt.localeCompare(a.lastViewedAt))
        .slice(0, 4)
        .map((p) => p.lessonId),
    [state.progress],
  );

  const recommendedLessonId = useMemo(() => {
    if (weakLessonIds.length > 0) return weakLessonIds[0];
    const activePath = LEARNING_PATHS.find((p) => p.id === state.activePathId) ?? LEARNING_PATHS[0];
    const nextInPath = activePath.lessonIds.find((id) => !state.progress[id]?.completed);
    if (nextInPath) return nextInPath;
    return ALL_LESSONS.find((l) => !state.progress[l.id]?.completed)?.id ?? ALL_LESSONS[0].id;
  }, [state.activePathId, state.progress, weakLessonIds]);

  const streakDays = useMemo(() => {
    const days = inferQualifyingDaysFromProgress(
      state.qualifyingActivityDays,
      Object.values(state.progress).map((record) => record.completedAt),
      state.quizAttemptLog.map((attempt) => attempt.submittedAt),
    );
    return calculateStreak(days).current;
  }, [state.progress, state.qualifyingActivityDays, state.quizAttemptLog]);

  const visitLesson = useCallback((lessonId: string) => dispatch({ type: 'VISIT_LESSON', lessonId }), []);
  const markLessonCompleted = useCallback((lessonId: string, minutes = 10) => {
    dispatch({ type: 'COMPLETE_LESSON', lessonId, minutes });
    toast.success('Lesson marked complete');
  }, []);
  const recordQuizAttempt = useCallback(
    (lessonId: string, pct: number, details?: { correctCount: number; totalCount: number }) => {
      dispatch({
        type: 'RECORD_QUIZ',
        lessonId,
        pct,
        minutes: 5,
        correctCount: details?.correctCount ?? null,
        totalCount: details?.totalCount ?? null,
      });
      if (pct >= 80) toast.success(`Quiz recorded (${Math.round(pct)}%). Lesson completion is separate from mastery.`);
      else toast(`Quiz recorded at ${Math.round(pct)}%. This topic may need another review.`);
    },
    [],
  );

  const setTopicStatus = useCallback((topicId: string, status: TopicProgressStatus) => {
    dispatch({ type: 'SET_TOPIC_STATUS', topicId, status });
  }, []);
  const toggleTopicBookmark = useCallback(
    (topicId: string) => {
      const exists = state.topicBookmarks.includes(topicId);
      dispatch({ type: 'TOGGLE_TOPIC_BOOKMARK', topicId });
      toast(exists ? 'Topic bookmark removed' : 'Topic bookmarked');
    },
    [state.topicBookmarks],
  );
  const toggleDifficultTopic = useCallback(
    (topicId: string) => {
      const exists = state.difficultTopics.includes(topicId);
      dispatch({ type: 'TOGGLE_DIFFICULT_TOPIC', topicId });
      toast(exists ? 'Removed from difficult list' : 'Marked as difficult concept');
    },
    [state.difficultTopics],
  );
  const saveTopicNote = useCallback((topicId: string, content: string) => {
    dispatch({ type: 'SAVE_TOPIC_NOTE', topicId, content });
  }, []);
  const deleteTopicNote = useCallback((topicId: string) => {
    dispatch({ type: 'DELETE_TOPIC_NOTE', topicId });
    toast('Topic note deleted');
  }, []);
  const toggleMasterItem = useCallback((itemId: string) => {
    dispatch({ type: 'TOGGLE_MASTER_ITEM', itemId });
  }, []);
  const resetMasterTracker = useCallback(() => {
    dispatch({ type: 'RESET_MASTER_TRACKER' });
    toast('Master progress tracker reset');
  }, []);
  const toggleCaseStudyDone = useCallback((caseId: string) => {
    dispatch({ type: 'TOGGLE_CASE_STUDY_DONE', caseId });
  }, []);
  const toggleLabCompleted = useCallback((labId: string) => {
    const exists = state.completedLabs.includes(labId);
    dispatch({ type: 'TOGGLE_LAB_DONE', labId });
    toast(exists ? 'Lab marked unexplored' : 'Lab marked completed');
  }, [state.completedLabs]);
  const toggleExerciseCompleted = useCallback((exerciseId: string) => {
    const exists = state.completedExercises.includes(exerciseId);
    dispatch({ type: 'TOGGLE_EXERCISE_DONE', exerciseId });
    toast(exists ? 'Exercise unchecked' : 'Exercise marked solved');
  }, [state.completedExercises]);

  const setActivePath = useCallback((pathId: string) => {
    dispatch({ type: 'SET_ACTIVE_PATH', pathId });
    toast.success('Active learning path updated');
  }, []);
  const setDailyGoalMinutes = useCallback((minutes: number) => {
    dispatch({ type: 'SET_DAILY_GOAL', minutes });
  }, []);
  const toggleBookmark = useCallback(
    (lessonId: string) => {
      const exists = state.bookmarks.includes(lessonId);
      dispatch({ type: 'TOGGLE_BOOKMARK', lessonId });
      toast(exists ? 'Removed bookmark' : 'Bookmarked lesson');
    },
    [state.bookmarks],
  );
  const toggleSavedResource = useCallback(
    (resourceId: string) => {
      const exists = state.savedResources.includes(resourceId);
      dispatch({ type: 'TOGGLE_RESOURCE', resourceId });
      toast(exists ? 'Removed from saved resources' : 'Saved to resource library');
    },
    [state.savedResources],
  );
  const saveNote = useCallback((lessonId: string, content: string) => {
    dispatch({ type: 'SAVE_NOTE', lessonId, content });
  }, []);
  const deleteNote = useCallback((lessonId: string) => {
    dispatch({ type: 'DELETE_NOTE', lessonId });
    toast('Lesson note deleted');
  }, []);
  const markInterviewPracticed = useCallback((interviewId: string) => {
    dispatch({ type: 'MARK_INTERVIEW_PRACTICED', interviewId });
    toast.success('Interview question logged');
  }, []);
  const logInterviewSession = useCallback((entry: InterviewSessionEntry) => {
    dispatch({ type: 'LOG_INTERVIEW_SESSION', entry });
    toast.success(
      entry.missed
        ? `Logged (${entry.selfScore}/10) — added to Revision queue`
        : `Logged (${entry.selfScore}/10) — strong pass`,
    );
  }, []);
  const toggleQBankBookmark = useCallback(
    (questionId: string) => {
      const exists = state.qbankBookmarks.includes(questionId);
      dispatch({ type: 'TOGGLE_QBANK_BOOKMARK', questionId });
      toast(exists ? 'Question bookmark removed' : 'Question bookmarked');
    },
    [state.qbankBookmarks],
  );
  const recordQBankAttempt = useCallback((questionId: string, status: 'mastered' | 'needs_review') => {
    dispatch({ type: 'RECORD_QBANK_ATTEMPT', questionId, status });
    toast.success(status === 'mastered' ? 'Marked mastered' : 'Added to revision queue');
  }, []);
  const saveQBankNote = useCallback((questionId: string, note: string) => {
    dispatch({ type: 'SAVE_QBANK_NOTE', questionId, note });
  }, []);
  const resetLearning = useCallback(() => {
    dispatch({ type: 'RESET_LEARNING' });
    toast.success('Learning progress reset');
  }, []);
  const setActiveStructuredPath = useCallback((pathId: string) => {
    dispatch({ type: 'SET_STRUCTURED_PATH', pathId });
    toast.success('Learning path updated');
  }, []);
  const upsertGoal = useCallback((goal: LearningGoal) => {
    dispatch({ type: 'UPSERT_GOAL', goal });
    toast.success('Learning goal saved');
  }, []);
  const updateGoal = useCallback(
    (
      goalId: string,
      patch: Partial<Pick<LearningGoal, 'title' | 'targetValue' | 'targetDate' | 'status' | 'completedAt'>>,
    ) => {
      dispatch({ type: 'UPDATE_GOAL', goalId, patch });
    },
    [],
  );
  const removeGoal = useCallback((goalId: string) => {
    dispatch({ type: 'REMOVE_GOAL', goalId });
    toast('Learning goal removed');
  }, []);
  const markRevision = useCallback((lessonId: string) => {
    dispatch({ type: 'MARK_REVISION', lessonId });
    toast.success('Revision marked');
  }, []);
  const setLearnerPreferences = useCallback((patch: Partial<LearnerPreferences>) => {
    dispatch({ type: 'SET_PREFERENCES', patch });
  }, []);
  const startStudySession = useCallback((lessonId: string | null) => {
    dispatch({ type: 'START_SESSION', lessonId });
  }, []);
  const tickStudySession = useCallback((deltaMs: number) => {
    dispatch({ type: 'TICK_SESSION', deltaMs });
  }, []);
  const pauseStudySession = useCallback(() => {
    dispatch({ type: 'PAUSE_SESSION' });
  }, []);
  const resumeStudySession = useCallback(() => {
    dispatch({ type: 'RESUME_SESSION' });
  }, []);
  const saveQuizSession = useCallback((session: QuizSessionState) => {
    dispatch({ type: 'SAVE_QUIZ_SESSION', session });
  }, []);
  const clearQuizSession = useCallback((assessmentId: string) => {
    dispatch({ type: 'CLEAR_QUIZ_SESSION', assessmentId });
  }, []);
  const recordAssessmentResult = useCallback(
    (input: {
      assessmentId: string;
      kind: AssessmentKind;
      title: string;
      score: AssessmentScore;
      questions: AssessmentQuestion[];
      startedAt: string;
      hintCount?: number;
    }) => {
      const submittedAt = new Date().toISOString();
      const started = Date.parse(input.startedAt);
      const durationMs = Number.isFinite(started) ? Math.max(0, Date.parse(submittedAt) - started) : null;
      const attempt: AssessmentAttemptRecord = {
        id: newId('assess'),
        assessmentId: input.assessmentId,
        kind: input.kind,
        title: input.title,
        scorePct: input.score.scorePct,
        correctCount: input.score.correctCount,
        totalCount: input.score.totalQuestions,
        unansweredCount: input.score.unansweredCount,
        submittedAt,
        durationMs,
        hintCount: input.hintCount ?? 0,
      };
      const outcomes: QuestionOutcome[] = input.score.evaluations.map((evaluation) => {
        const question = input.questions.find((item) => item.id === evaluation.questionId);
        return {
          questionId: evaluation.questionId,
          lessonId: question?.lessonId ?? null,
          topic: question?.topic ?? 'Unknown topic',
          difficulty: question?.difficulty ?? 'intermediate',
          correct: evaluation.correct,
          unanswered: evaluation.unanswered,
          credit: evaluation.credit,
          assessmentId: input.assessmentId,
          submittedAt,
        };
      });
      dispatch({ type: 'RECORD_ASSESSMENT', attempt, outcomes });
      if (input.score.scorePct >= 80) toast.success(`Practice recorded (${Math.round(input.score.scorePct)}%). This is not automatic mastery.`);
      else toast(`Practice recorded at ${Math.round(input.score.scorePct)}%. Review the explanations before retrying.`);
    },
    [],
  );
  const saveDesignLabSubmission = useCallback((submission: SystemDesignSubmission) => {
    dispatch({ type: 'SAVE_DESIGN_LAB', submission });
    toast.success('Design draft saved in this browser');
  }, []);
  const saveCodingDraft = useCallback((challengeId: string, draft: string) => {
    dispatch({ type: 'SAVE_CODING_DRAFT', challengeId, draft });
  }, []);
  const toggleMarkedQuestion = useCallback((questionId: string) => {
    dispatch({ type: 'TOGGLE_MARKED_QUESTION', questionId });
  }, []);
  const endStudySession = useCallback(() => {
    dispatch({ type: 'END_SESSION' });
  }, []);

  const value = useMemo<LearningContextValue>(
    () => ({
      progress: state.progress,
      topicStatuses: state.topicStatuses,
      topicBookmarks: state.topicBookmarks,
      difficultTopics: state.difficultTopics,
      topicNotes: state.topicNotes,
      masterChecklist: state.masterChecklist,
      completedCaseStudies: state.completedCaseStudies,
      completedLabs: state.completedLabs,
      completedExercises: state.completedExercises,
      missedInterviewIds: state.missedInterviewIds,
      interviewHistory: state.interviewHistory,
      qbankBookmarks: state.qbankBookmarks,
      qbankAttempts: state.qbankAttempts,
      recentTopics: state.recentTopics,
      activePathId: state.activePathId,
      activeStructuredPathId: state.activeStructuredPathId,
      dailyGoalMinutes: state.dailyGoalMinutes,
      studyMinutesToday: state.studyMinutesToday,
      streakDays,
      quizAttemptLog: state.quizAttemptLog,
      activityLog: state.activityLog,
      learningGoals: state.learningGoals,
      revisionMarks: state.revisionMarks,
      qualifyingActivityDays: state.qualifyingActivityDays,
      learnerPreferences: state.learnerPreferences,
      studySessions: state.studySessions,
      quizSessions: state.quizSessions,
      questionOutcomes: state.questionOutcomes,
      assessmentAttempts: state.assessmentAttempts,
      designLabSubmissions: state.designLabSubmissions,
      codingDrafts: state.codingDrafts,
      markedQuestionIds: state.markedQuestionIds,
      bookmarks: state.bookmarks,
      savedResources: state.savedResources,
      notes: state.notes,
      practicedInterviews: state.practicedInterviews,
      completedCount,
      weakLessonIds,
      recommendedLessonId,
      recentLessonIds,
      visitLesson,
      markLessonCompleted,
      recordQuizAttempt,
      setTopicStatus,
      toggleTopicBookmark,
      toggleDifficultTopic,
      saveTopicNote,
      deleteTopicNote,
      toggleMasterItem,
      resetMasterTracker,
      toggleCaseStudyDone,
      toggleLabCompleted,
      toggleExerciseCompleted,
      setActivePath,
      setDailyGoalMinutes,
      toggleBookmark,
      toggleSavedResource,
      saveNote,
      deleteNote,
      markInterviewPracticed,
      logInterviewSession,
      toggleQBankBookmark,
      recordQBankAttempt,
      saveQBankNote,
      resetLearning,
      setActiveStructuredPath,
      upsertGoal,
      updateGoal,
      removeGoal,
      markRevision,
      setLearnerPreferences,
      startStudySession,
      tickStudySession,
      pauseStudySession,
      resumeStudySession,
      endStudySession,
      saveQuizSession,
      clearQuizSession,
      recordAssessmentResult,
      saveDesignLabSubmission,
      saveCodingDraft,
      toggleMarkedQuestion,
    }),
    [
      state,
      streakDays,
      completedCount,
      weakLessonIds,
      recommendedLessonId,
      recentLessonIds,
      visitLesson,
      markLessonCompleted,
      recordQuizAttempt,
      setTopicStatus,
      toggleTopicBookmark,
      toggleDifficultTopic,
      saveTopicNote,
      deleteTopicNote,
      toggleMasterItem,
      resetMasterTracker,
      toggleCaseStudyDone,
      toggleLabCompleted,
      toggleExerciseCompleted,
      setActivePath,
      setDailyGoalMinutes,
      toggleBookmark,
      toggleSavedResource,
      saveNote,
      deleteNote,
      markInterviewPracticed,
      logInterviewSession,
      toggleQBankBookmark,
      recordQBankAttempt,
      saveQBankNote,
      resetLearning,
      setActiveStructuredPath,
      upsertGoal,
      updateGoal,
      removeGoal,
      markRevision,
      setLearnerPreferences,
      startStudySession,
      tickStudySession,
      pauseStudySession,
      resumeStudySession,
      endStudySession,
      saveQuizSession,
      clearQuizSession,
      recordAssessmentResult,
      saveDesignLabSubmission,
      saveCodingDraft,
      toggleMarkedQuestion,
    ],
  );

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
