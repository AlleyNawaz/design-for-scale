import { BookOpen, Play } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProgressRing } from '@/components/ui/progress-ring';
import { ALL_LESSONS, getLessonById } from '@/data/curriculum/lessons';
import { LEARNING_PATHS } from '@/data/curriculum/paths';
import type { LabId } from '@/data/curriculum/types';
import { loadAllStructuredMeta } from '@/data/lessons-v2';
import { runContentAudit } from '@/domain/content-audit';
import {
  STRUCTURED_LEARNING_PATHS,
  buildCatalogFromMeta,
  calculateCourseProgress,
  calculateCurriculumProgress,
  calculateExerciseAnalytics,
  calculateGoalProgress,
  calculatePathProgress,
  calculateQuizAnalytics,
  calculateStreak,
  estimateTopicMastery,
  fallbackPublishedCatalog,
  formatTimestamp,
  getPathById,
  identifyWeakAreas,
  inferQualifyingDaysFromProgress,
  lastAccessedLesson,
  localDateKey,
  masteryDistribution,
  paginateActivity,
  publishedCatalogCourses,
  recommendNextStep,
  refreshGoalStatuses,
  todayActiveMinutes,
  validateGoalDraft,
  buildRevisionQueue,
  type CatalogLesson,
  type GoalType,
  type LearningGoal,
} from '@/domain/learning';
import { calculateAssessmentAnalytics } from '@/domain/assessment/analytics';
import { loadProjectsStore } from '@/domain/projects-portfolio';
import { PUBLISHED_STUDIO_PROJECTS } from '@/data/studio-projects';
import { studioStatusLabel, type StudioStatus } from '@/domain/studio-progress';
import { learnerEvidenceFromStore } from '@/state/learner-evidence';
import { useLearning } from '@/state/learning-store';
import { loadWorkspace } from '@/domain/knowledge/store';
import { isDue } from '@/domain/knowledge/schedule';

type DashboardTab = 'overview' | 'paths' | 'practice' | 'history';

const GOAL_TYPES: Array<{ id: GoalType; label: string }> = [
  { id: 'complete_path', label: 'Complete a learning path' },
  { id: 'complete_lessons', label: 'Complete a number of lessons' },
  { id: 'practice_course', label: 'Practice a course' },
  { id: 'complete_exercises', label: 'Mark a number of exercises done' },
  { id: 'study_days', label: 'Study on a number of days' },
];

function percentLabel(value: number): string {
  return `${Math.round(value * 10) / 10}%`;
}

