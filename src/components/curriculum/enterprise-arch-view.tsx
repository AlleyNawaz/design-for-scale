import clsx from 'clsx';
import { BookOpen, Building2, ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { StructuredDiagram } from '@/components/curriculum/structured-diagram';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  EA_CASE_STUDIES_25,
  EA_DIAGRAMS_62,
  EA_GLOSSARY_42,
  EA_LAB_SPECS,
  EA_LEARNING_PATHS_10,
  EA_PROJECTS_20,
  EA_QUESTIONS_60,
  loadAllEaCourses,
  type EaCourse,
} from '@/data/enterprise-arch';

type EaSubTab = 'courses' | 'paths' | 'projects' | 'cases' | 'diagrams' | 'qa' | 'glossary';

const QA_PAGE_SIZE = 15;

export function EnterpriseArchView({
  onOpenLesson,
  onOpenEaLabs,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenEaLabs?: () => void;
}) {
  const [subTab, setSubTab] = useState<EaSubTab>('courses');
  const [courses, setCourses] = useState<EaCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('EA-01');
  const [selectedDiagramId, setSelectedDiagramId] = useState(EA_DIAGRAMS_62[0].id);
  const [qaDifficulty, setQaDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced' | 'expert'>('all');
  const [qaPage, setQaPage] = useState(0);

  useEffect(() => {
    loadAllEaCourses().then(setCourses);
  }, []);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const activeDiagram = EA_DIAGRAMS_62.find((d) => d.id === selectedDiagramId) ?? EA_DIAGRAMS_62[0];

  const filteredQa = useMemo(() => {
    if (qaDifficulty === 'all') return EA_QUESTIONS_60;
    return EA_QUESTIONS_60.filter((q) => q.difficulty === qaDifficulty);
  }, [qaDifficulty]);

  const totalQaPages = Math.max(1, Math.ceil(filteredQa.length / QA_PAGE_SIZE));
  const safeQaPage = Math.min(qaPage, totalQaPages - 1);
  const visibleQa = filteredQa.slice(safeQaPage * QA_PAGE_SIZE, (safeQaPage + 1) * QA_PAGE_SIZE);

  return (
    <div className="flex flex-col gap-5 text-xs">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Enterprise Software Architecture &amp; Technical Leadership (Step 20)
            </h2>
          </div>
          <p className="mt-1 max-w-[74ch] text-[var(--text-secondary)]">
            36 courses spanning systems thinking, TOGAF/Zachman/FEAF, capability mapping, advanced DDD, Event Storming, modular monoliths, microservices, EDA, CQRS/ES, multi-tenant SaaS, IDPs, Zero Trust, AI governance, ADRs/C4, ATAM/fitness functions, Strangler Fig modernization, and Principal engineering leadership.
          </p>
        </div>
        {onOpenEaLabs ? (
          <Button size="sm" variant="primary" onClick={onOpenEaLabs} className="shrink-0">
            Open {EA_LAB_SPECS.length} Architecture Labs
          </Button>
        ) : null}
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Enterprise architecture programme sections">
        {([
          ['courses', 'Courses (36)'],
          ['paths', `Learning Paths (${EA_LEARNING_PATHS_10.length})`],
          ['projects', `Projects (${EA_PROJECTS_20.length})`],
          ['cases', `Case Studies (${EA_CASE_STUDIES_25.length})`],
          ['diagrams', `Diagrams (${EA_DIAGRAMS_62.length})`],
          ['qa', `Q&A (${EA_QUESTIONS_60.length})`],
          ['glossary', `Glossary (${EA_GLOSSARY_42.length})`],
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
          {EA_LEARNING_PATHS_10.map((path) => (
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
          {EA_PROJECTS_20.map((p) => (
            <div key={p.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="accent">#{p.number} · {p.courseId}</Badge>
                <Badge tone="neutral">{p.difficulty}</Badge>
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</h3>
              <p className="text-[var(--text-secondary)]">{p.problemStatement}</p>
              <ul className="list-disc pl-4 text-[11px] text-[var(--text-muted)] space-y-0.5">
                {p.deliverables.map((d) => <li key={d}>{d}</li>)}
              </ul>
              {p.starterCodeFile ? (
                <div className="font-mono-tabular text-[10.5px] text-[var(--accent)]">{p.starterCodeFile}</div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'cases' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {EA_CASE_STUDIES_25.map((cs) => (
            <article key={cs.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{cs.number}. {cs.title}</h3>
                <Badge tone={cs.sourceType === 'publicly_documented_practice' ? 'ok' : 'neutral'}>
                  {cs.sourceType === 'publicly_documented_practice' ? 'Public practice' : 'Educational simulation'}
                </Badge>
              </div>
              <p className="text-[var(--text-secondary)]"><strong>Context:</strong> {cs.businessContext}</p>
              <p className="text-[var(--text-secondary)]"><strong>Approach:</strong> {cs.chosenApproach}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Trade-offs:</strong> {cs.tradeoffs}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Failure &amp; lesson:</strong> {cs.failureScenario} {cs.lessonsLearned}</p>
            </article>
          ))}
        </div>
      ) : null}

      {subTab === 'diagrams' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-4">
          <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto pr-1">
            {EA_DIAGRAMS_62.map((d) => (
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

      {subTab === 'qa' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 'beginner', 'intermediate', 'advanced', 'expert'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setQaDifficulty(lvl);
                    setQaPage(0);
                  }}
                  className={clsx(
                    'pressable rounded-[var(--radius-sm)] border px-2.5 py-1 text-[11px] capitalize cursor-pointer',
                    qaDifficulty === lvl
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              Showing {visibleQa.length} of {filteredQa.length} original scenario items (page {safeQaPage + 1}/{totalQaPages})
            </span>
          </div>

          <div className="space-y-2.5">
            {visibleQa.map((item) => (
              <article key={item.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">{item.courseId}</Badge>
                  <Badge tone="neutral">{item.topic}</Badge>
                  <Badge tone="ok">{item.difficulty}</Badge>
                  <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">{item.id}</span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{item.question}</h3>
                <p className="text-[var(--text-secondary)]">{item.answer}</p>
                <p className="text-[11px] text-[var(--text-muted)]"><strong>Example:</strong> {item.example}</p>
                <p className="text-[11px] text-[var(--text-muted)]"><strong>Follow-up:</strong> {item.followUp}</p>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button size="sm" variant="secondary" disabled={safeQaPage === 0} onClick={() => setQaPage((p) => Math.max(0, p - 1))}>
              Previous
            </Button>
            <Button size="sm" variant="secondary" disabled={safeQaPage >= totalQaPages - 1} onClick={() => setQaPage((p) => Math.min(totalQaPages - 1, p + 1))}>
              Next
            </Button>
          </div>
        </div>
      ) : null}

      {subTab === 'glossary' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {EA_GLOSSARY_42.map((g) => (
            <div key={g.term} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{g.term}</span>
                <button type="button" onClick={() => onOpenLesson(g.lessonRef)} className="font-mono-tabular text-[10px] text-[var(--accent)] cursor-pointer hover:underline">
                  {g.lessonRef}
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">{g.definition}</p>
              <p className="text-[10.5px] text-[var(--text-muted)]">{g.example}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
