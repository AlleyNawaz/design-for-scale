import clsx from 'clsx';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { getLessonById } from '@/data/curriculum/lessons';
import type { LabId } from '@/data/curriculum/types';
import {
  ALL_ROADMAP_TOPICS,
  getRoadmapSectionByNumber,
  ROADMAP_TOPIC_MAP,
} from '@/data/roadmap';
import type { TopicProgressStatus } from '@/data/roadmap/types';
import { useLearning } from '@/state/learning-store';

export function TopicDetailView({
  topicId,
  onBack,
  onSelectTopic,
  onOpenLesson,
  onOpenLab,
  onOpenAssistant,
}: {
  topicId: string;
  onBack: () => void;
  onSelectTopic: (topicId: string) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
  onOpenAssistant: () => void;
}) {
  const {
    topicStatuses,
    topicBookmarks,
    difficultTopics,
    topicNotes,
    setTopicStatus,
    toggleTopicBookmark,
    toggleDifficultTopic,
    saveTopicNote,
  } = useLearning();

  const topic = ROADMAP_TOPIC_MAP[topicId] ?? ALL_ROADMAP_TOPICS[0];
  const section = getRoadmapSectionByNumber(topic.sectionNumber);
  const idx = ALL_ROADMAP_TOPICS.findIndex((t) => t.id === topic.id);
  const prevTopic = idx > 0 ? ALL_ROADMAP_TOPICS[idx - 1] : null;
  const nextTopic = idx < ALL_ROADMAP_TOPICS.length - 1 ? ALL_ROADMAP_TOPICS[idx + 1] : null;

  const status: TopicProgressStatus = topicStatuses[topic.id] ?? 'not_started';
  const bookmarked = topicBookmarks.includes(topic.id);
  const isDifficult = difficultTopics.includes(topic.id);
  const note = topicNotes[topic.id] ?? '';
  const pairedLesson = getLessonById(topic.lessonId);

  const siblings = ALL_ROADMAP_TOPICS.filter(
    (t) =>
      t.sectionNumber === topic.sectionNumber &&
      t.subsectionTitle === topic.subsectionTitle &&
      t.id !== topic.id,
  ).slice(0, 8);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[920px] flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer hover-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to roadmap</span>
          </button>
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            Section {topic.sectionNumber} / 27
          </span>
        </div>

        <header className="border-b border-[var(--border-subtle)] pb-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span>{section?.part}</span>
            <span aria-hidden="true">·</span>
            <span>{topic.subsectionTitle}</span>
          </div>
          <h1 className="text-[24px] md:text-[30px] font-semibold tracking-[-0.025em] leading-tight text-[var(--text-primary)]">
            {topic.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral" className="capitalize">{topic.difficulty}</Badge>
            {pairedLesson ? (
              <Badge tone="ok">Deep 13-part lesson linked</Badge>
            ) : (
              <Badge tone="warn">Roadmap syllabus entry</Badge>
            )}
            {section?.estimatedHours ? (
              <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                Section est. ~{section.estimatedHours}h
              </span>
            ) : null}
          </div>

          {/* Interactive status, bookmark, difficult controls */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5" role="group" aria-label="Topic status">
              {([
                ['not_started', 'Not started'],
                ['in_progress', 'In progress'],
                ['completed', 'Completed'],
              ] as Array<[TopicProgressStatus, string]>).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTopicStatus(topic.id, val)}
                  className={clsx(
                    'pressable h-7 rounded-[5px] px-2.5 text-xs font-medium cursor-pointer whitespace-nowrap',
                    status === val
                      ? val === 'completed'
                        ? 'bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                      : 'text-[var(--text-secondary)] hover-text',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <Button variant="secondary" size="sm" onClick={() => toggleTopicBookmark(topic.id)}>
              <Bookmark className={clsx('h-3.5 w-3.5', bookmarked && 'fill-current text-[var(--accent)]')} />
              <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </Button>

            <Button variant="secondary" size="sm" onClick={() => toggleDifficultTopic(topic.id)}>
              <AlertCircle className={clsx('h-3.5 w-3.5', isDifficult && 'text-[var(--status-warn)]')} />
              <span>{isDifficult ? 'Difficult' : 'Mark difficult'}</span>
            </Button>

            <Button variant="ghost" size="sm" onClick={onOpenAssistant}>
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Ask tutor</span>
            </Button>
          </div>
        </header>

        {/* Paired full lesson or honest syllabus notice */}
        {pairedLesson ? (
          <section className="rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[var(--accent)]">
                Related 13-part deep lesson
              </div>
              <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                {pairedLesson.title}
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {pairedLesson.summary}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Button variant="primary" size="sm" onClick={() => onOpenLesson(pairedLesson.id)}>
                <BookOpen className="h-3.5 w-3.5" />
                <span>Open full lesson</span>
              </Button>
              {topic.labId ? (
                <Button variant="secondary" size="sm" onClick={() => onOpenLab(topic.labId!)}>
                  <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                  <span>Open lab</span>
                </Button>
              ) : null}
            </div>
          </section>
        ) : (
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Structured roadmap entry
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              This topic is preserved from <strong>Section {topic.sectionNumber}: {section?.title}</strong>. A dedicated standalone 13-part lesson has not been authored for this entry yet—use your study notes, status tracker, and Study Tutor below while working through the recommended level (Understand → Implement → Architect).
            </p>
            {section?.summary ? (
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                <strong>Section scope:</strong> {section.summary}
              </p>
            ) : null}
          </section>
        )}

        {/* Section interview questions */}
        {section && section.interviewQuestions.length > 0 ? (
          <section className="flex flex-col gap-2.5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Interview questions for Section {section.number}
            </h2>
            <ul className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {section.interviewQuestions.map((q) => (
                <li key={q} className="px-4 py-2.5 text-xs text-[var(--text-secondary)]">
                  {q}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Personal notes */}
        <section className="flex flex-col gap-2">
          <label htmlFor="topic-notes" className="text-sm font-semibold text-[var(--text-primary)]">
            Personal notes
          </label>
          <Textarea
            id="topic-notes"
            rows={4}
            value={note}
            onChange={(e) => saveTopicNote(topic.id, e.target.value)}
            placeholder="Write your mental model, failure modes, examples, or follow-up links (saved locally)…"
          />
        </section>

        {/* Related topics in subsection */}
        {siblings.length > 0 ? (
          <section className="flex flex-col gap-2.5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Related concepts in {topic.subsectionTitle}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {siblings.map((sib) => {
                const sibDone = topicStatuses[sib.id] === 'completed';
                return (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => onSelectTopic(sib.id)}
                    className="pressable inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] cursor-pointer hover-border hover-text"
                  >
                    {sibDone ? <CheckCircle2 className="h-3 w-3 text-[var(--status-ok)]" /> : null}
                    <span>{sib.title}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Previous / Next navigation */}
        <nav
          aria-label="Topic pagination"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5"
        >
          {prevTopic ? (
            <Button variant="secondary" size="sm" onClick={() => onSelectTopic(prevTopic.id)}>
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="truncate max-w-[240px]">{prevTopic.title}</span>
            </Button>
          ) : (
            <span />
          )}
          {nextTopic ? (
            <Button variant="primary" size="sm" onClick={() => onSelectTopic(nextTopic.id)}>
              <span className="truncate max-w-[240px]">{nextTopic.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : null}
        </nav>
      </div>
    </div>
  );
}
