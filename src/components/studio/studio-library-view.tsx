import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { PUBLISHED_STUDIO_PROJECTS } from '@/data/studio-projects';
import {
  STUDIO_CATEGORIES,
  filterStudioProjects,
  type StudioLibraryFilters,
} from '@/domain/studio-project';
import { loadStudioProgress, studioStatusLabel } from '@/domain/studio-progress';

const EMPTY_FILTERS: StudioLibraryFilters = {
  query: '',
  category: 'all',
  difficulty: 'all',
  technology: 'all',
  projectType: 'all',
  maxHours: 'all',
  skill: 'all',
  prerequisite: 'all',
};

export function StudioLibraryView({ onOpenProject }: { onOpenProject: (projectId: string) => void }) {
  const [filters, setFilters] = useState<StudioLibraryFilters>(EMPTY_FILTERS);
  const technologies = useMemo(
    () => [...new Set(PUBLISHED_STUDIO_PROJECTS.flatMap((project) => project.technologies))].sort(),
    [],
  );
  const skills = useMemo(
    () => [...new Set(PUBLISHED_STUDIO_PROJECTS.flatMap((project) => project.requiredSkills))].sort(),
    [],
  );
  const prerequisites = useMemo(
    () => [...new Set(PUBLISHED_STUDIO_PROJECTS.flatMap((project) => project.prerequisites))].sort(),
    [],
  );
  const [statusFilter, setStatusFilter] = useState('all');
  const results = filterStudioProjects(PUBLISHED_STUDIO_PROJECTS, filters).filter((project) => {
    if (statusFilter === 'all') return true;
    return loadStudioProgress(project.id).status === statusFilter;
  });
  const update = (patch: Partial<StudioLibraryFilters>) => setFilters((prev) => ({ ...prev, ...patch }));

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Project Studio
          </h1>
          <p className="mt-1 max-w-[72ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            Build local engineering projects with specifications, architecture notes, phases, and acceptance tests.
            The platform shows the instructions. You write and run the code on your machine.
          </p>
          <p className="mt-2 max-w-[72ch] text-xs text-[var(--text-muted)]">
            Progress stays in this browser under the existing projects store. There is no account sync.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs md:col-span-2 lg:col-span-3">
            <span className="font-medium text-[var(--text-primary)]">Search projects</span>
            <Input
              value={filters.query}
              onChange={(event) => update({ query: event.target.value })}
              placeholder="Search title, skill, or technology"
              aria-label="Search studio projects"
            />
          </label>
          <FilterSelect label="Category" value={filters.category} onChange={(category) => update({ category })} options={STUDIO_CATEGORIES} />
          <FilterSelect
            label="Difficulty"
            value={filters.difficulty}
            onChange={(difficulty) => update({ difficulty })}
            options={['Beginner', 'Intermediate', 'Advanced', 'Expert']}
          />
          <FilterSelect label="Technology" value={filters.technology} onChange={(technology) => update({ technology })} options={technologies} />
          <FilterSelect
            label="Project type"
            value={filters.projectType}
            onChange={(projectType) => update({ projectType })}
            options={['service', 'library', 'simulation', 'pipeline']}
          />
          <FilterSelect
            label="Estimated effort"
            value={filters.maxHours}
            onChange={(maxHours) => update({ maxHours })}
            options={['16', '20', '24', '32']}
            labels={{ '16': 'Up to 16 hours', '20': 'Up to 20 hours', '24': 'Up to 24 hours', '32': 'Up to 32 hours' }}
          />
          <FilterSelect label="Required skill" value={filters.skill} onChange={(skill) => update({ skill })} options={skills} />
          <FilterSelect
            label="Prerequisite lesson"
            value={filters.prerequisite}
            onChange={(prerequisite) => update({ prerequisite })}
            options={prerequisites}
          />
          <FilterSelect
            label="Local status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={['started', 'in_progress', 'completed', 'submitted_for_review', 'revisited']}
            labels={{
              started: 'Started',
              in_progress: 'In progress',
              completed: 'Completed',
              submitted_for_review: 'Submitted for review',
              revisited: 'Revisited',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--text-muted)]" aria-live="polite">
            {results.length} published {results.length === 1 ? 'project' : 'projects'}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilters(EMPTY_FILTERS);
              setStatusFilter('all');
            }}
          >
            Clear filters
          </Button>
        </div>

        {results.length === 0 ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">No projects match these filters</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Clear one filter or search for a skill such as idempotency, lease, or constraint.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {results.map((project) => {
              const progress = loadStudioProgress(project.id);
              return (
                <li key={project.id}>
                  <article className="flex h-full flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">{project.difficulty}</Badge>
                      <Badge tone="neutral">{project.category}</Badge>
                      {progress.status !== 'not_started' ? (
                        <Badge tone="ok">{studioStatusLabel(progress.status)}</Badge>
                      ) : null}
                    </div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">{project.title}</h2>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{project.shortDescription}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {project.estimatedHours} hours · {project.technologies.join(', ')} · {project.phases.length} phases
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Prerequisites: {project.prerequisites.join(', ')}
                    </p>
                    <Button variant="primary" size="sm" className="self-start" onClick={() => onOpenProject(project.id)}>
                      Open project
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
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm text-[var(--text-primary)]"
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
