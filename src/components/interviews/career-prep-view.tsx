import clsx from 'clsx';
import { Award, CheckCircle2, ClipboardList, Code2, FileText, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import {
  BEHAVIORAL_QUESTIONS_16,
  CAREER_TRACKS_5,
  CODING_PATTERNS_18,
  CODING_PROBLEMS_60,
  COMM_EXERCISES_8,
  DIAGNOSTIC_QUESTIONS_9,
  DSA_MODULES_17,
  LANGUAGE_GUIDES_6,
  PREP_PLANS_4,
  ROLE_PREP_PATHS_20,
  TECH_INTERVIEW_TRACKS_9,
} from '@/data/career-prep';
import {
  evaluateDiagnostic,
  exportResumeMarkdown,
  generateStoryFollowUps,
  JobApplicationSchema,
  loadCareerStore,
  saveCareerStore,
  validateResumeDraft,
  type CareerPrepStore,
  type JobStatus,
} from '@/domain/career-prep';
import { useLearning } from '@/state/learning-store';

type CpTab = 'tracks' | 'coding' | 'tech' | 'behavioral' | 'resume' | 'plans' | 'jobs' | 'comm' | 'analytics';

const PAGE_SIZE = 15;

export function CareerPrepView({
  onOpenLesson,
}: {
  onOpenLesson: (lessonId: string) => void;
}) {
  const { qbankAttempts, interviewHistory } = useLearning();
  const [tab, setTab] = useState<CpTab>('tracks');
  const [store, setStore] = useState<CareerPrepStore>(() => loadCareerStore());
  const [codingPage, setCodingPage] = useState(0);
  const [codingDiff, setCodingDiff] = useState<'all' | 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Expert'>('all');
  const [revealedSol, setRevealedSol] = useState<Record<string, boolean>>({});
  const [diagAns, setDiagAns] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(DIAGNOSTIC_QUESTIONS_9.map((d) => [d.id, false])),
  );

  // Job tracker form
  const [jobCompany, setJobCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [jobErr, setJobErr] = useState<string | null>(null);

  // Story builder form
  const [stTitle, setStTitle] = useState('');
  const [stProb, setStProb] = useState('');
  const [stAct, setStAct] = useState('');
  const [stRes, setStRes] = useState('');

  const updateStore = (next: CareerPrepStore) => {
    setStore(next);
    saveCareerStore(next);
  };

  const toggleCodingDone = (id: string) => {
    const exists = store.completedCodingIds.includes(id);
    updateStore({
      ...store,
      completedCodingIds: exists
        ? store.completedCodingIds.filter((x) => x !== id)
        : [...store.completedCodingIds, id],
    });
  };

  const addJob = () => {
    setJobErr(null);
    const parsed = JobApplicationSchema.safeParse({
      id: `job-${Date.now().toString(36)}`,
      company: jobCompany.trim(),
      role: jobRole.trim(),
      jobUrl: jobUrl.trim(),
      status: 'interested',
      updatedAt: new Date().toISOString(),
    });
    if (!parsed.success) {
      setJobErr(parsed.error.issues[0]?.message ?? 'Enter company, role, and valid http(s) URL.');
      return;
    }
    updateStore({ ...store, jobs: [parsed.data, ...store.jobs] });
    setJobCompany('');
    setJobRole('');
    setJobUrl('');
  };

  const updateJobStatus = (id: string, status: JobStatus) => {
    updateStore({
      ...store,
      jobs: store.jobs.map((j) => (j.id === id ? { ...j, status, updatedAt: new Date().toISOString() } : j)),
    });
  };

  const deleteJob = (id: string) => {
    updateStore({ ...store, jobs: store.jobs.filter((j) => j.id !== id) });
  };

  const addStory = () => {
    if (stTitle.trim().length < 2) return;
    updateStore({
      ...store,
      stories: [
        {
          id: `st-${Date.now().toString(36)}`,
          title: stTitle.trim(),
          situation: '',
          problem: stProb.trim(),
          action: stAct.trim(),
          result: stRes.trim(),
          lessons: '',
          updatedAt: new Date().toISOString(),
        },
        ...store.stories,
      ],
    });
    setStTitle('');
    setStProb('');
    setStAct('');
    setStRes('');
  };

  const filteredCoding = useMemo(
    () => (codingDiff === 'all' ? CODING_PROBLEMS_60 : CODING_PROBLEMS_60.filter((p) => p.difficulty === codingDiff)),
    [codingDiff],
  );
  const totalCodingPages = Math.max(1, Math.ceil(filteredCoding.length / PAGE_SIZE));
  const safePage = Math.min(codingPage, totalCodingPages - 1);
  const visibleCoding = filteredCoding.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const resumeCheck = useMemo(() => validateResumeDraft(store.resume), [store.resume]);
  const resumeMd = useMemo(() => exportResumeMarkdown(store.resume), [store.resume]);
  const diagResult = useMemo(() => evaluateDiagnostic(diagAns), [diagAns]);

  const masteredQBank = Object.values(qbankAttempts).filter((a) => a.status === 'mastered').length;
  const totalQBankAttempted = Object.keys(qbankAttempts).length;

  return (
    <div className="flex flex-col gap-5 text-xs">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Career Preparation, Coding &amp; Behavioral Mastery (Step 23)
            </h2>
          </div>
          <p className="mt-1 max-w-[74ch] text-[var(--text-secondary)]">
            5 career tracks, 17 DSA modules, 18 patterns, 6 language guides, 60 coding problems (non-execution practice mode + 12 verified Node.js modules), 9 tech tracks, 20 role paths, behavioral story builder, private Resume Builder, 30/60/90/180-day plans, private job tracker, communication drills, and real local analytics.
          </p>
        </div>
        <Badge tone="neutral" className="font-mono-tabular shrink-0">Non-exec practice mode</Badge>
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Career preparation sections">
        {([
          ['tracks', 'Tracks & Roles (20)'],
          ['coding', `Coding Bank (${CODING_PROBLEMS_60.length})`],
          ['tech', 'Tech Tracks (9)'],
          ['behavioral', `Behavioral & Stories (${store.stories.length})`],
          ['resume', 'Resume Builder'],
          ['plans', 'Plans & Diagnostic'],
          ['jobs', `Job Tracker (${store.jobs.length})`],
          ['comm', 'Communication (8)'],
          ['analytics', 'Analytics'],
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

      {tab === 'tracks' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {CAREER_TRACKS_5.map((t) => (
              <div key={t.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
                <Badge tone="accent">Track {t.code}</Badge>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</h3>
                <p className="text-[11px] text-[var(--text-muted)]">{t.audience}</p>
                <ul className="list-disc pl-4 text-[11px] text-[var(--text-secondary)]">
                  {t.focus.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <p className="text-[10.5px] text-[var(--text-muted)]">{t.outcomeNote}</p>
              </div>
            ))}
          </div>
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">20 Role-Specific Preparation Paths</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {ROLE_PREP_PATHS_20.map((r) => (
                <div key={r.number} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-0.5 text-[11px]">
                  <div className="font-semibold text-[var(--text-primary)]">{r.number}. {r.title}</div>
                  <div className="text-[var(--text-muted)]">{r.coreSkills.join(' · ')}</div>
                  <div className="text-[10px] text-[var(--accent)]">{r.codingFocus}</div>
                </div>
              ))}
            </div>
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Primary Language Guides (6)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {LANGUAGE_GUIDES_6.map((l) => (
                <div key={l.id} className={clsx('rounded-[var(--radius-sm)] border p-2.5 space-y-1 text-[11px]', store.primaryLanguage === l.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]')}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--text-primary)]">{l.name}</span>
                    <button type="button" onClick={() => updateStore({ ...store, primaryLanguage: l.id })} className="text-[10px] text-[var(--accent)] cursor-pointer">
                      {store.primaryLanguage === l.id ? 'Primary' : 'Set primary'}
                    </button>
                  </div>
                  <div className="text-[var(--text-secondary)]"><strong>Collections:</strong> {l.collections}</div>
                  <div className="text-[var(--text-muted)]"><strong>Pitfall:</strong> {l.pitfall}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {tab === 'coding' ? (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-[11px] text-[var(--text-secondary)]">
            <Code2 className="inline h-3.5 w-3.5 mr-1 text-[var(--accent)]" />
            <strong>Honest capability note:</strong> Practice runs in <strong>Non-Execution Mode</strong> (write pseudocode, inspect hints, trace complexity, compare approaches). No untrusted code executes on a server; 12 verified reference implementations run locally via <span className="font-mono-tabular">node --test examples/coding-interview/coding-interview.test.mjs</span>.
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'Beginner', 'Easy', 'Medium', 'Hard', 'Expert'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => { setCodingDiff(d); setCodingPage(0); }}
                  className={clsx('rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] cursor-pointer', codingDiff === d ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]' : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]')}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
              <span>{store.completedCodingIds.length}/{CODING_PROBLEMS_60.length} practiced · page {safePage + 1}/{totalCodingPages}</span>
              <Button size="sm" variant="secondary" disabled={safePage === 0} onClick={() => setCodingPage((p) => Math.max(0, p - 1))}>Prev</Button>
              <Button size="sm" variant="secondary" disabled={safePage >= totalCodingPages - 1} onClick={() => setCodingPage((p) => Math.min(totalCodingPages - 1, p + 1))}>Next</Button>
            </div>
          </div>

          <div className="space-y-2.5">
            {visibleCoding.map((p) => {
              const done = store.completedCodingIds.includes(p.id);
              const open = revealedSol[p.id];
              return (
                <article key={p.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">#{p.number}</Badge>
                      <Badge tone="ok">{p.difficulty}</Badge>
                      <Badge tone="neutral">{p.pattern}</Badge>
                      {p.verifiedNodeModule ? <Badge tone="ok">Verified Node</Badge> : null}
                      <span className="font-semibold text-[var(--text-primary)]">{p.title}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => setRevealedSol((s) => ({ ...s, [p.id]: !s[p.id] }))}>
                        {open ? 'Hide approach' : 'Show approach'}
                      </Button>
                      <Button size="sm" variant={done ? 'primary' : 'secondary'} onClick={() => toggleCodingDone(p.id)}>
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{done ? 'Practiced' : 'Mark done'}</span>
                      </Button>
                    </div>
                  </div>
                  <p className="text-[var(--text-secondary)]">{p.statement} <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">({p.example})</span></p>
                  {open ? (
                    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] space-y-0.5">
                      <div><strong>Brute:</strong> {p.bruteForce} | <strong>Optimal:</strong> {p.optimizedApproach}</div>
                      <div className="font-mono-tabular text-[var(--accent)]">Time: {p.timeComplexity} · Space: {p.spaceComplexity}</div>
                      <div className="text-[var(--text-muted)]"><strong>Edges:</strong> {p.edgeCases}</div>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          <section className="space-y-2 pt-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">17 DSA Modules &amp; 18 Pattern Recognition Triggers</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {CODING_PATTERNS_18.map((pat) => (
                <div key={pat.name} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-[11px] space-y-0.5">
                  <div className="font-semibold text-[var(--text-primary)]">{pat.name} <span className="font-mono-tabular text-[10px] text-[var(--accent)]">{pat.complexity}</span></div>
                  <div className="text-[var(--text-secondary)]">{pat.signal}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">Avoid: {pat.commonMistake}</div>
                </div>
              ))}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Modules covered: {DSA_MODULES_17.map((m) => `${m.number}.${m.title}`).join(' · ')}</div>
          </section>
        </div>
      ) : null}

      {tab === 'tech' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {TECH_INTERVIEW_TRACKS_9.map((tr) => (
            <article key={tr.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{tr.title}</h3>
              <p className="text-[11px] text-[var(--text-muted)]">{tr.focus.join(' · ')}</p>
              <p className="text-[11px] font-medium text-[var(--text-primary)]">Q: {tr.sampleQuestion}</p>
              <p className="text-[11px] text-[var(--text-secondary)]">{tr.answer}</p>
              <button type="button" onClick={() => onOpenLesson(tr.pairedLesson)} className="text-[11px] text-[var(--accent)] hover:underline cursor-pointer">
                Open linked lesson ({tr.pairedLesson})
              </button>
            </article>
          ))}
        </div>
      ) : null}

      {tab === 'behavioral' ? (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Private Experience Story Builder (STAR / CDAOR)</h3>
            <p className="text-[11px] text-[var(--text-muted)]">Document only real stories from projects, courses, open source, or work. Never invent achievements.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input aria-label="Story title" placeholder="Story title (e.g., Outbox Reliability Fix)" value={stTitle} onChange={(e) => setStTitle(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Story problem" placeholder="Problem / Constraint" value={stProb} onChange={(e) => setStProb(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Story action" placeholder="Your exact personal action" value={stAct} onChange={(e) => setStAct(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Story result" placeholder="Verified result (leave blank if unmeasured)" value={stRes} onChange={(e) => setStRes(e.target.value)} className="h-8 text-xs" />
            </div>
            <Button size="sm" variant="primary" onClick={addStory}>Save private story</Button>
          </div>
          {store.stories.map((st) => (
            <div key={st.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
              <div className="flex justify-between items-center">
                <strong className="text-[var(--text-primary)]">{st.title}</strong>
                <Button size="sm" variant="ghost" onClick={() => updateStore({ ...store, stories: store.stories.filter((x) => x.id !== st.id) })}><Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" /></Button>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]"><strong>Practice follow-ups:</strong> {generateStoryFollowUps(st).join(' | ')}</p>
            </div>
          ))}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {BEHAVIORAL_QUESTIONS_16.map((bq) => (
              <div key={bq.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-0.5 text-[11px]">
                <div className="font-semibold text-[var(--text-primary)]">{bq.category}: {bq.question}</div>
                <div className="text-[var(--text-secondary)]">{bq.structureHint}</div>
                <div className="text-[10px] text-[var(--text-muted)]">Avoid: {bq.avoid}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'resume' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-[var(--accent)]" /><h3 className="text-sm font-semibold text-[var(--text-primary)]">Private Resume Builder (Fact-Only Draft)</h3></div>
            <p className="text-[11px] text-[var(--text-muted)]">Stored only in this browser (`localStorage`). Never enter passwords or secrets. No ATS guarantee claimed.</p>
            <Input aria-label="Full name" placeholder="Full Name" value={store.resume.fullName} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, fullName: e.target.value } })} className="h-8 text-xs" />
            <Input aria-label="Contact line" placeholder="email | city | github | linkedin" value={store.resume.contactLine} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, contactLine: e.target.value } })} className="h-8 text-xs" />
            <Input aria-label="Target role" placeholder="Target Role" value={store.resume.targetRole} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, targetRole: e.target.value } })} className="h-8 text-xs" />
            <Textarea rows={2} aria-label="Summary" placeholder="Concise factual summary" value={store.resume.summary} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, summary: e.target.value } })} className="text-xs" />
            <Input aria-label="Skills" placeholder="Technical skills (languages, DBs, tools)" value={store.resume.skills} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, skills: e.target.value } })} className="h-8 text-xs" />
            <Textarea rows={2} aria-label="Projects" placeholder="Real completed projects & stack" value={store.resume.projects} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, projects: e.target.value } })} className="text-xs" />
            <Input aria-label="Education" placeholder="Degree, Institution, Year" value={store.resume.education} onChange={(e) => updateStore({ ...store, resume: { ...store.resume, education: e.target.value } })} className="h-8 text-xs" />
            {resumeCheck.warnings.length > 0 ? (
              <ul className="list-disc pl-4 text-[11px] text-[var(--status-warn)]">{resumeCheck.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            ) : null}
            <p className="text-[11px] text-[var(--text-muted)]">{resumeCheck.strengthNote}</p>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Printable Markdown Export Preview</h3>
            <p className="text-[10.5px] text-[var(--text-muted)]">Note: PDF/DOCX binary export is not bundled in this SPA; copy or print this clean Markdown preview.</p>
            <pre className="whitespace-pre-wrap rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono-tabular text-[11px] max-h-[420px] overflow-y-auto">{resumeMd}</pre>
          </div>
        </div>
      ) : null}

      {tab === 'plans' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PREP_PLANS_4.map((pl) => (
              <div key={pl.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
                <div className="flex justify-between"><h3 className="text-sm font-semibold text-[var(--text-primary)]">{pl.title}</h3><Badge tone="accent">{pl.days} days</Badge></div>
                <p className="text-[11px] text-[var(--text-muted)]">{pl.audience}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{pl.scheduleSummary}</p>
                <ul className="list-disc pl-4 text-[10.5px] text-[var(--text-muted)]">{pl.milestones.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
            ))}
          </div>
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Optional Diagnostic Self-Check (9 Topics)</h3>
              <Badge tone="accent">{diagResult.score}/{diagResult.total} confident</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {DIAGNOSTIC_QUESTIONS_9.map((dq) => (
                <label key={dq.id} className="flex items-start gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] cursor-pointer">
                  <input type="checkbox" checked={Boolean(diagAns[dq.id])} onChange={(e) => setDiagAns((prev) => ({ ...prev, [dq.id]: e.target.checked }))} className="mt-0.5 accent-[var(--accent)]" />
                  <span><strong>{dq.id}:</strong> {dq.q}</span>
                </label>
              ))}
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {diagResult.focusTopics.length > 0 ? `Suggested focus next: ${diagResult.focusTopics.join(', ')}.` : 'All 9 areas checked off; shift focus to timed mock loops!'}
              <span className="text-[var(--text-muted)]"> (Short self-check only, not a full skill measurement.)</span>
            </p>
          </section>
        </div>
      ) : null}

      {tab === 'jobs' ? (
        <div className="space-y-4">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <div className="flex items-center gap-2"><ClipboardList className="h-4 w-4 text-[var(--accent)]" /><h3 className="text-sm font-semibold text-[var(--text-primary)]">Private Job Application Tracker</h3></div>
            <p className="text-[11px] text-[var(--text-muted)]">Private in browser storage. Never auto-submits applications or connects externally.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <Input aria-label="Company name" placeholder="Company *" value={jobCompany} onChange={(e) => setJobCompany(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Job role" placeholder="Role *" value={jobRole} onChange={(e) => setJobRole(e.target.value)} className="h-8 text-xs" />
              <Input aria-label="Job posting URL" placeholder="https://... (optional)" value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} className="h-8 text-xs" />
            </div>
            {jobErr ? <p className="text-[11px] text-[var(--status-danger)]">{jobErr}</p> : null}
            <Button size="sm" variant="primary" onClick={addJob}>Add private application</Button>
          </div>
          {store.jobs.length === 0 ? (
            <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-[11px] text-[var(--text-muted)]">No applications tracked yet.</div>
          ) : (
            <div className="space-y-2">
              {store.jobs.map((j) => (
                <div key={j.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">{j.company} · {j.role}</div>
                    {j.jobUrl ? <a href={j.jobUrl} target="_blank" rel="noopener noreferrer" className="text-[10.5px] text-[var(--accent)] hover:underline">Job Link</a> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <select aria-label={`Status for ${j.company}`} value={j.status} onChange={(e) => updateJobStatus(j.id, e.target.value as JobStatus)} className="h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px]">
                      {(['interested', 'preparing', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn'] as const).map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <Button size="sm" variant="ghost" aria-label={`Delete ${j.company}`} onClick={() => deleteJob(j.id)}><Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {tab === 'comm' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COMM_EXERCISES_8.map((ce) => (
            <article key={ce.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{ce.title}</h3>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Scenario:</strong> {ce.scenario}</p>
              <p className="text-[11px] text-[var(--text-secondary)]"><strong>Exercise:</strong> {ce.prompt}</p>
              <p className="text-[11px] text-[var(--text-secondary)]"><strong>Outline:</strong> {ce.strongOutline}</p>
              <p className="text-[10.5px] text-[var(--text-muted)]"><strong>Avoid:</strong> {ce.avoid}</p>
            </article>
          ))}
        </div>
      ) : null}

      {tab === 'analytics' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">Coding Practiced</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--accent)]">{store.completedCodingIds.length} / {CODING_PROBLEMS_60.length}</div>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">QBank Mastered / Attempted</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">{masteredQBank} / {totalQBankAttempted}</div>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">Mock Sessions Logged</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">{interviewHistory.length}</div>
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-[10.5px] uppercase text-[var(--text-muted)]">Stories / Jobs Tracked</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">{store.stories.length} / {store.jobs.length}</div>
          </div>
          <p className="col-span-full text-[11px] text-[var(--text-muted)]">All metrics reflect real actions recorded inside this browser localStorage only. Zero synthetic scores or hiring predictions.</p>
        </div>
      ) : null}
    </div>
  );
}
