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

const STORAGE_KEY = 'dfs-learning-v1';

const LessonProgressSchema = z.object({
  lessonId: z.string(),
  completed: z.boolean(),
  bestQuizPct: z.number().min(0).max(100).nullable(),
  attempts: z.number().int().min(0),
  lastViewedAt: z.string(),
  completedAt: z.string().nullable(),
});

const LearningStateSchema = z.object({
  progress: z.record(z.string(), LessonProgressSchema),
  activePathId: z.string(),
  dailyGoalMinutes: z.number().int().min(5).max(240),
  studyMinutesToday: z.number().int().min(0),
  studyDays: z.array(z.string()),
  bookmarks: z.array(z.string()),
  savedResources: z.array(z.string()),
  notes: z.record(z.string(), z.string()),
  practicedInterviews: z.array(z.string()),
});

export type LessonProgress = z.infer<typeof LessonProgressSchema>;
type PersistedLearning = z.infer<typeof LearningStateSchema>;

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_STATE: PersistedLearning = {
  progress: {},
  activePathId: LEARNING_PATHS[0].id,
  dailyGoalMinutes: 25,
  studyMinutesToday: 0,
  studyDays: [],
  bookmarks: [],
  savedResources: [],
  notes: {},
  practicedInterviews: [],
};

function loadInitial(): PersistedLearning {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = LearningStateSchema.safeParse(JSON.parse(raw));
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
  | { type: 'SET_ACTIVE_PATH'; pathId: string }
  | { type: 'SET_DAILY_GOAL'; minutes: number }
  | { type: 'TOGGLE_BOOKMARK'; lessonId: string }
  | { type: 'TOGGLE_RESOURCE'; resourceId: string }
  | { type: 'SAVE_NOTE'; lessonId: string; content: string }
  | { type: 'MARK_INTERVIEW_PRACTICED'; interviewId: string }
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
    case 'MARK_INTERVIEW_PRACTICED':
      if (state.practicedInterviews.includes(action.interviewId)) return state;
      return {
        ...state,
        studyDays: touchToday(state.studyDays),
        practicedInterviews: [...state.practicedInterviews, action.interviewId],
      };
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
  setActivePath: (pathId: string) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  toggleBookmark: (lessonId: string) => void;
  toggleSavedResource: (resourceId: string) => void;
  saveNote: (lessonId: string, content: string) => void;
  markInterviewPracticed: (interviewId: string) => void;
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

  // Genuine weak topics derived from recorded quiz accuracy (< 80%)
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
    if (pct >= 80) {
      toast.success(`Quiz passed (${Math.round(pct)}%) — mastery updated`);
    } else {
      toast(`Quiz scored ${Math.round(pct)}% — added to weak topics for review`);
    }
  }, []);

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

  const markInterviewPracticed = useCallback((interviewId: string) => {
    dispatch({ type: 'MARK_INTERVIEW_PRACTICED', interviewId });
    toast.success('Mock question logged');
  }, []);

  const resetLearning = useCallback(() => {
    dispatch({ type: 'RESET_LEARNING' });
    toast.success('Learning progress reset');
  }, []);

  const value = useMemo<LearningContextValue>(
    () => ({
      progress: state.progress,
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
      setActivePath,
      setDailyGoalMinutes,
      toggleBookmark,
      toggleSavedResource,
      saveNote,
      markInterviewPracticed,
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
      setActivePath,
      setDailyGoalMinutes,
      toggleBookmark,
      toggleSavedResource,
      saveNote,
      markInterviewPracticed,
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
