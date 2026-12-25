import clsx from 'clsx';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { CURRICULUM_DOMAINS } from '@/data/curriculum/domains';
import { ALL_LESSONS } from '@/data/curriculum/lessons';
import { LEARNING_PATHS } from '@/data/curriculum/paths';
import type { ContentStatus, Difficulty, LabId } from '@/data/curriculum/types';
import { useLearning } from '@/state/learning-store';

export function CurriculumView({
  onOpenLesson,
  onOpenLab,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
}) {
  const { progress, activePathId, setActivePath, completedCount } = useLearning();
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'all' | Difficulty>('all');
  const [status, setStatus] = useState<'all' | ContentStatus>('all');
  const [domainFilter, setDomainFilter] = useState<string>('all');

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRICULUM_DOMAINS.filter((d) => domainFilter === 'all' || d.id === domainFilter)
      .map((domain) => {
        const modules = domain.modules
          .map((mod) => ({
            ...mod,
            topics: mod.topics.filter((topic) => {
              if (difficulty !== 'all' && topic.difficulty !== difficulty) return false;
              if (status !== 'all' && topic.status !== status) return false;
              if (
                q &&
                !`${topic.title} ${topic.summary} ${topic.tags.join(' ')}`
                  .toLowerCase()
                  .includes(q)
              ) {
                return false;
              }
              return true;
            }),
          }))
          .filter((mod) => mod.topics.length > 0);
        return { ...domain, modules };
      })
      .filter((d) => d.modules.length > 0);
  }, [difficulty, domainFilter, query, status]);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Curriculum explorer
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[66ch]">
              Hierarchical Domain → Module → Topic map. Live lessons include full 13-part instruction, code, failure modes, quizzes, and references; future modules are transparently marked as Syllabus.
            </p>
          </div>
          <Badge tone="accent" className="font-mono-tabular self-start sm:self-auto">
            {completedCount} / {ALL_LESSONS.length} completed
          </Badge>
        </header>

        {/* Learning Paths horizontal strip */}
        <section className="flex flex-col gap-2.5">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            Learning paths
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {LEARNING_PATHS.map((path) => {
              const active = path.id === activePathId;
              const done = path.lessonIds.filter((id) => progress[id]?.completed).length;
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => setActivePath(path.id)}
                  className={clsx(
                    'pressable flex w-[230px] shrink-0 flex-col gap-1.5 rounded-[var(--radius-md)] border p-3 text-left cursor-pointer',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover-border',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                      {path.title}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-snug text-[var(--text-secondary)]">
                    {path.summary}
                  </p>
                  <div className="mt-auto pt-1 flex items-center justify-between text-[10px] font-mono-tabular text-[var(--text-muted)]">
                    <span className="capitalize">{path.level}</span>
                    <span>
                      {done}/{path.lessonIds.length} done
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <Input
              aria-label="Search curriculum topics"
              placeholder="Search topics, tags, concepts (e.g. B-Tree, Raft, HTTP/3)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>

          <select
            aria-label="Filter by domain"
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">All domains</option>
            {CURRICULUM_DOMAINS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'all' | Difficulty)}
            className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'all' | ContentStatus)}
            className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="all">All topics</option>
            <option value="published">Live lessons only</option>
            <option value="planned">Syllabus planned</option>
          </select>
        </div>

        {/* Domain List */}
        {filteredDomains.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            No topics match those filters.
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {filteredDomains.map((domain) => (
              <section key={domain.id} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                  <div>
                    <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                      {domain.title}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">{domain.summary}</p>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    {domain.levelRange}
                  </span>
                </div>

                {domain.modules.map((mod) => (
                  <div key={mod.id} className="flex flex-col divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                    {mod.topics.map((topic) => {
                      const done = topic.lessonId ? progress[topic.lessonId]?.completed : false;
                      const isLive = topic.status === 'published' && Boolean(topic.lessonId);
                      return (
                        <div
                          key={topic.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="mt-0.5 shrink-0">
                              {done ? (
                                <CheckCircle2 className="h-4 w-4 text-[var(--status-ok)]" />
                              ) : isLive ? (
                                <BookOpen className="h-4 w-4 text-[var(--accent)]" />
                              ) : (
                                <BookOpen className="h-4 w-4 text-[var(--text-muted)] opacity-50" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-medium text-[var(--text-primary)]">
                                  {topic.title}
                                </span>
                                <Badge tone="neutral" className="capitalize">
                                  {topic.difficulty}
                                </Badge>
                                <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                                  {topic.estimatedMinutes}m
                                </span>
                                {!isLive ? <Badge tone="warn">Syllabus</Badge> : null}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] max-w-[68ch]">
                                {topic.summary}
                              </p>
                              {topic.prerequisites.length > 0 ? (
                                <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                                  Prerequisites: {topic.prerequisites.join(', ')}
                                </div>
                              ) : null}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                            {topic.labId ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => onOpenLab(topic.labId!)}
                              >
                                <FlaskConical className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                                <span>Lab</span>
                              </Button>
                            ) : null}
                            {isLive ? (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => onOpenLesson(topic.lessonId!)}
                              >
                                <span>{done ? 'Review' : 'Read'}</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
