import clsx from 'clsx';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { INTERVIEW_QUESTIONS } from '@/data/curriculum/interviews';
import type { InterviewQuestion } from '@/data/curriculum/types';
import { useLearning } from '@/state/learning-store';

const CATEGORIES = ['All', 'System Design', 'Distributed Systems', 'Database', 'Backend', 'DSA'] as const;

export function InterviewsView({
  onOpenLesson,
}: {
  onOpenLesson: (lessonId: string) => void;
}) {
  const { practicedInterviews, markInterviewPracticed } = useLearning();
  const [category, setCategory] = useState<string>('All');
  const [activeId, setActiveId] = useState<string>(INTERVIEW_QUESTIONS[0].id);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [responseDraft, setResponseDraft] = useState('');

  const filtered = INTERVIEW_QUESTIONS.filter(
    (q) => category === 'All' || q.category === category,
  );
  const active: InterviewQuestion =
    filtered.find((q) => q.id === activeId) ?? filtered[0] ?? INTERVIEW_QUESTIONS[0];

  const selectQuestion = (id: string) => {
    setActiveId(id);
    setRevealedHints(0);
    setShowFollowUps(false);
    setShowAnswer(false);
    setResponseDraft('');
  };

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Interview preparation
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[66ch]">
              Practice one open-ended prompt at a time. Draft your reasoning, unlock hints progressively, challenge yourself with follow-ups, and compare against key engineering signals.
            </p>
          </div>
          <Badge tone="accent" className="font-mono-tabular self-start sm:self-auto">
            {practicedInterviews.length} / {INTERVIEW_QUESTIONS.length} practiced
          </Badge>
        </header>

        {/* Category filters */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                const first = INTERVIEW_QUESTIONS.find(
                  (q) => cat === 'All' || q.category === cat,
                );
                if (first) selectQuestion(first.id);
              }}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
                category === cat
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-6 items-start">
          {/* Prompt list */}
          <aside className="flex flex-col gap-2">
            {filtered.map((q) => {
              const selected = q.id === active.id;
              const practiced = practicedInterviews.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQuestion(q.id)}
                  className={clsx(
                    'pressable flex flex-col gap-1.5 rounded-[var(--radius-md)] border p-3 text-left cursor-pointer',
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover-border',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      {q.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {practiced ? <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-ok)]" /> : null}
                      <Badge tone="neutral" className="capitalize">{q.difficulty}</Badge>
                    </div>
                  </div>
                  <p className="text-xs leading-snug font-medium text-[var(--text-primary)] line-clamp-2">
                    {q.prompt}
                  </p>
                </button>
              );
            })}
          </aside>

          {/* Mock Interview Stage */}
          <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 md:p-6 flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">{active.category}</Badge>
                <Badge tone="neutral" className="capitalize">{active.difficulty}</Badge>
              </div>
              <h2 className="mt-3 text-lg font-semibold leading-snug tracking-[-0.015em] text-[var(--text-primary)]">
                {active.prompt}
              </h2>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="mock-draft" className="text-xs font-medium text-[var(--text-secondary)]">
                Your structured approach (optional scratchpad)
              </label>
              <textarea
                id="mock-draft"
                rows={4}
                value={responseDraft}
                onChange={(e) => setResponseDraft(e.target.value)}
                placeholder="1. Requirements & constraints&#10;2. Rough traffic/storage math&#10;3. Core architecture & failure handling&#10;4. Trade-offs..."
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            {/* Progressive controls */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setRevealedHints((h) => Math.min(active.hints.length, h + 1))}
                disabled={revealedHints >= active.hints.length}
              >
                <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warn)]" />
                <span>
                  {revealedHints < active.hints.length
                    ? `Show hint (${revealedHints}/${active.hints.length})`
                    : 'All hints shown'}
                </span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowFollowUps((v) => !v)}
              >
                <span>{showFollowUps ? 'Hide follow-ups' : 'Ask follow-ups'}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowAnswer((v) => !v)}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{showAnswer ? 'Hide key points' : 'Reveal key points'}</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => markInterviewPracticed(active.id)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Mark practiced</span>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Reset mock state"
                onClick={() => selectQuestion(active.id)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>

            {revealedHints > 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] p-3.5">
                <div className="text-xs font-semibold text-[var(--status-warn)]">Hints</div>
                <ul className="mt-1.5 list-disc pl-5 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                  {active.hints.slice(0, revealedHints).map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {showFollowUps ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
                <div className="text-xs font-semibold text-[var(--text-primary)]">Interviewer follow-ups</div>
                <ul className="mt-1.5 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)] flex flex-col gap-1">
                  {active.followUps.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {showAnswer ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3.5">
                <div className="text-xs font-semibold text-[var(--status-ok)]">Key engineering signals</div>
                <ul className="mt-1.5 list-disc pl-5 text-xs leading-relaxed text-[var(--text-primary)] flex flex-col gap-1">
                  {active.keyPoints.map((kp, i) => (
                    <li key={i}>{kp}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {active.relatedLessonId ? (
              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <Button variant="ghost" size="sm" onClick={() => onOpenLesson(active.relatedLessonId!)}>
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Study related lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}
