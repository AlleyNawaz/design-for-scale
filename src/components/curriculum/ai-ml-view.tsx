import clsx from 'clsx';
import { BookOpen, Cpu, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { StructuredDiagram } from '@/components/curriculum/structured-diagram';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AI_CASE_STUDIES_20,
  AI_DIAGRAMS_64,
  AI_GLOSSARY_40,
  AI_LEARNING_PATHS_14,
  AI_ML_LAB_SPECS,
  AI_PROJECTS_29,
  loadAllAiCourses,
  type AiCourse,
} from '@/data/ai-ml';

type AiSubTab = 'courses' | 'paths' | 'projects' | 'cases' | 'diagrams' | 'glossary';

export function AiMlView({
  onOpenLesson,
  onOpenAiLabs,
  onOpenAiEngineering,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenAiLabs?: () => void;
  onOpenAiEngineering?: () => void;
}) {
  const [subTab, setSubTab] = useState<AiSubTab>('courses');
  const [courses, setCourses] = useState<AiCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('AI-01');
  const [selectedDiagramId, setSelectedDiagramId] = useState(AI_DIAGRAMS_64[0].id);

  useEffect(() => {
    loadAllAiCourses().then(setCourses);
  }, []);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const activeDiagram = AI_DIAGRAMS_64.find((d) => d.id === selectedDiagramId) ?? AI_DIAGRAMS_64[0];

  return (
    <div className="flex flex-col gap-5 text-xs">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              AI, Machine Learning, LLMs &amp; Production AI (Step 18)
            </h2>
          </div>
          <p className="mt-1 max-w-[72ch] text-[var(--text-secondary)]">
            35 courses across 8 levels covering math, Python/NumPy, classical ML, PyTorch 2.16.0, CV, NLP, RecSys, RL, Transformers, LoRA/QLoRA, DPO, vLLM 0.36.0, RAG, bounded Agents, MLflow 3.x MLOps, OWASP LLM Top 10:2026, evals, and 20 enterprise architectures.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onOpenAiEngineering ? (
            <Button size="sm" variant="primary" onClick={onOpenAiEngineering} className="shrink-0">
              Open AI engineering
            </Button>
          ) : null}
          {onOpenAiLabs ? (
            <Button size="sm" variant="secondary" onClick={onOpenAiLabs} className="shrink-0">
              Open {AI_ML_LAB_SPECS.length} AI &amp; ML Labs
            </Button>
          ) : null}
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="AI and ML programme sections">
        {([
          ['courses', 'Courses (35)'],
          ['paths', `Learning Paths (${AI_LEARNING_PATHS_14.length})`],
          ['projects', `Projects (${AI_PROJECTS_29.length})`],
          ['cases', `Case Studies (${AI_CASE_STUDIES_20.length})`],
          ['diagrams', `Diagrams (${AI_DIAGRAMS_64.length})`],
          ['glossary', `Glossary (${AI_GLOSSARY_40.length})`],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            onClick={() => setSubTab(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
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
        <div className="grid grid-cols-1 lg:grid-cols-[295px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1.5 max-h-[680px] overflow-y-auto pr-1">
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
                <p className="text-[11px] text-[var(--text-muted)]"><strong>Scope note:</strong> {activeCourse.dedupNote}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCourse.pairedCoreLessons.map((lid) => (
                    <Button key={lid} size="sm" variant="secondary" onClick={() => onOpenLesson(lid)}>
                      <BookOpen className="h-3 w-3" />
                      <span>Core lesson {lid}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {activeCourse.architectures ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {activeCourse.architectures.map((arch) => (
                    <div key={arch.title} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                      <div className="font-semibold text-[var(--text-primary)]">{arch.title}</div>
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{arch.summary}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {arch.keyControls.map((ctrl) => (
                          <span key={ctrl} className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">{ctrl}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="space-y-3">
                {activeCourse.lessons.map((lesson) => (
                  <section key={lesson.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[var(--text-primary)]">{lesson.title}</h4>
                      <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{lesson.minutes} min</span>
                    </div>
                    <p className="text-[var(--text-secondary)]">{lesson.summary}</p>
                    {lesson.formula ? (
                      <div className="overflow-x-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-tabular text-[11px] text-[var(--accent)]">
                        {lesson.formula}
                      </div>
                    ) : null}
                    <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-secondary)]">
                      {lesson.explanation.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      <strong>Misconception:</strong> {lesson.misconception} | <strong>Trade-off:</strong> {lesson.tradeoff}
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

      {subTab === 'paths' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {AI_LEARNING_PATHS_14.map((path) => (
            <div key={path.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{path.title}</h3>
              <p className="text-[11px] text-[var(--text-secondary)]">{path.targetLearner}</p>
              <div className="font-mono-tabular text-[11px] text-[var(--accent)]">{path.courseIds.join(' -> ')}</div>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Milestone:</strong> {path.milestone}</p>
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'projects' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {AI_PROJECTS_29.map((p) => (
            <div key={p.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="accent">#{p.number} · {p.category}</Badge>
                <Badge tone="neutral">{p.difficulty}</Badge>
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</h3>
              <p className="text-[var(--text-secondary)]">{p.problemStatement}</p>
              <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{p.testedExampleFile}</div>
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'cases' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {AI_CASE_STUDIES_20.map((cs) => (
            <article key={cs.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{cs.number}. {cs.title}</h3>
                <Badge tone={cs.sourceType === 'publicly_documented_architecture' ? 'ok' : 'neutral'}>
                  {cs.sourceType === 'publicly_documented_architecture' ? 'Publicly documented' : 'Educational simulation'}
                </Badge>
              </div>
              <p className="text-[var(--text-secondary)]"><strong>Problem:</strong> {cs.problem}</p>
              <p className="text-[var(--text-secondary)]"><strong>Architecture:</strong> {cs.architecture}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Trade-offs:</strong> {cs.tradeoffs}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Failure &amp; recovery:</strong> {cs.failureScenario} {cs.recovery}</p>
            </article>
          ))}
        </div>
      ) : null}

      {subTab === 'diagrams' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto pr-1">
            {AI_DIAGRAMS_64.map((d) => (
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

      {subTab === 'glossary' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {AI_GLOSSARY_40.map((g) => (
            <div key={g.term} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{g.term}</span>
                <button type="button" onClick={() => onOpenLesson(g.lessonRef)} className="font-mono-tabular text-[10px] text-[var(--accent)] cursor-pointer hover:underline">
                  {g.lessonRef}
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">{g.definition}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
