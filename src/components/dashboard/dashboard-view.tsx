import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FlaskConical,
  Flame,
  NotebookPen,
  Play,
} from 'lucide-react';
import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProgressRing } from '@/components/ui/progress-ring';
import { ALL_LESSONS, getLessonById } from '@/data/curriculum/lessons';
import { LAB_CATALOG, LEARNING_PATHS } from '@/data/curriculum/paths';
import { DEEP_CASE_STUDIES } from '@/data/case-studies-deep';
import type { LabId } from '@/data/curriculum/types';
import { runContentAudit } from '@/domain/content-audit';
import { useLearning } from '@/state/learning-store';

export function DashboardView({
  onOpenLesson,
  onOpenLab,
  onNavigate,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onNavigate: (route: 'curriculum' | 'labs' | 'playground' | 'interviews' | 'resources' | 'notes') => void;
}) {
  const {
    progress,
    activePathId,
    setActivePath,
    dailyGoalMinutes,
    studyMinutesToday,
    streakDays,
    bookmarks,
    notes,
    topicNotes,
    completedLabs,
    completedCaseStudies,
    missedInterviewIds,
    practicedInterviews,
    completedCount,
    weakLessonIds,
    recommendedLessonId,
    recentLessonIds,
  } = useLearning();

  const audit = useMemo(() => runContentAudit(), []);
  const activePath = LEARNING_PATHS.find((p) => p.id === activePathId) ?? LEARNING_PATHS[0];
  const pathDone = activePath.lessonIds.filter((id) => progress[id]?.completed).length;
  const pathPct = activePath.lessonIds.length > 0 ? (pathDone / activePath.lessonIds.length) * 100 : 0;
  const dailyPct = Math.min(100, (studyMinutesToday / Math.max(1, dailyGoalMinutes)) * 100);
  const recommendedLesson = getLessonById(recommendedLessonId) ?? ALL_LESSONS[0];
  const noteCount =
    Object.values(notes).filter((text) => text.trim().length > 0).length +
    Object.values(topicNotes).filter((text) => text.trim().length > 0).length;

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Learning dashboard
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              Progress updates strictly from completed lessons, knowledge-check quizzes, and interview practice saved in this browser.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge tone="neutral" className="font-mono-tabular">
              <Flame className="h-3 w-3 text-[var(--status-warn)]" />
              {streakDays} {streakDays === 1 ? 'day' : 'days'} streak
            </Badge>
            <Badge tone="accent" className="font-mono-tabular">
              {completedCount}/{ALL_LESSONS.length} lessons
            </Badge>
          </div>
        </header>

        {/* Top row: Recommended Next Action + Daily Goal */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4">
          <section className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--accent-border)] bg-[var(--bg-surface)] p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={weakLessonIds.length > 0 ? 'warn' : 'accent'}>
                  {weakLessonIds.length > 0 ? 'Recommended review' : 'Up next in path'}
                </Badge>
                <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                  {recommendedLesson.estimatedMinutes} min · {recommendedLesson.difficulty}
                </span>
              </div>
              <h2 className="mt-2.5 text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {recommendedLesson.title}
              </h2>
              <p className="mt-1 max-w-[65ch] text-[13px] leading-relaxed text-[var(--text-secondary)]">
                {weakLessonIds.length > 0
                  ? `Your previous quiz score on this concept fell below 80%. Re-read the failure scenarios and retake the check.`
                  : recommendedLesson.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="sm" onClick={() => onOpenLesson(recommendedLesson.id)}>
                <Play className="h-3.5 w-3.5" />
                <span>{weakLessonIds.length > 0 ? 'Review concept' : 'Continue lesson'}</span>
              </Button>
              {recommendedLesson.labId ? (
                <Button variant="secondary" size="sm" onClick={() => onOpenLab(recommendedLesson.labId!)}>
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Open paired lab</span>
                </Button>
              ) : null}
            </div>
          </section>

          <section className="flex items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <div className="min-w-0">
              <div className="text-xs font-medium text-[var(--text-muted)]">Daily learning goal</div>
              <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {studyMinutesToday} / {dailyGoalMinutes}m
              </div>
              <div className="mt-2 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                <span>{completedLabs.length}/{LAB_CATALOG.length} labs · {completedCaseStudies.length} cases done</span>
                <span>{practicedInterviews.length} mock {practicedInterviews.length === 1 ? 'prompt' : 'prompts'} · {missedInterviewIds.length} to revise</span>
                <span>{noteCount} saved {noteCount === 1 ? 'note' : 'notes'}</span>
              </div>
            </div>
            <ProgressRing value={dailyPct} size={64} stroke={5} label="Daily goal progress" />
          </section>
        </div>

        {/* Active Learning Path */}
        <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Active learning path
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {activePath.summary}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <select
                aria-label="Select learning path"
                value={activePathId}
                onChange={(e) => setActivePath(e.target.value)}
                className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              >
                {LEARNING_PATHS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <ProgressRing value={pathPct} size={42} stroke={4} label="Path completion" />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
            {activePath.lessonIds.map((id) => {
              const lesson = getLessonById(id);
              if (!lesson) return null;
              const p = progress[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onOpenLesson(id)}
                  className="pressable flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-left cursor-pointer hover-border"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2
                      className={
                        p?.completed
                          ? 'h-4 w-4 shrink-0 text-[var(--status-ok)]'
                          : 'h-4 w-4 shrink-0 text-[var(--border-strong)]'
                      }
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                        {lesson.title}
                      </div>
                      <div className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                        {lesson.estimatedMinutes}m
                        {p?.bestQuizPct !== null && p?.bestQuizPct !== undefined
                          ? ` · Best quiz ${Math.round(p.bestQuizPct)}%`
                          : ''}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom 3-column insight grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Weak Topics */}
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <AlertTriangle className="h-3.5 w-3.5 text-[var(--status-warn)]" />
              <span>Weak topics</span>
            </div>
            {weakLessonIds.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                No weak topics flagged yet. Take lesson knowledge checks to measure real understanding.
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-1.5">
                {weakLessonIds.map((id) => {
                  const l = getLessonById(id);
                  if (!l) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onOpenLesson(id)}
                      className="pressable flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] px-2.5 py-2 text-left text-xs cursor-pointer"
                    >
                      <span className="truncate font-medium text-[var(--text-primary)]">{l.title}</span>
                      <span className="font-mono-tabular text-[var(--status-warn)] shrink-0">
                        {Math.round(progress[id]?.bestQuizPct ?? 0)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Bookmarks */}
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <Bookmark className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Bookmarked lessons</span>
            </div>
            {bookmarks.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                Bookmark lessons while reading to keep key reference material one click away.
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-1.5">
                {bookmarks.map((id) => {
                  const l = getLessonById(id);
                  if (!l) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onOpenLesson(id)}
                      className="pressable flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-left text-xs cursor-pointer hover-border"
                    >
                      <span className="truncate text-[var(--text-primary)]">{l.title}</span>
                      <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recently Studied / Quick Jump */}
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <NotebookPen className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
              <span>{recentLessonIds.length > 0 ? 'Recently studied' : 'Quick jump'}</span>
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
              {recentLessonIds.length > 0
                ? recentLessonIds.map((id) => {
                    const l = getLessonById(id);
                    if (!l) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpenLesson(id)}
                        className="pressable flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-left text-xs cursor-pointer hover-border"
                      >
                        <span className="truncate text-[var(--text-primary)]">{l.title}</span>
                        <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                      </button>
                    );
                  })
                : LAB_CATALOG.slice(0, 3).map((lab) => (
                    <button
                      key={lab.id}
                      type="button"
                      onClick={() => onOpenLab(lab.id)}
                      className="pressable flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 text-left text-xs cursor-pointer hover-border"
                    >
                      <span className="truncate text-[var(--text-primary)]">{lab.title}</span>
                      <ArrowRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                    </button>
                  ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              <button type="button" onClick={() => onNavigate('curriculum')} className="text-[var(--accent)] cursor-pointer hover:underline">
                Curriculum
              </button>
              <button type="button" onClick={() => onNavigate('labs')} className="text-[var(--accent)] cursor-pointer hover:underline">
                Labs
              </button>
              <button type="button" onClick={() => onNavigate('notes')} className="text-[var(--accent)] cursor-pointer hover:underline">
                Notes
              </button>
              <button type="button" onClick={() => onNavigate('interviews')} className="text-[var(--accent)] cursor-pointer hover:underline">
                Interviews
              </button>
            </div>
          </section>
        </div>

        {/* Live honest content coverage audit (no fake stats) */}
        <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="text-xs font-semibold text-[var(--text-primary)]">
              Verified platform content inventory
            </h2>
            <Badge tone={audit.issues.length === 0 ? 'ok' : 'warn'} className="font-mono-tabular">
              {audit.issues.length === 0 ? 'All published lessons audited' : `${audit.issues.length} lessons pending items`}
            </Badge>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs font-mono-tabular">
            {[
              ['Deep lessons', `${audit.lessonsByStatus.published}`],
              ['Quiz items', `${audit.totalQuizQuestions}`],
              ['Exercises', `${audit.totalExercises}`],
              ['Interactive labs', `${audit.labsTotal}`],
              ['Deep case guides', `${DEEP_CASE_STUDIES.length} / ${audit.catalogCaseStudies}`],
              ['Roadmap topics', `${audit.roadmapTopics.toLocaleString()}`],
            ].map(([label, val]) => (
              <div key={label} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
                <div className="font-sans text-[10.5px] text-[var(--text-muted)]">{label}</div>
                <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">{val}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