export function DashboardView({
  onOpenLesson,
  onOpenLab,
  onOpenPractice,
  onOpenStudioProject,
  onNavigate,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenPractice?: (lessonId?: string) => void;
  onOpenStudioProject?: (projectId: string) => void;
  onNavigate: (route: 'curriculum' | 'labs' | 'playground' | 'interviews' | 'resources' | 'notes' | 'practice' | 'studio' | 'practices') => void;
}) {
  const learning = useLearning();
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [catalog, setCatalog] = useState<CatalogLesson[]>(() => fallbackPublishedCatalog());
  const [catalogReady, setCatalogReady] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [goalType, setGoalType] = useState<GoalType>('complete_lessons');
  const [goalTitle, setGoalTitle] = useState('Finish 5 published lessons');
  const [goalTarget, setGoalTarget] = useState(5);
  const [goalRef, setGoalRef] = useState(STRUCTURED_LEARNING_PATHS[0].id);
  const [goalError, setGoalError] = useState<string | null>(null);
  const [displayNameDraft, setDisplayNameDraft] = useState(learning.learnerPreferences.displayName ?? '');

  useEffect(() => {
    let active = true;
    loadAllStructuredMeta().then((metas) => {
      if (!active) return;
      setCatalog(buildCatalogFromMeta(metas));
      setCatalogReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const evidence = useMemo(
    () =>
      learnerEvidenceFromStore({
        progress: learning.progress,
        quizAttemptLog: learning.quizAttemptLog,
        completedExercises: learning.completedExercises,
        activityLog: learning.activityLog,
        learningGoals: refreshGoalStatuses(learning.learningGoals),
        revisionMarks: learning.revisionMarks,
        qualifyingActivityDays: learning.qualifyingActivityDays,
        learnerPreferences: learning.learnerPreferences,
        studySessions: learning.studySessions,
        activeStructuredPathId: learning.activeStructuredPathId,
      }),
    [learning],
  );

  const progress = useMemo(() => calculateCurriculumProgress(catalog, evidence.progress), [catalog, evidence.progress]);
  const courses = useMemo(
    () => calculateCourseProgress(publishedCatalogCourses(), catalog, evidence.progress),
    [catalog, evidence.progress],
  );
  const path = useMemo(
    () => calculatePathProgress(evidence.activeStructuredPathId, catalog, evidence),
    [catalog, evidence],
  );
  const recommendation = useMemo(() => recommendNextStep(catalog, evidence), [catalog, evidence]);
  const weakAreas = useMemo(() => identifyWeakAreas(catalog, evidence), [catalog, evidence]);
  const mastery = useMemo(() => estimateTopicMastery(catalog, evidence), [catalog, evidence]);
  const masteryCounts = useMemo(() => masteryDistribution(mastery), [mastery]);
  const quiz = useMemo(() => calculateQuizAnalytics(catalog, evidence), [catalog, evidence]);
  const exercises = useMemo(() => calculateExerciseAnalytics(catalog, evidence), [catalog, evidence]);
  const revision = useMemo(() => buildRevisionQueue(catalog, evidence), [catalog, evidence]);
  const lastLesson = useMemo(() => lastAccessedLesson(catalog, evidence.progress), [catalog, evidence.progress]);
  const streak = useMemo(() => {
    const days = inferQualifyingDaysFromProgress(
      evidence.qualifyingDays,
      Object.values(evidence.progress).map((record) => record.completedAt),
      evidence.quizAttempts.map((attempt) => attempt.submittedAt),
    );
    return calculateStreak(days);
  }, [evidence]);
  const history = useMemo(() => paginateActivity(evidence.activityLog, historyPage, 8), [evidence.activityLog, historyPage]);
  const activeGoals = evidence.goals.filter((goal) => goal.status === 'active' || goal.status === 'expired');
  const assessedMastery = mastery.filter((item) => item.state !== 'not_assessed');
  const displayName = learning.learnerPreferences.displayName?.trim();
  const pathDef = getPathById(evidence.activeStructuredPathId);
  const lastTitle = lastLesson ? catalog.find((lesson) => lesson.id === lastLesson.lessonId)?.title ?? lastLesson.lessonId : null;
  const todayMinutes = learning.learnerPreferences.sessionTrackingEnabled
    ? todayActiveMinutes(evidence.studySessions, localDateKey(new Date()), (iso) => localDateKey(iso))
    : null;
  const audit = useMemo(() => runContentAudit(), []);
  const startedCourses = courses.filter((course) => course.completedCount > 0 || course.inProgressCount > 0);

  const openRecommended = () => {
    if (recommendation) onOpenLesson(recommendation.lessonId);
  };

  const createGoal = () => {
    const targetRef =
      goalType === 'complete_path' ? goalRef : goalType === 'practice_course' ? goalRef : null;
    const draft = {
      type: goalType,
      title: goalTitle,
      targetValue: goalType === 'complete_path' ? 1 : goalTarget,
      targetRef,
      startDate: localDateKey(new Date()),
      targetDate: null,
    };
    const error = validateGoalDraft(draft, evidence.goals, catalog);
    if (error) {
      setGoalError(error);
      return;
    }
    const goal: LearningGoal = {
      id: `goal-${Date.now()}`,
      ...draft,
      status: 'active',
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    learning.upsertGoal(goal);
    setGoalError(null);
  };

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
                Learning dashboard
              </h1>
              <p className="mt-1 max-w-[68ch] text-[13px] text-[var(--text-secondary)]">
                {displayName ? `${displayName}, here is where your learning stands.` : 'Here is where your learning stands.'}{' '}
                Progress uses published lessons and records saved in this browser. Lesson completion is not treated as mastery.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent" className="font-mono-tabular">
                {progress.completedCount}/{progress.publishedCount} published lessons
              </Badge>
              {streak.current > 0 ? (
                <Badge tone="neutral" className="font-mono-tabular">
                  {streak.current} day streak
                </Badge>
              ) : null}
            </div>
          </div>
          <div role="tablist" aria-label="Dashboard sections" className="flex flex-wrap gap-1.5">
            {(
              [
                ['overview', 'Overview'],
                ['paths', 'Paths and goals'],
                ['practice', 'Practice and revision'],
                ['history', 'History'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`pressable h-8 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium cursor-pointer ${
                  tab === id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover-surface hover-text'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        {tab === 'overview' ? (
          <>
            <section className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--bg-surface)] p-5">
              <div>
                <Badge tone={recommendation?.kind === 'review_weak_topic' ? 'warn' : 'accent'}>
                  {recommendation ? recommendation.actionLabel : 'Start learning'}
                </Badge>
                <h2 className="mt-2.5 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  {recommendation?.title ?? 'Open the first published lesson'}
                </h2>
                <p className="mt-1 max-w-[68ch] text-[13px] leading-relaxed text-[var(--text-secondary)]">
                  {recommendation?.reason ?? 'No learning records yet. Start with a published lesson.'}
                </p>
                {recommendation ? (
                  <p className="mt-2 max-w-[68ch] text-[12px] leading-relaxed text-[var(--text-muted)]">
                    Evidence: {recommendation.evidence} You will gain: {recommendation.gain}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="primary" size="sm" onClick={openRecommended} disabled={!recommendation}>
                  <Play className="h-3.5 w-3.5" />
                  <span>{recommendation?.actionLabel ?? 'Start lesson'}</span>
                </Button>
                {lastLesson && lastLesson.lessonId !== recommendation?.lessonId ? (
                  <Button variant="secondary" size="sm" onClick={() => onOpenLesson(lastLesson.lessonId)}>
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Resume last lesson</span>
                  </Button>
                ) : null}
              </div>
            </section>

            <StudioProgressCard onOpenStudioProject={onOpenStudioProject} onNavigate={onNavigate} />
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Knowledge workspace</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Private notes, bookmarks, and revision cards stay in this browser. Due cards are counted only from reviews you have scheduled.
              </p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Due revision cards: {loadWorkspace().schedules.filter((schedule) => isDue(schedule, new Date().toISOString())).length}
              </p>
              <Button className="mt-3" variant="secondary" size="sm" onClick={() => onNavigate('notes')}>
                Open knowledge workspace
              </Button>
            </section>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Professional practices</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Practice Git, review, API contracts, debugging, and release decisions. Simulations stay educational and do not change a real repository.
              </p>
              <Button className="mt-3" variant="secondary" size="sm" onClick={() => onNavigate('practices')}>
                Open professional practices
              </Button>
            </section>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Continue learning</h2>
                {lastLesson ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-[13px] text-[var(--text-secondary)]">
                      Last opened: <span className="font-medium text-[var(--text-primary)]">{lastTitle}</span>
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {lastLesson.completed ? 'Marked complete' : 'In progress'} · {formatTimestamp(lastLesson.lastViewedAt)}
                    </p>
                    <Button variant="secondary" size="sm" className="self-start" onClick={() => onOpenLesson(lastLesson.lessonId)}>
                      Resume this lesson
                    </Button>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                    No lesson has been opened in this browser yet. Public lessons stay available without an account.
                  </p>
                )}
              </section>

              <section className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">Published curriculum</h2>
                  <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                    {percentLabel(progress.percent)}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {progress.completedCount} completed, {progress.inProgressCount} in progress, {progress.notStartedCount} not started.
                    Unpublished lessons are excluded.
                  </p>
                </div>
                <ProgressRing value={progress.percent} size={64} stroke={5} label="Published curriculum progress" />
              </section>
            </div>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">{path.title}</h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{pathDef.objective}</p>
                </div>
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  Active path
                  <select
                    aria-label="Select structured learning path"
                    value={evidence.activeStructuredPathId}
                    onChange={(event) => learning.setActiveStructuredPath(event.target.value)}
                    className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {STRUCTURED_LEARNING_PATHS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="mt-3 text-xs text-[var(--text-secondary)]">
                {path.completedCount} of {path.publishedLessonIds.length} published path lessons completed ({percentLabel(path.percent)}).
              </p>
              {path.unmetPrerequisiteCourseIds.length > 0 ? (
                <p className="mt-2 text-xs text-[var(--status-warn)]">
                  Prerequisite courses still open: {path.unmetPrerequisiteCourseIds.join(', ')}.
                </p>
              ) : null}
              {path.nextLessonId ? (
                <Button variant="secondary" size="sm" className="mt-3" onClick={() => onOpenLesson(path.nextLessonId!)}>
                  Open next path lesson
                </Button>
              ) : (
                <p className="mt-3 text-xs text-[var(--text-muted)]">Every published lesson on this path is complete.</p>
              )}
            </section>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Topics that need attention</h2>
                {weakAreas.length === 0 ? (
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                    No weak topics are flagged. A topic is listed only after a quiz attempt scores below 80%. Untried topics are not treated as weak.
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {weakAreas.slice(0, 5).map((area) => (
                      <li key={area.lessonId}>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(area.lessonId)}
                          className="pressable flex w-full flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-left cursor-pointer hover-border"
                        >
                          <span className="text-[13px] font-medium text-[var(--text-primary)]">{area.title}</span>
                          <span className="text-xs text-[var(--text-secondary)]">{area.reason}</span>
                          <span className="text-[11px] text-[var(--text-muted)]">{area.evidence}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent activity</h2>
                {history.total === 0 ? (
                  <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                    No activity has been recorded yet. Opening, completing, and checking lessons will appear here.
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {history.items.slice(0, 5).map((event) => (
                      <li key={event.id} className="text-xs text-[var(--text-secondary)]">
                        <span className="font-medium text-[var(--text-primary)]">{event.label}</span>
                        <span className="block text-[11px] text-[var(--text-muted)]">{formatTimestamp(event.at)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        ) : null}

        {tab === 'paths' ? (
          <>
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Structured learning paths</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Paths use published courses only. `CRS-37` and `CRS-38` stay unpublished and are not offered.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {STRUCTURED_LEARNING_PATHS.map((item) => {
                  const itemProgress = calculatePathProgress(item.id, catalog, evidence);
                  return (
                    <article key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13px] font-medium text-[var(--text-primary)]">{item.title}</h3>
                        <span className="font-mono-tabular text-xs text-[var(--text-muted)]">{percentLabel(itemProgress.percent)}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{item.objective}</p>
                      {item.requiredKnowledge?.[0] ? (
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                          Required first: {item.requiredKnowledge[0]}
                        </p>
                      ) : null}
                      {item.completionCriteria ? (
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">{item.completionCriteria}</p>
                      ) : null}
                      <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                        {itemProgress.completedCount}/{itemProgress.publishedLessonIds.length} lessons · {item.audience}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant={evidence.activeStructuredPathId === item.id ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => learning.setActiveStructuredPath(item.id)}
                        >
                          {evidence.activeStructuredPathId === item.id ? 'Active path' : 'Use this path'}
                        </Button>
                        {itemProgress.nextLessonId ? (
                          <Button variant="ghost" size="sm" onClick={() => onOpenLesson(itemProgress.nextLessonId!)}>
                            Resume
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Learning goals</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Goals are measured from actual completion, exercise marks, or qualifying study days.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                <label className="text-xs text-[var(--text-secondary)]">
                  Goal type
                  <select
                    aria-label="Goal type"
                    value={goalType}
                    onChange={(event) => {
                      const next = event.target.value as GoalType;
                      setGoalType(next);
                      setGoalRef(next === 'practice_course' ? 'CRS-01' : STRUCTURED_LEARNING_PATHS[0].id);
                    }}
                    className="mt-1 h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                  >
                    {GOAL_TYPES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-[var(--text-secondary)]">
                  Goal name
                  <input
                    aria-label="Goal name"
                    value={goalTitle}
                    onChange={(event) => setGoalTitle(event.target.value)}
                    className="mt-1 h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                  />
                </label>
                {goalType !== 'complete_path' ? (
                  <label className="text-xs text-[var(--text-secondary)]">
                    Target
                    <input
                      aria-label="Goal target"
                      type="number"
                      min={1}
                      value={goalTarget}
                      onChange={(event) => setGoalTarget(Number(event.target.value))}
                      className="mt-1 h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                    />
                  </label>
                ) : (
                  <label className="text-xs text-[var(--text-secondary)]">
                    Path
                    <select
                      aria-label="Goal path"
                      value={goalRef}
                      onChange={(event) => setGoalRef(event.target.value)}
                      className="mt-1 h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                    >
                      {STRUCTURED_LEARNING_PATHS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {goalType === 'practice_course' ? (
                  <label className="text-xs text-[var(--text-secondary)]">
                    Course
                    <select
                      aria-label="Goal course"
                      value={goalRef}
                      onChange={(event) => setGoalRef(event.target.value)}
                      className="mt-1 h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                    >
                      {publishedCatalogCourses().map((course) => (
                        <option key={course.courseId} value={course.courseId}>
                          {course.courseId}: {course.title}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
              </div>
              {goalError ? <p className="mt-2 text-xs text-[var(--status-danger)]">{goalError}</p> : null}
              <Button variant="primary" size="sm" className="mt-3" onClick={createGoal}>
                Save goal
              </Button>
              <div className="mt-4 flex flex-col gap-2">
                {activeGoals.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No active goals yet.</p>
                ) : (
                  activeGoals.map((goal) => {
                    const goalProgress = calculateGoalProgress(goal, catalog, evidence);
                    return (
                      <div key={goal.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-[13px] font-medium text-[var(--text-primary)]">{goal.title}</div>
                            <div className="text-xs text-[var(--text-secondary)]">{goalProgress.summary}</div>
                          </div>
                          <Badge tone={goal.status === 'expired' ? 'warn' : 'neutral'}>{goal.status}</Badge>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {goal.status === 'active' && goalProgress.percent >= 100 ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                learning.updateGoal(goal.id, {
                                  status: 'completed',
                                  completedAt: new Date().toISOString(),
                                })
                              }
                            >
                              Mark complete
                            </Button>
                          ) : null}
                          <Button variant="ghost" size="sm" onClick={() => learning.removeGoal(goal.id)}>
                            Remove
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </>
        ) : null}

        {tab === 'practice' ? (
          <>
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Practice hub</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                Open lesson practice, adaptive questions, mistake review, coding traces, and design labs. Quiz completion is not mastery.
              </p>
              <div className="mt-3">
                <Button variant="primary" size="sm" onClick={() => (onOpenPractice ? onOpenPractice() : onNavigate('practice'))}>
                  Open practice
                </Button>
              </div>
            </section>
            {learning.learnerPreferences.showAnalytics ? (
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Assessment analytics</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  {calculateAssessmentAnalytics(learning.assessmentAttempts, learning.questionOutcomes).note}
                </p>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs md:grid-cols-4">
                  <div>
                    <dt className="text-[var(--text-muted)]">Scored practice attempts</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                      {learning.assessmentAttempts.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Question accuracy</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                      {calculateAssessmentAnalytics(learning.assessmentAttempts, learning.questionOutcomes).accuracy ?? 'None yet'}
                      {calculateAssessmentAnalytics(learning.assessmentAttempts, learning.questionOutcomes).accuracy !== null ? '%' : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Repeated mistakes</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                      {calculateAssessmentAnalytics(learning.assessmentAttempts, learning.questionOutcomes).repeatedMistakeCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Hints used</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                      {calculateAssessmentAnalytics(learning.assessmentAttempts, learning.questionOutcomes).hintUsageCount}
                    </dd>
                  </div>
                </dl>
              </section>
            ) : null}
            {learning.learnerPreferences.showAnalytics ? (
              <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Quiz and exercise evidence</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{quiz.confidenceNote}</p>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs md:grid-cols-4">
                  <div>
                    <dt className="text-[var(--text-muted)]">Quiz attempts</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">{quiz.attemptCount}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Lessons checked</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">{quiz.lessonCount}</dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Average latest score</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                      {quiz.averageLatestPct === null ? 'None yet' : `${quiz.averageLatestPct}%`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Exercises marked done</dt>
                    <dd className="font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">{exercises.markedCompleteCount}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-[var(--text-secondary)]">{exercises.note}</p>
                {quiz.recentAttempts.length > 0 ? (
                  <ul className="mt-3 flex flex-col gap-1.5">
                    {quiz.recentAttempts.map((attempt) => (
                      <li key={attempt.id} className="flex items-center justify-between gap-2 text-xs">
                        <button type="button" className="cursor-pointer text-left text-[var(--accent)] hover:underline" onClick={() => onOpenLesson(attempt.lessonId)}>
                          {catalog.find((lesson) => lesson.id === attempt.lessonId)?.title ?? attempt.lessonId}
                        </button>
                        <span className="font-mono-tabular text-[var(--text-muted)]">
                          {Math.round(attempt.scorePct)}%{attempt.reconstructed ? ' · reconstructed best score' : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Topic mastery</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                Mastery uses quiz and exercise evidence. A completed lesson with no quiz stays not assessed. One successful quiz stays developing with low confidence.
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Not assessed {masteryCounts.not_assessed} · Needs practice {masteryCounts.needs_practice} · Developing {masteryCounts.developing} · Proficient {masteryCounts.proficient} · Strong {masteryCounts.strong}
              </p>
              {assessedMastery.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--text-muted)]">No assessed topics yet.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {assessedMastery.slice(0, 8).map((item) => (
                    <li key={item.lessonId}>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(item.lessonId)}
                        className="pressable flex w-full items-start justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-left cursor-pointer hover-border"
                      >
                        <span>
                          <span className="block text-[13px] font-medium text-[var(--text-primary)]">{item.title}</span>
                          <span className="block text-xs text-[var(--text-secondary)]">{item.explanation}</span>
                        </span>
                        <Badge tone={item.state === 'needs_practice' ? 'warn' : 'neutral'}>
                          {item.state.replace('_', ' ')} · {item.confidence}
                        </Badge>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Revision queue</h2>
              {revision.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--text-muted)]">
                  The revision queue fills from weak quiz evidence, unfinished exercises on completed lessons, and older completions. Nothing is due yet.
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {revision.slice(0, 8).map((item) => (
                    <li key={`${item.source}-${item.lessonId}`} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                      <div className="text-[13px] font-medium text-[var(--text-primary)]">{item.title}</div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.reason}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button variant="secondary" size="sm" onClick={() => onOpenLesson(item.lessonId)}>
                          Open lesson
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => learning.markRevision(item.lessonId)}>
                          {item.reviewedAt ? 'Reviewed' : 'Mark reviewed'}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Subject progress</h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Each bar is completed published lessons divided by published lessons in that course.
              </p>
              {(startedCourses.length > 0 ? startedCourses : courses.slice(0, 8)).map((course) => (
                <div key={course.courseId} className="mt-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--text-primary)]">{course.title}</span>
                    <span className="font-mono-tabular text-[var(--text-muted)]">
                      {course.completedCount}/{course.publishedCount}
                    </span>
                  </div>
                  <div
                    className="mt-1 h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(course.percent)}
                    aria-label={`${course.title} progress`}
                  >
                    <div className="h-full bg-[var(--accent-secondary)]" style={{ width: `${course.percent}%` }} />
                  </div>
                </div>
              ))}
              <p className="mt-3 text-xs text-[var(--text-secondary)]">
                Summary: {progress.completedCount} of {progress.publishedCount} published lessons are complete.
                {catalogReady ? '' : ' Lesson titles are still loading.'}
              </p>
            </section>
          </>
        ) : null}

        {tab === 'history' ? (
          <>
            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Learning history</h2>
              {history.total === 0 ? (
                <p className="mt-3 text-xs text-[var(--text-muted)]">No history yet. This list stays empty until you study.</p>
              ) : (
                <>
                  <ul className="mt-3 flex flex-col gap-2">
                    {history.items.map((event) => (
                      <li key={event.id} className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-2 text-xs">
                        <span>
                          <span className="block font-medium text-[var(--text-primary)]">{event.label}</span>
                          <span className="text-[var(--text-muted)]">{event.type.replace('_', ' ')}</span>
                        </span>
                        <span className="shrink-0 text-[var(--text-muted)]">{formatTimestamp(event.at)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center gap-2">
                    <Button variant="secondary" size="sm" disabled={history.page <= 1} onClick={() => setHistoryPage((page) => page - 1)}>
                      Previous
                    </Button>
                    <span className="text-xs text-[var(--text-muted)]">
                      Page {history.page} of {history.pageCount}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={history.page >= history.pageCount}
                      onClick={() => setHistoryPage((page) => page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </>
              )}
            </section>

            <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Preferences</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                These settings stay in this browser. Optional session tracking counts active lesson time only. Hidden tabs and idle periods are paused. Time on a page is not treated as understanding.
              </p>
              <label className="mt-3 block text-xs text-[var(--text-secondary)]">
                Display name
                <input
                  aria-label="Display name"
                  value={displayNameDraft}
                  onChange={(event) => setDisplayNameDraft(event.target.value)}
                  className="mt-1 h-8 w-full max-w-sm rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                />
              </label>
              <Button
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => learning.setLearnerPreferences({ displayName: displayNameDraft.trim() || null })}
              >
                Save display name
              </Button>
              <label className="mt-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={learning.learnerPreferences.sessionTrackingEnabled}
                  onChange={(event) => learning.setLearnerPreferences({ sessionTrackingEnabled: event.target.checked })}
                />
                Enable optional study session tracking
              </label>
              <label className="mt-2 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={learning.learnerPreferences.showAnalytics}
                  onChange={(event) => learning.setLearnerPreferences({ showAnalytics: event.target.checked })}
                />
                Show quiz and exercise analytics
              </label>
              {todayMinutes !== null ? (
                <p className="mt-3 text-xs text-[var(--text-secondary)]">
                  Active tracked time today: {todayMinutes} minute{todayMinutes === 1 ? '' : 's'}.
                </p>
              ) : (
                <p className="mt-3 text-xs text-[var(--text-muted)]">Session tracking is off, so no study minutes are estimated.</p>
              )}
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{streak.explanation}</p>
            </section>
          </>
        ) : null}

        <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <h2 className="text-xs font-semibold text-[var(--text-primary)]">Also available</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            The original {ALL_LESSONS.length} deep lessons remain a separate pool. {getLessonById(ALL_LESSONS[0].id)?.title} is still reachable from Curriculum.
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            <button type="button" onClick={() => onNavigate('curriculum')} className="cursor-pointer text-[var(--accent)] hover:underline">
              Curriculum
            </button>
            <button type="button" onClick={() => onNavigate('labs')} className="cursor-pointer text-[var(--accent)] hover:underline">
              Labs
            </button>
            <button type="button" onClick={() => onNavigate('notes')} className="cursor-pointer text-[var(--accent)] hover:underline">
              Knowledge workspace
            </button>
            <button type="button" onClick={() => onOpenLesson(ALL_LESSONS[0].id)} className="cursor-pointer text-[var(--accent)] hover:underline">
              Open a deep lesson
            </button>
            <button type="button" onClick={() => onOpenLab('networking')} className="cursor-pointer text-[var(--accent)] hover:underline">
              Open a lab
            </button>
          </div>
          <p className="mt-3 text-[11px] text-[var(--text-muted)]">
            Verified inventory: {audit.lessonsByStatus.published} published structured lessons, {audit.totalQuizQuestions} quiz items, {audit.totalExercises} exercises.
            Legacy path `{LEARNING_PATHS[0].title}` is unchanged.
          </p>
        </section>
      </div>
    </div>
  );
}

function StudioProgressCard({
  onOpenStudioProject,
  onNavigate,
}: {
  onOpenStudioProject?: (projectId: string) => void;
  onNavigate: (route: 'curriculum' | 'labs' | 'playground' | 'interviews' | 'resources' | 'notes' | 'practice' | 'studio' | 'practices') => void;
}) {
  const store = loadProjectsStore();
  const started = PUBLISHED_STUDIO_PROJECTS.map((project) => {
    const raw = store.studio?.[project.id] as { status?: StudioStatus } | undefined;
    return { project, status: raw?.status ?? 'not_started' };
  }).filter((item) => item.status !== 'not_started');

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Project Studio</h2>
        <Button variant="secondary" size="sm" onClick={() => onNavigate('studio')}>
          Open studio
        </Button>
      </div>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        Studio progress is stored in this browser. It is not synced to an account.
      </p>
      {started.length === 0 ? (
        <p className="mt-3 text-sm text-[var(--text-secondary)]">No studio project has been started in this browser.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {started.map(({ project, status }) => (
            <li key={project.id}>
              <button
                type="button"
                className="pressable flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-2 text-left text-sm cursor-pointer hover-surface"
                onClick={() => onOpenStudioProject?.(project.id)}
              >
                <span className="text-[var(--text-primary)]">{project.title}</span>
                <Badge tone="neutral">{studioStatusLabel(status)}</Badge>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
