import clsx from 'clsx';
import { Award, CheckCircle2, FileText, GitPullRequest, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import {
  ASSESSMENT_CRITERIA_14,
  CAREER_STAGES_6,
  DOCUMENT_TEMPLATES_29,
  LEADERSHIP_CASE_STUDIES_25,
  LEADERSHIP_LABS_30,
  LEARNING_PATHS_12,
  PROFESSIONAL_COURSES_18,
  WORKBENCH_SCENARIOS_14,
} from '@/data/engineering-leadership';
import {
  evaluateWorkbenchResponse,
  exportDocumentMarkdown,
  GrowthGoalSchema,
  loadLeadershipStore,
  OpenSourceRecordSchema,
  saveLeadershipStore,
  type GrowthSkillArea,
  type LeadershipGrowthStore,
  type SavedDocumentDraft,
} from '@/domain/engineering-leadership';

type ElTab = 'stages' | 'courses' | 'cases' | 'labs' | 'templates' | 'growth' | 'workbench' | 'rubric';

export function EngineeringLeadershipView({
  onOpenLesson,
}: {
  onOpenLesson: (lessonId: string) => void;
}) {
  const [tab, setTab] = useState<ElTab>('stages');
  const [store, setStore] = useState<LeadershipGrowthStore>(() => loadLeadershipStore());

  // Growth goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalUrl, setGoalUrl] = useState('');
  const [goalArea, setGoalArea] = useState<GrowthSkillArea>('leadership');
  const [goalErr, setGoalErr] = useState('');

  // Open source form
  const [ossProject, setOssProject] = useState('');
  const [ossUrl, setOssUrl] = useState('');
  const [ossErr, setOssErr] = useState('');

  // Template editor
  const [selectedTplId, setSelectedTplId] = useState(DOCUMENT_TEMPLATES_29[0].id);
  const [docTitle, setDocTitle] = useState(DOCUMENT_TEMPLATES_29[0].title);
  const [docBody, setDocBody] = useState(DOCUMENT_TEMPLATES_29[0].starterBody);

  // Workbench
  const [selectedScId, setSelectedScId] = useState(WORKBENCH_SCENARIOS_14[0].id);

  const persist = (next: LeadershipGrowthStore) => {
    setStore(next);
    saveLeadershipStore(next);
  };

  const addGoal = () => {
    const parsed = GrowthGoalSchema.safeParse({
      id: `gg-${Date.now()}`,
      title: goalTitle,
      skillArea: goalArea,
      targetStage: 'senior',
      evidenceUrl: goalUrl,
      visibility: 'private',
      status: 'planned',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    if (!parsed.success) {
      setGoalErr(parsed.error.issues[0]?.message ?? 'Invalid goal');
      return;
    }
    setGoalErr('');
    persist({ ...store, goals: [parsed.data, ...store.goals] });
    setGoalTitle('');
    setGoalUrl('');
  };

  const addOss = () => {
    const parsed = OpenSourceRecordSchema.safeParse({
      id: `oss-${Date.now()}`,
      project: ossProject,
      contributionType: 'simulated_lab',
      status: 'simulated',
      url: ossUrl,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    if (!parsed.success) {
      setOssErr(parsed.error.issues[0]?.message ?? 'Invalid entry');
      return;
    }
    setOssErr('');
    persist({ ...store, openSource: [parsed.data, ...store.openSource] });
    setOssProject('');
    setOssUrl('');
  };

  const saveDraft = () => {
    const draft: SavedDocumentDraft = {
      id: `doc-${Date.now()}`,
      templateId: selectedTplId,
      title: docTitle.trim() || 'Untitled Draft',
      body: docBody,
      visibility: 'private',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    persist({ ...store, documents: [draft, ...store.documents] });
  };

  const activeScenario =
    WORKBENCH_SCENARIOS_14.find((s) => s.id === selectedScId) ?? WORKBENCH_SCENARIOS_14[0];
  const activeResponse = store.workbenchResponses[activeScenario.id] ?? {
    scenarioId: activeScenario.id,
    problemFraming: '',
    optionsAndTradeoffs: '',
    executionAndRisk: '',
    stakeholderPlan: '',
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  const evalResult = evaluateWorkbenchResponse(activeResponse);

  const updateWbField = (
    field: 'problemFraming' | 'optionsAndTradeoffs' | 'executionAndRisk' | 'stakeholderPlan',
    val: string,
  ) => {
    persist({
      ...store,
      workbenchResponses: {
        ...store.workbenchResponses,
        [activeScenario.id]: {
          ...activeResponse,
          [field]: val,
          updatedAt: new Date().toISOString().slice(0, 10),
        },
      },
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)]">
              Engineering Leadership &amp; Professional Growth (Step 24)
            </h2>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
              6 career stages, 18 professional courses, 25 simulated case studies, 30 labs (12 open-source), 29 document templates, private growth tracker, and Staff/Principal workbench.
            </p>
          </div>
          <Badge tone="neutral">
            <ShieldCheck className="mr-1 h-3.5 w-3.5 inline" />
            Private localStorage only
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Engineering leadership tabs">
        {([
          ['stages', 'Stages & Paths (6/12)'],
          ['courses', 'Courses (18)'],
          ['cases', 'Case Studies (25)'],
          ['labs', 'Labs & OSS (30)'],
          ['templates', 'Templates (29)'],
          ['growth', 'Growth Tracker'],
          ['workbench', 'Staff/Principal Workbench'],
          ['rubric', 'Assessment Rubric (14)'],
        ] as Array<[ElTab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx(
              'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'stages' ? (
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {CAREER_STAGES_6.map((s) => (
              <div key={s.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[var(--text-primary)]">Stage {s.code}: {s.title}</span>
                  <Badge tone={s.trackType === 'Management Track' ? 'warn' : 'accent'}>{s.trackType}</Badge>
                </div>
                <p className="mt-2 text-[12px] text-[var(--text-secondary)]">{s.summary}</p>
                <p className="mt-2 text-[11px] text-[var(--text-muted)]">Focus: {s.growthFocus}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">12 Professional Learning Paths</h3>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {LEARNING_PATHS_12.map((lp) => (
                <div key={lp.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-[12px]">
                  <div className="font-medium text-[var(--text-primary)]">{lp.title}</div>
                  <div className="mt-1 text-[var(--text-secondary)]">Evidence: {lp.evidenceRequired}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'courses' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {PROFESSIONAL_COURSES_18.map((c) => (
            <div key={c.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">{c.title}</span>
                <Badge tone="neutral">{c.domain}</Badge>
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{c.keyTakeaway}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {c.modules.map((m) => (
                  <span key={m} className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">{m}</span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(c.pairedLesson)}
                className="mt-2 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open paired lesson {c.pairedLesson}
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'cases' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {LEADERSHIP_CASE_STUDIES_25.map((cs) => (
            <div key={cs.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">{cs.number}. {cs.title}</span>
                <Badge tone="warn">Simulation</Badge>
              </div>
              <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{cs.problem}</p>
              <p className="mt-1.5 text-[12px] text-[var(--text-primary)]"><strong>Recommended:</strong> {cs.recommendedApproach}</p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">Trade-offs: {cs.risksAndTradeoffs}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'labs' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {LEADERSHIP_LABS_30.map((lab) => {
            const done = store.completedLabIds.includes(lab.id);
            return (
              <div key={lab.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[var(--text-primary)]">{lab.number}. {lab.title}</span>
                  <Badge tone={lab.category === 'Open Source' ? 'accent' : 'neutral'}>{lab.category}</Badge>
                </div>
                <p className="mt-1.5 text-[12px] text-[var(--text-secondary)]">{lab.scenario}</p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">Deliverable: {lab.deliverable}</p>
                <div className="mt-2">
                  <Button
                    size="sm"
                    variant={done ? 'primary' : 'secondary'}
                    onClick={() => {
                      const nextIds = done
                        ? store.completedLabIds.filter((x) => x !== lab.id)
                        : [...store.completedLabIds, lab.id];
                      persist({ ...store, completedLabIds: nextIds });
                    }}
                  >
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                    {done ? 'Completed (local)' : 'Mark practiced'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {tab === 'templates' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="flex max-h-[420px] flex-col gap-1 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
            {DOCUMENT_TEMPLATES_29.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSelectedTplId(t.id);
                  setDocTitle(t.title);
                  setDocBody(t.starterBody);
                }}
                className={clsx(
                  'rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-[12px] cursor-pointer',
                  selectedTplId === t.id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]',
                )}
              >
                <FileText className="mr-1.5 inline h-3.5 w-3.5" />
                {t.title}
              </button>
            ))}
          </div>
          <div className="lg:col-span-2 flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <Input aria-label="Document title" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Document title" />
            <Textarea aria-label="Document body" rows={8} value={docBody} onChange={(e) => setDocBody(e.target.value)} />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={saveDraft}>Save private draft</Button>
              <span className="text-[11px] text-[var(--text-muted)] self-center">Saved drafts: {store.documents.length}</span>
            </div>
            {store.documents.length > 0 ? (
              <div className="mt-2 flex flex-col gap-2">
                {store.documents.slice(0, 5).map((d) => (
                  <div key={d.id} className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]">
                    <span>{d.title} ({d.visibility})</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(exportDocumentMarkdown(d))}
                        className="text-[11px] text-[var(--accent)] cursor-pointer"
                      >
                        Copy MD
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${d.title}`}
                        onClick={() => persist({ ...store, documents: store.documents.filter((x) => x.id !== d.id) })}
                        className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === 'growth' ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">Private Growth Goals</h3>
            <Input aria-label="Growth goal title" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} placeholder="e.g. Lead API error-schema RFC" />
            <Input aria-label="Evidence URL" value={goalUrl} onChange={(e) => setGoalUrl(e.target.value)} placeholder="https://... (optional evidence)" />
            <select
              aria-label="Skill area"
              value={goalArea}
              onChange={(e) => setGoalArea(e.target.value as GrowthSkillArea)}
              className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[12px] text-[var(--text-primary)]"
            >
              {['technical', 'architecture', 'code_quality', 'testing', 'reliability', 'communication', 'collaboration', 'leadership', 'mentoring', 'technical_writing', 'project_ownership', 'business_awareness', 'open_source'].map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            {goalErr ? <p className="text-[12px] text-red-500">{goalErr}</p> : null}
            <Button size="sm" onClick={addGoal}>Add private goal</Button>
            {store.goals.map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]">
                <span>{g.title} ({g.visibility})</span>
                <button
                  type="button"
                  onClick={() => persist({ ...store, goals: store.goals.filter((x) => x.id !== g.id) })}
                  className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
              <GitPullRequest className="mr-1.5 inline h-4 w-4" />
              Open-Source Log (Simulated Clearly Labeled)
            </h3>
            <Input aria-label="OSS project name" value={ossProject} onChange={(e) => setOssProject(e.target.value)} placeholder="e.g. local-sample-repo" />
            <Input aria-label="OSS reference URL" value={ossUrl} onChange={(e) => setOssUrl(e.target.value)} placeholder="https://... (optional)" />
            {ossErr ? <p className="text-[12px] text-red-500">{ossErr}</p> : null}
            <Button size="sm" onClick={addOss}>Log simulated contribution</Button>
            {store.openSource.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]">
                <span>{o.project} [{o.status}]</span>
                <button
                  type="button"
                  onClick={() => persist({ ...store, openSource: store.openSource.filter((x) => x.id !== o.id) })}
                  className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'workbench' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="flex max-h-[460px] flex-col gap-1 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
            {WORKBENCH_SCENARIOS_14.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScId(sc.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-[12px] cursor-pointer',
                  selectedScId === sc.id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)]',
                )}
              >
                [{sc.level}] {sc.title}
              </button>
            ))}
          </div>
          <div className="lg:col-span-2 flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">{activeScenario.title}</h3>
              <Badge tone="accent">{evalResult.dimensionsMet} / {evalResult.totalDimensions} reasoning checks</Badge>
            </div>
            <p className="text-[12px] text-[var(--text-secondary)]">{activeScenario.context} Constraints: {activeScenario.constraints}.</p>
            <Textarea aria-label="Problem framing" rows={2} placeholder="Problem framing, scope, and non-goals..." value={activeResponse.problemFraming} onChange={(e) => updateWbField('problemFraming', e.target.value)} />
            <Textarea aria-label="Options and trade-offs" rows={2} placeholder="Compare at least two options including doing nothing yet..." value={activeResponse.optionsAndTradeoffs} onChange={(e) => updateWbField('optionsAndTradeoffs', e.target.value)} />
            <Textarea aria-label="Execution and risk" rows={2} placeholder="Rollout phases, cost, rollback triggers, and security/privacy risks..." value={activeResponse.executionAndRisk} onChange={(e) => updateWbField('executionAndRisk', e.target.value)} />
            <Textarea aria-label="Stakeholder plan" rows={2} placeholder="Affected teams, owners, and alignment plan..." value={activeResponse.stakeholderPlan} onChange={(e) => updateWbField('stakeholderPlan', e.target.value)} />
            {evalResult.feedback.length > 0 ? (
              <ul className="list-disc pl-5 text-[11px] text-[var(--text-muted)]">
                {evalResult.feedback.map((f) => <li key={f}>{f}</li>)}
              </ul>
            ) : (
              <p className="text-[12px] font-medium text-emerald-600">All 6 deterministic reasoning dimensions present.</p>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'rubric' ? (
        <div className="grid gap-3 md:grid-cols-2">
          {ASSESSMENT_CRITERIA_14.map((c) => (
            <div key={c.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                  <Award className="mr-1 inline h-3.5 w-3.5" />
                  {c.title}
                </span>
                <Badge tone="neutral">{c.evidence}</Badge>
              </div>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">{c.whyItMatters}</p>
              <div className="mt-2 grid grid-cols-2 gap-1 text-[11px] text-[var(--text-secondary)]">
                <span><strong>Beg:</strong> {c.beginner}</span>
                <span><strong>Int:</strong> {c.intermediate}</span>
                <span><strong>Adv:</strong> {c.advanced}</span>
                <span><strong>Exp:</strong> {c.expert}</span>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
