import clsx from 'clsx';
import { ArrowRight, BookOpen, CheckCircle2, LayoutGrid } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getDeepCaseByCatalogNumber, type DeepCaseStudy } from '@/data/case-studies-deep';
import { CASE_STUDY_CATALOG_40 } from '@/data/roadmap/sections-part3';
import type { CaseStudyCatalogItem } from '@/data/roadmap/types';
import { useLearning } from '@/state/learning-store';
import { CaseStudyReader } from './case-study-reader';

const LEVELS: Array<'all' | CaseStudyCatalogItem['level']> = [
  'all',
  'beginner',
  'intermediate',
  'advanced',
  'extended',
];

export function CaseStudyCatalog({
  onLoadPreset,
}: {
  onLoadPreset: (presetId: string) => void;
}) {
  const { completedCaseStudies, toggleCaseStudyDone } = useLearning();
  const [level, setLevel] = useState<'all' | CaseStudyCatalogItem['level']>('all');
  const [readingStudy, setReadingStudy] = useState<DeepCaseStudy | null>(null);

  if (readingStudy) {
    return (
      <CaseStudyReader
        study={readingStudy}
        onBack={() => setReadingStudy(null)}
        onLoadPreset={onLoadPreset}
      />
    );
  }

  const items = CASE_STUDY_CATALOG_40.filter((c) => level === 'all' || c.level === level);
  const playgroundCompletedCount = CASE_STUDY_CATALOG_40.filter((item) => {
    const deepStudy = getDeepCaseByCatalogNumber(item.number);
    return (
      completedCaseStudies.includes(item.id) ||
      (deepStudy ? completedCaseStudies.includes(deepStudy.id) : false)
    );
  }).length;

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-5 p-4 md:p-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              All 40 system design problems
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-[66ch]">
              Complete practice catalog from Section 25. Systems with an interactive blueprint launch directly into the Topology Canvas & Rubric evaluator.
            </p>
          </div>
          <Badge tone="ok" className="font-mono-tabular self-start sm:self-auto">
            {playgroundCompletedCount} / {CASE_STUDY_CATALOG_40.length} completed
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLevel(l)}
              className={clsx(
                'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium capitalize cursor-pointer',
                level === l
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
              )}
            >
              {l === 'extended' ? 'Extended (17–40)' : l}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((item) => {
            const deepStudy = getDeepCaseByCatalogNumber(item.number);
            const done =
              completedCaseStudies.includes(item.id) ||
              (deepStudy ? completedCaseStudies.includes(deepStudy.id) : false);
            return (
              <div
                key={item.id}
                className={clsx(
                  'flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border p-4',
                  done
                    ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]',
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-[var(--accent)]">
                        #{item.number}
                      </span>
                      <Badge tone="neutral" className="capitalize">{item.level}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCaseStudyDone(item.id)}
                      aria-label={`Mark ${item.title} completed`}
                      className="cursor-pointer shrink-0"
                    >
                      <CheckCircle2
                        className={clsx(
                          'h-4 w-4',
                          done ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)] opacity-45',
                        )}
                      />
                    </button>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.focus.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10.5px] text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {deepStudy ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setReadingStudy(deepStudy)}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Deep guide</span>
                    </Button>
                  ) : null}
                  {item.presetId ? (
                    <Button
                      variant={deepStudy ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => onLoadPreset(item.presetId!)}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      <span>Open canvas</span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  ) : !deepStudy ? (
                    <span className="text-[11px] text-[var(--text-muted)]">
                      Catalog prompt — design on canvas or track completion
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
