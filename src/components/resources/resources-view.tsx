import clsx from 'clsx';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { CURRICULUM_GLOSSARY } from '@/data/curriculum/glossary';
import { RESOURCE_LIBRARY } from '@/data/curriculum/resources';
import { ROADMAP_RESOURCES_PART24 } from '@/data/roadmap/sections-part3';
import { useLearning } from '@/state/learning-store';

interface UnifiedResource {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  kind: string;
  official: boolean;
  description: string;
}

const ALL_RESOURCES: UnifiedResource[] = [
  ...ROADMAP_RESOURCES_PART24.map((r) => ({
    id: r.id,
    title: r.title,
    subtitle: r.category === 'official' ? 'Official documentation / standard' : 'Third-party educational resource',
    url: r.url,
    kind: r.kind,
    official: r.category === 'official',
    description: r.description,
  })),
  ...RESOURCE_LIBRARY.filter(
    (r) =>
      !ROADMAP_RESOURCES_PART24.some(
        (p) => p.url.replace(/\/$/, '') === r.url.replace(/\/$/, ''),
      ),
  ).map((r) => ({
    id: r.id,
    title: r.title,
    subtitle: `${r.authorOrOrg} · ${r.domain}`,
    url: r.url,
    kind: r.kind,
    official: r.kind === 'doc' || r.kind === 'rfc' || r.kind === 'standard',
    description: r.description,
  })),
];

export function ResourcesView({
  onOpenLesson,
  onOpenDevelopers,
}: {
  onOpenLesson?: (lessonId: string) => void;
  onOpenDevelopers?: () => void;
}) {
  const { savedResources, toggleSavedResource } = useLearning();
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'official' | 'third-party' | 'saved'>('all');
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const glossaryItems = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return CURRICULUM_GLOSSARY;
    return CURRICULUM_GLOSSARY.filter((entry) =>
      `${entry.term} ${entry.definition} ${entry.explanation} ${entry.related.join(' ')}`.toLowerCase().includes(q),
    );
  }, [glossaryQuery]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_RESOURCES.filter((res) => {
      if (sourceFilter === 'saved' && !savedResources.includes(res.id)) return false;
      if (sourceFilter === 'official' && !res.official) return false;
      if (sourceFilter === 'third-party' && res.official) return false;
      if (q && !`${res.title} ${res.subtitle} ${res.description} ${res.kind}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [query, savedResources, sourceFilter]);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Learning resources & references
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[68ch]">
              Combines all Part 24 roadmap links with seminal papers and RFCs. Official documentation and third-party resources are clearly distinguished.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {onOpenDevelopers ? (
              <Button variant="secondary" size="sm" onClick={onOpenDevelopers}>
                Developer platform
              </Button>
            ) : null}
            <Badge tone="neutral" className="font-mono-tabular">
              {savedResources.length} saved · {ALL_RESOURCES.length} total
            </Badge>
          </div>
        </header>

        <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Curriculum glossary</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Shared engineering terms linked to published lessons. Domain glossaries remain available in their own views.
              </p>
            </div>
            <Input
              aria-label="Search curriculum glossary"
              placeholder="Search latency, idempotency, sharding…"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              className="sm:max-w-xs"
            />
          </div>
          {glossaryItems.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--text-muted)]">No glossary terms match that search.</p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {glossaryItems.map((entry) => (
                <article key={entry.term} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">{entry.term}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{entry.definition}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">{entry.explanation}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">Example: {entry.example}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {entry.lessonIds.map((lessonId) => (
                      <button
                        key={lessonId}
                        type="button"
                        onClick={() => onOpenLesson?.(lessonId)}
                        className="rounded border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono-tabular text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        {lessonId}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <Input
              aria-label="Search resources"
              placeholder="Search books, RFCs, papers, roadmaps, official docs…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {([
              ['all', 'All'],
              ['official', 'Official'],
              ['third-party', 'Third-party'],
              ['saved', 'Saved'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSourceFilter(id)}
                className={clsx(
                  'pressable h-9 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
                  sourceFilter === id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            {sourceFilter === 'saved'
              ? 'No saved resources yet. Bookmark any book, paper, or RFC to revisit it here.'
              : 'No resources match that search.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {items.map((res) => {
              const saved = savedResources.includes(res.id);
              return (
                <div
                  key={res.id}
                  className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={res.official ? 'ok' : 'accent'}>
                          {res.official ? 'Official' : 'Third-party'}
                        </Badge>
                        <Badge tone="neutral" className="uppercase">{res.kind}</Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0"
                        onClick={() => toggleSavedResource(res.id)}
                        aria-label={saved ? `Unsave ${res.title}` : `Save ${res.title}`}
                      >
                        <Bookmark className={clsx('h-3.5 w-3.5', saved && 'fill-current text-[var(--accent)]')} />
                      </Button>
                    </div>
                    <h2 className="mt-2 text-sm font-semibold text-[var(--text-primary)] leading-snug">
                      {res.title}
                    </h2>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{res.subtitle}</div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {res.description}
                    </p>
                  </div>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 self-start text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    <span>Open external resource</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
