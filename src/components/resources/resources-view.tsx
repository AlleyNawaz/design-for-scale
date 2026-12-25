import clsx from 'clsx';
import { Bookmark, ExternalLink, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { RESOURCE_LIBRARY } from '@/data/curriculum/resources';
import type { ResourceEntry } from '@/data/curriculum/types';
import { useLearning } from '@/state/learning-store';

const KINDS: Array<'all' | 'saved' | ResourceEntry['kind']> = [
  'all',
  'saved',
  'book',
  'paper',
  'rfc',
  'doc',
  'blog',
  'tool',
];

export function ResourcesView() {
  const { savedResources, toggleSavedResource } = useLearning();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<'all' | 'saved' | ResourceEntry['kind']>('all');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESOURCE_LIBRARY.filter((res) => {
      if (kind === 'saved' && !savedResources.includes(res.id)) return false;
      if (kind !== 'all' && kind !== 'saved' && res.kind !== kind) return false;
      if (
        q &&
        !`${res.title} ${res.authorOrOrg} ${res.domain} ${res.description}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [kind, query, savedResources]);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Verified reference library
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[66ch]">
              Primary sources only: RFCs, seminal distributed-systems papers, official docs, and respected books. Every entry links externally.
            </p>
          </div>
          <Badge tone="neutral" className="font-mono-tabular self-start sm:self-auto">
            {savedResources.length} saved
          </Badge>
        </header>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <Input
              aria-label="Search resources"
              placeholder="Search books, RFCs, papers, docs…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {KINDS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={clsx(
                  'pressable h-9 rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium capitalize cursor-pointer',
                  kind === k
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            {kind === 'saved'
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
                        <Badge tone="accent" className="uppercase">{res.kind}</Badge>
                        <span className="text-[11px] text-[var(--text-muted)]">{res.domain}</span>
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
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">{res.authorOrOrg}</div>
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
                    <span>Open external source</span>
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
