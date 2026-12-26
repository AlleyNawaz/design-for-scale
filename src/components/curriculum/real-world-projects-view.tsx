import clsx from 'clsx';
import { BookOpen, Briefcase, CheckCircle2, ClipboardCheck, Eye, EyeOff, Lightbulb, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import {
  loadAllRweProjects,
  RWE_FLAGSHIP_STAGES_10,
  RWE_IMPLEMENTATION_LABS_24,
  RWE_QUESTIONS_96,
  RWE_RUBRIC_15,
  RWE_SCENARIOS_12,
  type RweProjectSpec,
} from '@/data/real-world-projects';
import {
  draftResumeBullets,
  evaluateCapstoneAssessment,
  isSafeHttpUrl,
  loadProjectsStore,
  PortfolioEntrySchema,
  saveProjectsStore,
  type PortfolioEntry,
  type ProjectsStore,
  type ProjectStatus,
} from '@/domain/projects-portfolio';

type RweTab = 'catalogue' | 'labs' | 'scenarios' | 'capstone' | 'portfolio' | 'assessment' | 'qa';

export function RealWorldProjectsView({
  onOpenLesson,
}: {
  onOpenLesson: (lessonId: string) => void;
}) {
  const [tab, setTab] = useState<RweTab>('catalogue');
  const [projects, setProjects] = useState<RweProjectSpec[]>([]);
  const [selectedId, setSelectedId] = useState('rwe-01');
  const [query, setQuery] = useState('');
  const [diffFilter, setDiffFilter] = useState<'all' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [store, setStore] = useState<ProjectsStore>(() => loadProjectsStore());
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [selectedLabId, setSelectedLabId] = useState(RWE_IMPLEMENTATION_LABS_24[0].id);

  // Portfolio Builder state
  const [pfTitle, setPfTitle] = useState('');
  const [pfSummary, setPfSummary] = useState('');
  const [pfProblem, setPfProblem] = useState('');
  const [pfTech, setPfTech] = useState('');
  const [pfRepo, setPfRepo] = useState('');
  const [pfDemo, setPfDemo] = useState('');
  const [pfTesting, setPfTesting] = useState('');
  const [pfSecurity, setPfSecurity] = useState('');
  const [pfOutcome, setPfOutcome] = useState('');
  const [pfError, setPfError] = useState<string | null>(null);

  // Assessment state
  const [assessProjectId, setAssessProjectId] = useState('rwe-24');
  const [qaPage, setQaPage] = useState(0);

  useEffect(() => {
    loadAllRweProjects().then(setProjects);
  }, []);

  const updateStore = (next: ProjectsStore) => {
    setStore(next);
    saveProjectsStore(next);
  };

  const setProjectStatus = (projectId: string, status: ProjectStatus) => {
    updateStore({ ...store, statuses: { ...store.statuses, [projectId]: status } });
  };

  const toggleCapstoneStage = (stage: number) => {
    const exists = store.capstoneStagesDone.includes(stage);
    const nextStages = exists
      ? store.capstoneStagesDone.filter((s) => s !== stage)
      : [...store.capstoneStagesDone, stage].sort((a, b) => a - b);
    updateStore({ ...store, capstoneStagesDone: nextStages });
  };

  const addPortfolioEntry = () => {
    setPfError(null);
    if (!isSafeHttpUrl(pfRepo) || !isSafeHttpUrl(pfDemo)) {
      setPfError('Repository and Demo URLs must start with http:// or https://');
      return;
    }
    const candidate: PortfolioEntry = {
      id: `pf-${Date.now().toString(36)}`,
      projectId: selectedId,
      title: pfTitle.trim(),
      summary: pfSummary.trim(),
      problemSolved: pfProblem.trim(),
      technologies: pfTech.split(',').map((t) => t.trim()).filter(Boolean),
      difficulty: 'Intermediate',
      repoUrl: pfRepo.trim(),
      demoUrl: pfDemo.trim(),
      keyDecisions: '',
      testingApproach: pfTesting.trim(),
      securityMeasures: pfSecurity.trim(),
      measuredOutcome: pfOutcome.trim(),
      lessonsLearned: '',
      visibility: 'private',
      status: 'in_progress',
      updatedAt: new Date().toISOString(),
    };
    const parsed = PortfolioEntrySchema.safeParse(candidate);
    if (!parsed.success) {
      setPfError(parsed.error.issues[0]?.message ?? 'Please fill in title (min 2 chars) and summary (min 5 chars).');
      return;
    }
    updateStore({ ...store, portfolio: [parsed.data, ...store.portfolio] });
    setPfTitle('');
    setPfSummary('');
    setPfProblem('');
    setPfTech('');
    setPfRepo('');
    setPfDemo('');
    setPfTesting('');
    setPfSecurity('');
    setPfOutcome('');
  };

  const togglePortfolioVisibility = (id: string) => {
    updateStore({
      ...store,
      portfolio: store.portfolio.map((e) =>
        e.id === id ? { ...e, visibility: e.visibility === 'private' ? 'public' : 'private' } : e,
      ),
    });
  };

  const deletePortfolioEntry = (id: string) => {
    updateStore({ ...store, portfolio: store.portfolio.filter((e) => e.id !== id) });
  };

  const currentAssessment = store.assessments[assessProjectId] ?? {
    projectId: assessProjectId,
    scores: Object.fromEntries(RWE_RUBRIC_15.map((c) => [c.id, 2])),
    evidenceNote: '',
    reviewerFeedback: '',
    updatedAt: new Date().toISOString(),
  };

  const setCriterionScore = (critId: string, val: number) => {
    updateStore({
      ...store,
      assessments: {
        ...store.assessments,
        [assessProjectId]: {
          ...currentAssessment,
          scores: { ...currentAssessment.scores, [critId]: val },
          updatedAt: new Date().toISOString(),
        },
      },
    });
  };

  const assessmentSummary = useMemo(
    () => evaluateCapstoneAssessment(currentAssessment.scores, RWE_RUBRIC_15.length),
    [currentAssessment.scores],
  );

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      const st = store.statuses[p.id] ?? 'not_started';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (q && !`${p.title} ${p.domain} ${p.overview} ${p.stack.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [diffFilter, projects, query, statusFilter, store.statuses]);

  const activeProject = filteredProjects.find((p) => p.id === selectedId) ?? filteredProjects[0] ?? projects[0];
  const activeLab = RWE_IMPLEMENTATION_LABS_24.find((l) => l.id === selectedLabId) ?? RWE_IMPLEMENTATION_LABS_24[0];

  const qaPages = Math.max(1, Math.ceil(RWE_QUESTIONS_96.length / 20));
  const safeQaPage = Math.min(qaPage, qaPages - 1);
  const visibleQa = RWE_QUESTIONS_96.slice(safeQaPage * 20, (safeQaPage + 1) * 20);

  return (
    <div className="flex flex-col gap-5 text-xs">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Real-World Engineering Projects, Capstones &amp; Portfolio (Step 22)
            </h2>
          </div>
          <p className="mt-1 max-w-[74ch] text-[var(--text-secondary)]">
            24 full A-O project specs with 4 implementation levels each, 24 guided implementation labs, 12 integrated scenarios, 10-stage flagship capstone (runnable zero-cost starter), private-by-default Portfolio Builder, deterministic 15-criterion Assessment Engine, and {RWE_QUESTIONS_96.length} project-mapped Q&amp;A items.
          </p>
        </div>
        <Badge tone="neutral" className="font-mono-tabular shrink-0">LocalStorage persistence</Badge>
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Real-world projects sections">
        {([
          ['catalogue', 'Projects (24)'],
          ['labs', `Impl Labs (${RWE_IMPLEMENTATION_LABS_24.length})`],
          ['scenarios', `Scenarios (${RWE_SCENARIOS_12.length})`],
          ['capstone', 'Flagship Capstone (10)'],
          ['portfolio', `Portfolio Builder (${store.portfolio.length})`],
          ['assessment', 'Assessment (15)'],
          ['qa', `Project Q&A (${RWE_QUESTIONS_96.length})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium cursor-pointer',
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'catalogue' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Input
              aria-label="Search real-world projects"
              placeholder="Filter projects by name, domain, or stack..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 min-w-[200px] h-8 text-xs"
            />
            <select
              aria-label="Filter projects by difficulty"
              value={diffFilter}
              onChange={(e) => setDiffFilter(e.target.value as typeof diffFilter)}
              className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
            >
              <option value="all">All difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
            <select
              aria-label="Filter projects by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
            >
              <option value="all">All statuses</option>
              <option value="not_started">Not started</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="reviewed">Reviewed</option>
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[295px_minmax(0,1fr)] gap-4">
            <div className="flex flex-col gap-1.5 max-h-[650px] overflow-y-auto pr-1">
              {filteredProjects.map((p) => {
                const st = store.statuses[p.id] ?? 'not_started';
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={clsx(
                      'rounded-[var(--radius-sm)] border px-3 py-2 text-left cursor-pointer',
                      p.id === activeProject?.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="font-mono-tabular font-semibold">{p.id.toUpperCase()} · {p.difficulty}</span>
                      <span className="capitalize text-[var(--text-muted)]">{st.replace('_', ' ')}</span>
                    </div>
                    <div className="mt-0.5 font-medium leading-snug">{p.number}. {p.title}</div>
                  </button>
                );
              })}
            </div>

            {activeProject ? (
              <article className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">#{activeProject.number} · {activeProject.domain}</Badge>
                      <Badge tone="ok">{activeProject.difficulty} · ~{activeProject.estimatedHours}h</Badge>
                      <Badge tone="neutral">{activeProject.starterClassification.replace(/_/g, ' ')}</Badge>
                    </div>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">{activeProject.title}</h3>
                    <p className="text-[var(--text-secondary)]">{activeProject.overview}</p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {activeProject.stack.map((s) => (
                        <span key={s} className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] font-mono-tabular">{s}</span>
                      ))}
                    </div>
                  </div>
                  <select
                    aria-label="Project completion status"
                    value={store.statuses[activeProject.id] ?? 'not_started'}
                    onChange={(e) => setProjectStatus(activeProject.id, e.target.value as ProjectStatus)}
                    className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                  >
                    <option value="not_started">Not started</option>
                    <option value="in_progress">In progress</option>
                    <option value="completed">Completed</option>
                    <option value="reviewed">Reviewed</option>
                  </select>
                </div>

                {activeProject.starterCodePath ? (
                  <div className="rounded border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-2 text-[11px] font-mono-tabular">
                    Runnable starter module: {activeProject.starterCodePath}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {activeProject.levels.map((lvl) => (
                    <div key={lvl.level} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 space-y-1">
                      <div className="font-semibold text-[var(--text-primary)]">Level {lvl.level}: {lvl.name}</div>
                      <p className="text-[11px] text-[var(--text-secondary)]">{lvl.summary}</p>
                      <ul className="list-disc pl-4 text-[10.5px] text-[var(--text-muted)]">
                        {lvl.keyDeliverables.map((d) => <li key={d}>{d}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 text-[11px] text-[var(--text-secondary)]">
                  <p><strong>Architecture:</strong> {activeProject.architecture}</p>
                  <p><strong>ADR:</strong> {activeProject.adrSummary}</p>
                  <p><strong>Database:</strong> {activeProject.databaseDesign}</p>
                  <p><strong>APIs:</strong> {activeProject.apiDesign}</p>
                  <p><strong>Security:</strong> {activeProject.securityNotes}</p>
                  <p><strong>Testing:</strong> {activeProject.testingNotes}</p>
                  <p><strong>Deployment:</strong> {activeProject.deploymentNotes}</p>
                  <p><strong>Demo script:</strong> {activeProject.demoScript}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {activeProject.pairedCoreLessons.map((lid) => (
                    <Button key={lid} size="sm" variant="secondary" onClick={() => onOpenLesson(lid)}>
                      <BookOpen className="h-3 w-3" />
                      <span>Linked lesson {lid}</span>
                    </Button>
                  ))}
                </div>
              </article>
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === 'labs' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto pr-1">
            {RWE_IMPLEMENTATION_LABS_24.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => setSelectedLabId(lab.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-left text-[11px] cursor-pointer',
                  lab.id === activeLab.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {lab.number}. {lab.title}
              </button>
            ))}
          </div>
          <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <Badge tone="accent">Lab #{activeLab.number}</Badge>
              <Badge tone="neutral">{activeLab.skill}</Badge>
              <Badge tone="ok">{activeLab.difficulty}</Badge>
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{activeLab.title}</h3>
            <p className="text-[var(--text-secondary)]">{activeLab.objective}</p>
            <ol className="list-decimal pl-4 space-y-0.5 text-[11px] text-[var(--text-secondary)]">
              {activeLab.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <pre className="overflow-x-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono-tabular text-[11px]">{activeLab.codeExample}</pre>
            <p className="text-[11px] text-[var(--text-muted)]"><strong>Expected outcome:</strong> {activeLab.expectedOutput} | <strong>Mistake:</strong> {activeLab.commonMistake}</p>
            <p className="text-[11px] text-[var(--text-muted)]"><strong>Extension:</strong> {activeLab.extensionChallenge}</p>
          </article>
        </div>
      ) : null}

      {tab === 'scenarios' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {RWE_SCENARIOS_12.map((sc) => (
            <article key={sc.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">#{sc.number}. {sc.title}</h3>
                <Badge tone="neutral">{sc.domains.join(', ')}</Badge>
              </div>
              <p className="text-[var(--text-secondary)]">{sc.startingState}</p>
              <ul className="list-disc pl-4 text-[11px] text-[var(--text-muted)]">
                {sc.observableEvidence.map((ev) => <li key={ev}>{ev}</li>)}
              </ul>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" variant="secondary" onClick={() => setRevealedHints((h) => ({ ...h, [sc.id]: !h[sc.id] }))}>
                  <Lightbulb className="h-3 w-3" />
                  <span>{revealedHints[sc.id] ? 'Hide hints' : 'Show hints'}</span>
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setRevealedSolutions((s) => ({ ...s, [sc.id]: !s[sc.id] }))}>
                  <span>{revealedSolutions[sc.id] ? 'Hide solution' : 'Reveal solution'}</span>
                </Button>
              </div>
              {revealedHints[sc.id] ? (
                <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] text-[var(--text-secondary)]">
                  <strong>Hints:</strong> {sc.hints.join(' | ')}
                </div>
              ) : null}
              {revealedSolutions[sc.id] ? (
                <div className="rounded border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-2 text-[11px] space-y-0.5">
                  <div><strong>Solution:</strong> {sc.solution}</div>
                  <div className="text-[var(--text-muted)]">{sc.explanation}</div>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}

      {tab === 'capstone' ? (
        <div className="space-y-3">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Enterprise Commerce &amp; Operations Platform (10 Stages)</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">Zero-cost runnable starter core lives at <span className="font-mono-tabular">examples/capstone-starter/commerce-core.mjs</span> (synthetic payment simulation).</p>
            </div>
            <Badge tone="ok" className="font-mono-tabular">{store.capstoneStagesDone.length}/10 stages done</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RWE_FLAGSHIP_STAGES_10.map((st) => {
              const done = store.capstoneStagesDone.includes(st.stage);
              return (
                <div key={st.stage} className={clsx('rounded-[var(--radius-md)] border p-3.5 space-y-1.5', done ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]')}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">Stage {st.stage}: {st.title}</span>
                    <button type="button" onClick={() => toggleCapstoneStage(st.stage)} className="inline-flex items-center gap-1 text-[11px] cursor-pointer text-[var(--accent)]">
                      <CheckCircle2 className={clsx('h-4 w-4', done ? 'text-[var(--status-ok)]' : 'text-[var(--text-muted)]')} />
                      <span>{done ? 'Done' : 'Mark done'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">{st.focus}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]"><strong>Hint:</strong> {st.hint}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]"><strong>Reference:</strong> {st.referenceSolution}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === 'portfolio' ? (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Add Portfolio Entry (Private by Default)</h3>
              <p className="text-[11px] text-[var(--text-muted)]">Resume bullet drafts strictly reuse facts you type here. Never invent users, uptime, latency, or revenue metrics.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input aria-label="Portfolio project title" placeholder="Project title *" value={pfTitle} onChange={(e) => setPfTitle(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Technologies used" placeholder="Technologies (comma-separated)" value={pfTech} onChange={(e) => setPfTech(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Repository URL" placeholder="https://github.com/user/repo (optional)" value={pfRepo} onChange={(e) => setPfRepo(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Live demo URL" placeholder="https://demo.example.com (optional)" value={pfDemo} onChange={(e) => setPfDemo(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Testing approach" placeholder="Testing approach (e.g., unit + SQL tests)" value={pfTesting} onChange={(e) => setPfTesting(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Security measures" placeholder="Security measures (e.g., RBAC, RLS)" value={pfSecurity} onChange={(e) => setPfSecurity(e.target.value)} className="h-8 text-xs" />
            </div>
            <Textarea rows={2} aria-label="Project summary" placeholder="Concise summary *" value={pfSummary} onChange={(e) => setPfSummary(e.target.value)} className="text-xs" />
            <Input aria-label="Problem solved" placeholder="Problem solved" value={pfProblem} onChange={(e) => setPfProblem(e.target.value)} className="h-8 text-xs" />
            <Input aria-label="Verified measured outcome" placeholder="Measured outcome ONLY if actually measured (optional)" value={pfOutcome} onChange={(e) => setPfOutcome(e.target.value)} className="h-8 text-xs" />
            {pfError ? <p className="text-[11px] text-[var(--status-danger)]">{pfError}</p> : null}
            <Button size="sm" variant="primary" onClick={addPortfolioEntry}>Save private draft</Button>
          </div>

          <div className="space-y-3">
            {store.portfolio.length === 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-[11px] text-[var(--text-muted)]">
                No portfolio entries saved yet. Entries stay private in localStorage unless you explicitly switch visibility.
              </div>
            ) : (
              store.portfolio.map((entry) => {
                const bullets = draftResumeBullets(entry);
                return (
                  <article key={entry.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">{entry.title}</h4>
                        <Badge tone={entry.visibility === 'public' ? 'ok' : 'neutral'}>{entry.visibility}</Badge>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button size="sm" variant="secondary" onClick={() => togglePortfolioVisibility(entry.id)}>
                          {entry.visibility === 'private' ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          <span>{entry.visibility === 'private' ? 'Publish locally' : 'Make private'}</span>
                        </Button>
                        <Button size="sm" variant="ghost" aria-label={`Delete ${entry.title}`} onClick={() => deletePortfolioEntry(entry.id)}>
                          <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-[var(--text-secondary)]">{entry.summary}</p>
                    <div className="flex flex-wrap gap-3 text-[11px]">
                      {entry.repoUrl ? <a href={entry.repoUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Repository</a> : null}
                      {entry.demoUrl ? <a href={entry.demoUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">Live Demo</a> : null}
                    </div>
                    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-[11px] space-y-1">
                      <div className="font-semibold text-[var(--text-primary)]">Fact-based Resume Bullet Drafts (verify before use)</div>
                      <ul className="list-disc pl-4 text-[var(--text-secondary)]">
                        {bullets.map((b) => <li key={b}>{b}</li>)}
                      </ul>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      ) : null}

      {tab === 'assessment' ? (
        <div className="space-y-3">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[var(--accent)]" />
              <select
                aria-label="Project to assess"
                value={assessProjectId}
                onChange={(e) => setAssessProjectId(e.target.value)}
                className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>#{p.number} {p.title}</option>
                ))}
              </select>
            </div>
            <Badge tone="accent" className="font-mono-tabular">{assessmentSummary.pct}% · {assessmentSummary.band}</Badge>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">Deterministic self-assessment rubric (not AI grading). Scores persist locally in browser storage.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {RWE_RUBRIC_15.map((crit) => {
              const score = currentAssessment.scores[crit.id] ?? 2;
              return (
                <div key={crit.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-[var(--text-primary)]">{crit.number}. {crit.title}</span>
                    <span className="font-mono-tabular text-[var(--accent)]">{score}/4</span>
                  </div>
                  <p className="text-[10.5px] text-[var(--text-muted)]">{crit.whatIsEvaluated}</p>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    aria-label={`${crit.title} score`}
                    value={score}
                    onChange={(e) => setCriterionScore(crit.id, Number(e.target.value))}
                    className="w-full accent-[var(--accent)]"
                  />
                  <p className="text-[10px] text-[var(--text-secondary)]"><strong>Avoid:</strong> {crit.commonMistake}</p>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === 'qa' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <span>Showing {visibleQa.length} of {RWE_QUESTIONS_96.length} project-mapped items (page {safeQaPage + 1}/{qaPages})</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={safeQaPage === 0} onClick={() => setQaPage((p) => Math.max(0, p - 1))}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={safeQaPage >= qaPages - 1} onClick={() => setQaPage((p) => Math.min(qaPages - 1, p + 1))}>Next</Button>
            </div>
          </div>
          <div className="space-y-2.5">
            {visibleQa.map((q) => (
              <article key={q.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="accent">{q.projectId.toUpperCase()}</Badge>
                  <Badge tone="neutral">{q.category}</Badge>
                  <Badge tone="ok">{q.difficulty}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{q.question}</h3>
                <p className="text-[var(--text-secondary)]">{q.answer}</p>
                <p className="text-[11px] text-[var(--text-muted)]"><strong>Trade-off:</strong> {q.tradeoff}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
