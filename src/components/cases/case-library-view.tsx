import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { PUBLISHED_ENGINEERING_CASES } from '@/data/engineering-cases';
import { STRUCTURED_LEARNING_PATHS } from '@/domain/learning/catalog';
import {
  CASE_DOMAINS,
  evidenceLabel,
  filterEngineeringCases,
  type CaseLibraryFilters,
} from '@/domain/engineering-case';
import { useLearning } from '@/state/learning-store';

const EMPTY_FILTERS: CaseLibraryFilters = {
  query: '',
  domain: 'all',
  difficulty: 'all',
  architectureType: 'all',
  concept: 'all',
  organization: 'all',
  pathId: 'all',
  maxMinutes: 'all',
};

export function CaseLibraryView({ onOpenCase }: { onOpenCase: (caseId: string) => void }) {
  const { completedCaseStudies } = useLearning();
  const [filters, setFilters] = useState<CaseLibraryFilters>(EMPTY_FILTERS);

  const architectureTypes = useMemo(
    () => [...new Set(PUBLISHED_ENGINEERING_CASES.map((study) => study.architectureType))].sort(),
    [],
  );
  const concepts = useMemo(
    () => [...new Set(PUBLISHED_ENGINEERING_CASES.flatMap((study) => study.technicalConcepts))].sort(),
    [],
  );
  const organizations = useMemo(
    () => [...new Set(PUBLISHED_ENGINEERING_CASES.map((study) => study.organization ?? 'Hypothetical'))].sort(),
    [],
  );

  const results = filterEngineeringCases(PUBLISHED_ENGINEERING_CASES, filters);
  const update = (patch: Partial<CaseLibraryFilters>) => setFilters((prev) => ({ ...prev, ...patch }));

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Engineering case studies
          </h1>
          <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            Study documented incidents, public system designs, and clearly labeled hypothetical scenarios.
            Each case explains decisions, failures, and trade-offs.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs md:col-span-2">
            <span className="font-medium text-[var(--text-primary)]">Search cases</span>
            <Input
              value={filters.query}
              onChange={(event) => update({ query: event.target.value })}
              placeholder="Search title, concept, or organization"
              aria-label="Search engineering case studies"
            />
          </label>
          <FilterSelect label="Domain" value={filters.domain} onChange={(domain) => update({ domain })} options={CASE_DOMAINS} />
          <FilterSelect
            label="Difficulty"
            value={filters.difficulty}
            onChange={(difficulty) => update({ difficulty })}
            options={['beginner', 'intermediate', 'advanced']}
          />
          <FilterSelect
            label="Architecture type"
            value={filters.architectureType}
            onChange={(architectureType) => update({ architectureType })}
            options={architectureTypes}
          />
          <FilterSelect label="Concept" value={filters.concept} onChange={(concept) => update({ concept })} options={concepts} />
          <FilterSelect
            label="Organization"
            value={filters.organization}
            onChange={(organization) => update({ organization })}
            options={organizations}
          />
          <FilterSelect
            label="Learning path"
            value={filters.pathId}
            onChange={(pathId) => update({ pathId })}
            options={STRUCTURED_LEARNING_PATHS.map((path) => path.id)}
            labels={Object.fromEntries(STRUCTURED_LEARNING_PATHS.map((path) => [path.id, path.title]))}
          />
          <FilterSelect
            label="Reading time"
            value={filters.maxMinutes}
            onChange={(maxMinutes) => update({ maxMinutes })}
            options={['16', '20', '25']}
            labels={{ '16': 'Up to 16 min', '20': 'Up to 20 min', '25': 'Up to 25 min' }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--text-muted)]" aria-live="polite">
            {results.length} published {results.length === 1 ? 'case' : 'cases'}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
            Clear filters
          </Button>
        </div>

        {results.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">No cases match these filters</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Clear one filter or search for a concept such as replication, idempotency, or incident.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {results.map((study) => {
              const done = completedCaseStudies.includes(study.id);
              return (
                <li key={study.id}>
                  <article className="flex h-full flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={study.evidenceClass === 'hypothetical_scenario' ? 'warn' : 'accent'}>
                        {evidenceLabel(study.evidenceClass)}
                      </Badge>
                      <Badge tone="neutral" className="capitalize">
                        {study.difficulty}
                      </Badge>
                      {done ? <Badge tone="ok">Studied</Badge> : null}
                    </div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">{study.title}</h2>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{study.shortDescription}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {study.domain} · {study.estimatedReadingMinutes} min · {study.organization ?? 'Hypothetical scenario'}
                    </p>
                    <Button variant="primary" size="sm" className="self-start" onClick={() => onOpenCase(study.id)}>
                      Open case study
                    </Button>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  labels,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  labels?: Record<string, string>;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="font-medium text-[var(--text-primary)]">{label}</span>
      <select
        className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm text-[var(--text-primary)]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
      >
        <option value="all">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
    </label>
  );
}
