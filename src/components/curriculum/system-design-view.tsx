import clsx from 'clsx';
import { BookOpen, Compass, ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { StructuredDiagram } from '@/components/curriculum/structured-diagram';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  loadAllSdCaseStudies,
  loadAllSdCourses,
  SD_CALCULATIONS_22,
  SD_DIAGRAMS_104,
  SD_GLOSSARY,
  SD_INTERVIEW_STAGES_10,
  SD_LAB_SPECS,
  SD_LEARNING_PATHS_12,
  SD_LLD_EXERCISES_25,
  SD_PROJECTS_20,
  SD_QUESTIONS_120,
  SD_RUBRIC_DIMENSIONS_12,
  SD_SIMULATOR_PROMPTS,
  type SdCaseStudy,
  type SdCourse,
} from '@/data/system-design';
import { scoreInterviewRubric } from '@/domain/sd-sim-engines';

type SdTab =
  | 'courses'
  | 'simulator'
  | 'cases'
  | 'lld'
  | 'projects'
  | 'calcs'
  | 'diagrams'
  | 'paths'
  | 'qa'
  | 'glossary';

const PAGE_SIZE = 20;

export function SystemDesignView({
  onOpenLesson,
  onOpenSdLabs,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenSdLabs?: () => void;
}) {
  const [subTab, setSubTab] = useState<SdTab>('courses');
  const [courses, setCourses] = useState<SdCourse[]>([]);
  const [cases, setCases] = useState<SdCaseStudy[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('SD-01');
  const [selectedDiagramId, setSelectedDiagramId] = useState(SD_DIAGRAMS_104[0].id);
  const [selectedCaseId, setSelectedCaseId] = useState('sd-cs-01');
  const [selectedLldId, setSelectedLldId] = useState(SD_LLD_EXERCISES_25[0].id);
  const [qaPage, setQaPage] = useState(0);
  const [glossaryPage, setGlossaryPage] = useState(0);
  const [simId, setSimId] = useState<string>(SD_SIMULATOR_PROMPTS[0].id);
  const [simScores, setSimScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(SD_RUBRIC_DIMENSIONS_12.map((d) => [d.id, 3])),
  );

  useEffect(() => {
    loadAllSdCourses().then(setCourses);
    loadAllSdCaseStudies().then(setCases);
  }, []);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const activeDiagram = SD_DIAGRAMS_104.find((d) => d.id === selectedDiagramId) ?? SD_DIAGRAMS_104[0];
  const activeCase = cases.find((c) => c.id === selectedCaseId) ?? cases[0];
  const activeLld = SD_LLD_EXERCISES_25.find((l) => l.id === selectedLldId) ?? SD_LLD_EXERCISES_25[0];
  const activeSim = SD_SIMULATOR_PROMPTS.find((s) => s.id === simId) ?? SD_SIMULATOR_PROMPTS[0];
  const simResult = useMemo(() => scoreInterviewRubric(simScores), [simScores]);

  const qaPages = Math.max(1, Math.ceil(SD_QUESTIONS_120.length / PAGE_SIZE));
  const safeQaPage = Math.min(qaPage, qaPages - 1);
  const visibleQa = SD_QUESTIONS_120.slice(safeQaPage * PAGE_SIZE, (safeQaPage + 1) * PAGE_SIZE);

  const glossPages = Math.max(1, Math.ceil(SD_GLOSSARY.length / 30));
  const safeGlossPage = Math.min(glossaryPage, glossPages - 1);
  const visibleGloss = SD_GLOSSARY.slice(safeGlossPage * 30, (safeGlossPage + 1) * 30);

  return (
    <div className="flex flex-col gap-5 text-xs">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              System Design Mastery, HLD, LLD &amp; Interview Simulator (Step 21)
            </h2>
          </div>
          <p className="mt-1 max-w-[74ch] text-[var(--text-secondary)]">
            36 courses, 10-stage interview methodology &amp; deterministic 12-dimension rubric simulator, 40 complete A-M case studies, 25 LLD OOD exercises, 20 projects (8 runnable ESM modules), 22 calculations, 104 diagrams, 12 learning paths, 120 paginated Q&amp;A items, and {SD_GLOSSARY.length} glossary entries.
          </p>
        </div>
        {onOpenSdLabs ? (
          <Button size="sm" variant="primary" onClick={onOpenSdLabs} className="shrink-0">
            Open {SD_LAB_SPECS.length} System Design Labs
          </Button>
        ) : null}
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="System design mastery sections">
        {([
          ['courses', 'Courses (36)'],
          ['simulator', 'Methodology & Simulator'],
          ['cases', 'Case Studies (40)'],
          ['lld', `LLD (${SD_LLD_EXERCISES_25.length})`],
          ['projects', `Projects (${SD_PROJECTS_20.length})`],
          ['calcs', `Calculations (${SD_CALCULATIONS_22.length})`],
          ['diagrams', `Diagrams (${SD_DIAGRAMS_104.length})`],
          ['paths', `Paths (${SD_LEARNING_PATHS_12.length})`],
          ['qa', `Q&A (${SD_QUESTIONS_120.length})`],
          ['glossary', `Glossary (${SD_GLOSSARY.length})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            onClick={() => setSubTab(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium cursor-pointer',
              subTab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'courses' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[680px] overflow-y-auto pr-1">
            {courses.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedCourseId(course.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-3 py-2 text-left cursor-pointer',
                  course.id === activeCourse?.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold">{course.id}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{course.level}</span>
                </div>
                <div className="mt-0.5 font-medium leading-snug">{course.number}. {course.title}</div>
              </button>
            ))}
          </div>
          {activeCourse ? (
            <article className="min-w-0 space-y-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="space-y-2 border-b border-[var(--border-subtle)] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">{activeCourse.id}</Badge>
                  <Badge tone="neutral">{activeCourse.levelGroup}</Badge>
                  <Badge tone="ok">{activeCourse.level}</Badge>
                  <span className="text-[11px] text-[var(--text-muted)]">{activeCourse.estimatedHours}h · Prereqs: {activeCourse.prerequisites.join(', ')}</span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Course {activeCourse.number}: {activeCourse.title}</h3>
                <p className="text-[var(--text-secondary)]">{activeCourse.summary}</p>
                <p className="text-[11px] text-[var(--text-muted)]"><strong>Cross-phase note:</strong> {activeCourse.dedupNote}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCourse.pairedCoreLessons.map((lid) => (
                    <Button key={lid} size="sm" variant="secondary" onClick={() => onOpenLesson(lid)}>
                      <BookOpen className="h-3 w-3" />
                      <span>Core lesson {lid}</span>
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {activeCourse.lessons.map((lesson) => (
                  <section key={lesson.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[var(--text-primary)]">{lesson.title}</h4>
                      <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{lesson.minutes} min</span>
                    </div>
                    <p className="text-[var(--text-secondary)]">{lesson.summary}</p>
                    <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-secondary)]">
                      {lesson.explanation.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      <strong>Misconception:</strong> {lesson.misconception} | <strong>Trade-off:</strong> {lesson.tradeoff}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      <strong>Security:</strong> {lesson.securityNote} | <strong>Reliability:</strong> {lesson.reliabilityNote} | <strong>Cost:</strong> {lesson.costNote}
                    </p>
                    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[11px]">
                      <strong>Exercise:</strong> {lesson.exercise.prompt}
                      <div className="mt-1 text-[var(--text-secondary)]"><strong>Solution:</strong> {lesson.exercise.solution}</div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                      <span><strong>Interview:</strong> {lesson.interviewPrompt}</span>
                      {lesson.references[0] ? (
                        <a href={lesson.references[0].url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline">
                          <span>{lesson.references[0].title}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : null}
                    </div>
                  </section>
                ))}
              </div>
            </article>
          ) : null}
        </div>
      ) : null}

      {subTab === 'simulator' ? (
        <div className="space-y-5">
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Deterministic Rubric Interview Simulator</h3>
              <Badge tone="accent" className="font-mono-tabular">{simResult.pct}% · {simResult.level}</Badge>
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">Educational rubric self-assessment only (deterministic scoring, not AI or an official hiring decision).</p>
            <div className="flex flex-wrap gap-1.5">
              {SD_SIMULATOR_PROMPTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSimId(p.id)}
                  className={clsx(
                    'pressable rounded-[var(--radius-sm)] border px-2.5 py-1 text-[11px] cursor-pointer',
                    simId === p.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                  )}
                >
                  {p.mode} · {p.title}
                </button>
              ))}
            </div>
            <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="font-semibold text-[var(--text-primary)]">{activeSim.title} ({activeSim.mode} · {activeSim.difficulty} · {activeSim.durationMin} min)</div>
              <p className="mt-1 text-[var(--text-secondary)]">{activeSim.prompt}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SD_RUBRIC_DIMENSIONS_12.map((dim) => (
                <label key={dim.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-[var(--text-primary)]">{dim.label}</span>
                    <span className="font-mono-tabular text-[var(--accent)]">{simScores[dim.id]}/4</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    value={simScores[dim.id]}
                    onChange={(e) => setSimScores((prev) => ({ ...prev, [dim.id]: Number(e.target.value) }))}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">10-Stage System Design Interview Workflow</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SD_INTERVIEW_STAGES_10.map((st) => (
                <div key={st.step} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">Stage {st.step}: {st.title}</span>
                    <Badge tone="neutral">{st.targetMinutes}</Badge>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]"><strong>Weak:</strong> {st.weakExample}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]"><strong>Strong:</strong> {st.strongExample}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}

      {subTab === 'cases' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[650px] overflow-y-auto pr-1">
            {cases.map((cs) => (
              <button
                key={cs.id}
                type="button"
                onClick={() => setSelectedCaseId(cs.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-left text-[11px] cursor-pointer',
                  cs.id === activeCase?.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {cs.number}. {cs.title}
              </button>
            ))}
          </div>
          {activeCase ? (
            <article className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">#{activeCase.number} · {activeCase.category}</Badge>
                <Badge tone="ok">{activeCase.difficulty}</Badge>
                <Badge tone="neutral">Educational reference design</Badge>
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{activeCase.title}</h3>
              <p className="text-[var(--text-secondary)]"><strong>A. Problem:</strong> {activeCase.problemDefinition}</p>
              <p className="text-[var(--text-secondary)]"><strong>C. Capacity:</strong> {activeCase.capacityEstimate}</p>
              <p className="text-[var(--text-secondary)]"><strong>D. APIs:</strong> {activeCase.apiDesign.join(' | ')}</p>
              <p className="text-[var(--text-secondary)]"><strong>E. Data Model:</strong> {activeCase.dataModel}</p>
              <p className="text-[var(--text-secondary)]"><strong>F. HLD:</strong> {activeCase.architectureSummary}</p>
              <p className="text-[var(--text-secondary)]"><strong>G. Workflows:</strong> {activeCase.workflows.join(' ')}</p>
              <p className="text-[var(--text-muted)]"><strong>H. Scaling:</strong> {activeCase.scaling} | <strong>I. Reliability:</strong> {activeCase.reliability}</p>
              <p className="text-[var(--text-muted)]"><strong>J. Security:</strong> {activeCase.security} | <strong>K. Trade-offs:</strong> {activeCase.costAndTradeoffs}</p>
              <p className="text-[var(--text-muted)]"><strong>L. Interview Tip:</strong> {activeCase.interviewDiscussion}</p>
              <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-[11px]">
                <strong>M. Reference Walkthrough:</strong> {activeCase.referenceSolution}
              </div>
            </article>
          ) : null}
        </div>
      ) : null}

      {subTab === 'lld' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[620px] overflow-y-auto pr-1">
            {SD_LLD_EXERCISES_25.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setSelectedLldId(ex.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-left text-[11px] cursor-pointer',
                  ex.id === activeLld.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {ex.number}. {ex.title} ({ex.language})
              </button>
            ))}
          </div>
          <article className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">LLD #{activeLld.number}</Badge>
              <Badge tone="ok">{activeLld.difficulty}</Badge>
              <Badge tone="neutral">{activeLld.patternsUsed.join(', ')}</Badge>
            </div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">{activeLld.title}</h3>
            <p className="text-[var(--text-secondary)]">{activeLld.requirements}</p>
            <p className="text-[11px] text-[var(--text-muted)]"><strong>Entities:</strong> {activeLld.entities.join(', ')} | <strong>States:</strong> {activeLld.stateTransitions}</p>
            <p className="text-[11px] text-[var(--text-muted)]"><strong>Interfaces:</strong> {activeLld.interfacesAndMethods.join(' · ')}</p>
            <p className="text-[11px] text-[var(--text-muted)]"><strong>Concurrency &amp; Persistence:</strong> {activeLld.concurrencyAndPersistence}</p>
            <pre className="overflow-x-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono-tabular text-[11px] text-[var(--text-primary)]">{activeLld.codeSnippet}</pre>
            <p className="text-[11px] text-[var(--text-secondary)]"><strong>Unit tests:</strong> {activeLld.unitTestCases.join(' · ')}</p>
            <p className="text-[11px] text-[var(--text-muted)]"><strong>Alternatives:</strong> {activeLld.alternatives}</p>
          </article>
        </div>
      ) : null}

      {subTab === 'projects' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {SD_PROJECTS_20.map((p) => (
            <div key={p.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="accent">#{p.number} · {p.courseId}</Badge>
                <Badge tone="neutral">{p.difficulty}</Badge>
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</h3>
              <p className="text-[var(--text-secondary)]">{p.problemStatement}</p>
              <div className="text-[11px] text-[var(--text-muted)]"><strong>Deliverables:</strong> {p.deliverables.join(' · ')}</div>
              {p.starterCodeFile ? <div className="font-mono-tabular text-[10.5px] text-[var(--accent)]">{p.starterCodeFile}</div> : null}
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'calcs' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SD_CALCULATIONS_22.map((c) => (
            <article key={c.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{c.number}. {c.title}</h3>
              <div className="font-mono-tabular text-[11px] text-[var(--accent)]">{c.formula}</div>
              <p className="text-[var(--text-secondary)]"><strong>Example:</strong> {c.workedExample}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Mistake:</strong> {c.commonMistake}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Practice:</strong> {c.practice.question} <em>({c.practice.answer})</em></p>
            </article>
          ))}
        </div>
      ) : null}

      {subTab === 'diagrams' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto pr-1">
            {SD_DIAGRAMS_104.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDiagramId(d.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-left text-[11px] cursor-pointer',
                  d.id === activeDiagram.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {d.number}. {d.title}
              </button>
            ))}
          </div>
          <div className="min-w-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <StructuredDiagram
              diagram={{
                id: activeDiagram.id,
                title: `${activeDiagram.number}. ${activeDiagram.title}`,
                kind: activeDiagram.kind,
                caption: activeDiagram.purpose,
                explanation: activeDiagram.explanation,
                items: activeDiagram.items,
                messages: activeDiagram.messages,
                table: activeDiagram.table,
              }}
            />
          </div>
        </div>
      ) : null}

      {subTab === 'paths' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {SD_LEARNING_PATHS_12.map((path) => (
            <div key={path.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{path.title}</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">{path.audience} · ~{path.estimatedHours}h</p>
              <div className="font-mono-tabular text-[11px] text-[var(--accent)]">{path.courseIds.join(' -> ')}</div>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Milestone:</strong> {path.milestone}</p>
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'qa' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <span>Showing {visibleQa.length} of {SD_QUESTIONS_120.length} original scenario items (page {safeQaPage + 1}/{qaPages})</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={safeQaPage === 0} onClick={() => setQaPage((p) => Math.max(0, p - 1))}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={safeQaPage >= qaPages - 1} onClick={() => setQaPage((p) => Math.min(qaPages - 1, p + 1))}>Next</Button>
            </div>
          </div>
          <div className="space-y-2.5">
            {visibleQa.map((q) => (
              <article key={q.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">{q.courseId}</Badge>
                  <Badge tone="neutral">{q.category}</Badge>
                  <Badge tone="ok">{q.difficulty}</Badge>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{q.question}</h3>
                <p className="text-[var(--text-secondary)]">{q.answer}</p>
                <p className="text-[11px] text-[var(--text-muted)]"><strong>Reasoning:</strong> {q.reasoning} | <strong>Mistake:</strong> {q.commonMistake}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {subTab === 'glossary' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <span>Showing {visibleGloss.length} of {SD_GLOSSARY.length} glossary entries (page {safeGlossPage + 1}/{glossPages})</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={safeGlossPage === 0} onClick={() => setGlossaryPage((p) => Math.max(0, p - 1))}>Previous</Button>
              <Button size="sm" variant="secondary" disabled={safeGlossPage >= glossPages - 1} onClick={() => setGlossaryPage((p) => Math.min(glossPages - 1, p + 1))}>Next</Button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {visibleGloss.map((g) => (
              <div key={g.term} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">{g.term}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">{g.shortDef}</span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">{g.detail}</p>
                <p className="text-[10.5px] text-[var(--text-muted)]"><strong>Mistake:</strong> {g.misconception}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
