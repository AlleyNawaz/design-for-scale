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
});

export type LessonProgress = z.infer<typeof LessonProgressSchema>;
export type InterviewSessionEntry = z.infer<typeof InterviewSessionSchema>;
export type QBankAttempt = z.infer<typeof QBankAttemptSchema>;
type PersistedLearning = z.infer<typeof LearningStateSchema>;

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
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
  | { type: 'RECORD_QUIZ'; lessonId: string; pct: number; minutes: number }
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
  | { type: 'RESET_LEARNING' };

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
      return {
        ...state,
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
        studyMinutesToday: wasDone ? state.studyMinutesToday : state.studyMinutesToday + action.minutes,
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
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        studyMinutesToday: state.studyMinutesToday + action.minutes,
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
        completedExercises: exists
          ? state.completedExercises.filter((id) => id !== action.exerciseId)
          : [...state.completedExercises, action.exerciseId],
      };
    }
    case 'SET_ACTIVE_PATH':
      return { ...state, activePathId: action.pathId };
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
    case 'RESET_LEARNING':
      return DEFAULT_STATE;
    default:
      return state;
  }
}

function computeStreak(studyDays: string[]): number {
  if (studyDays.length === 0) return 0;
  const set = new Set(studyDays);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 90; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (set.has(key)) {
      streak += 1;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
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
  dailyGoalMinutes: number;
  studyMinutesToday: number;
  streakDays: number;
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
  recordQuizAttempt: (lessonId: string, pct: number) => void;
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

  const streakDays = useMemo(() => computeStreak(state.studyDays), [state.studyDays]);

  const visitLesson = useCallback((lessonId: string) => dispatch({ type: 'VISIT_LESSON', lessonId }), []);
  const markLessonCompleted = useCallback((lessonId: string, minutes = 10) => {
    dispatch({ type: 'COMPLETE_LESSON', lessonId, minutes });
    toast.success('Lesson marked complete');
  }, []);
  const recordQuizAttempt = useCallback((lessonId: string, pct: number) => {
    dispatch({ type: 'RECORD_QUIZ', lessonId, pct, minutes: 5 });
    if (pct >= 80) toast.success(`Quiz passed (${Math.round(pct)}%) — mastery updated`);
    else toast(`Quiz scored ${Math.round(pct)}% — added to weak topics for review`);
  }, []);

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
      dailyGoalMinutes: state.dailyGoalMinutes,
      studyMinutesToday: state.studyMinutesToday,
      streakDays,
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
