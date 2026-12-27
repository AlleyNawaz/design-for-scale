import clsx from 'clsx';
import { BookOpen, ExternalLink, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StructuredDiagram } from '@/components/curriculum/structured-diagram';
import {
  CYBER_CASE_STUDIES_20,
  CYBER_DIAGRAMS_34,
  CYBER_GLOSSARY,
  CYBER_PROJECTS_15,
  loadAllCyberCourses,
  type CyberCourse,
} from '@/data/cybersecurity';

type CyberSubTab = 'courses' | 'projects' | 'cases' | 'diagrams' | 'glossary';

export function CybersecurityView({
  onOpenLesson,
  onOpenCyberLabs,
  onOpenSecurityEngineering,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCyberLabs?: () => void;
  onOpenSecurityEngineering?: () => void;
}) {
  const [subTab, setSubTab] = useState<CyberSubTab>('courses');
  const [courses, setCourses] = useState<CyberCourse[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('CYB-01');
  const [selectedDiagramId, setSelectedDiagramId] = useState<string>(CYBER_DIAGRAMS_34[0].id);

  useEffect(() => {
    loadAllCyberCourses().then((loaded) => setCourses(loaded));
  }, []);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0];
  const activeDiagram = CYBER_DIAGRAMS_34.find((d) => d.id === selectedDiagramId) ?? CYBER_DIAGRAMS_34[0];

  return (
    <div className="flex flex-col gap-5 text-xs">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--accent)] shrink-0" />
            <h2 className="text-base font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              Cybersecurity Engineering Programme (Step 14)
            </h2>
          </div>
          <p className="mt-1 max-w-[70ch] text-[var(--text-secondary)]">
            20 courses aligned with OWASP Top 10:2025, OWASP API Top 10:2023, OWASP LLM Top 10:2026, RFC 9700, NIST SP 800-63B-4, NIST CSF 2.0, and Zero Trust architecture. All labs and projects use isolated, authorized synthetic data. The 2025 LLM list is previous.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          {onOpenSecurityEngineering ? (
            <Button size="sm" variant="primary" onClick={onOpenSecurityEngineering}>
              Open security engineering
            </Button>
          ) : null}
          {onOpenCyberLabs ? (
            <Button size="sm" variant="secondary" onClick={onOpenCyberLabs}>
              Open 30 Security Labs
            </Button>
          ) : null}
        </div>
      </header>

      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Cybersecurity programme sections">
        {([
          ['courses', 'Courses (20)'],
          ['projects', 'Projects (15)'],
          ['cases', 'Case Studies (20)'],
          ['diagrams', 'Diagrams (34)'],
          ['glossary', `Glossary (${CYBER_GLOSSARY.length})`],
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
        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4">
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
                  <Badge tone="neutral">{activeCourse.level}</Badge>
                  <span className="text-[11px] text-[var(--text-muted)]">{activeCourse.estimatedHours}h · Prereqs: {activeCourse.prerequisites.join(', ')}</span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  Course {activeCourse.number}: {activeCourse.title}
                </h3>
                <p className="text-[var(--text-secondary)]">{activeCourse.summary}</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  <strong>Standards:</strong> {activeCourse.standardsReferenced.join(' · ')} | <strong>Integration:</strong> {activeCourse.dedupNote}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCourse.pairedCoreLessons.map((lid) => (
                    <Button key={lid} size="sm" variant="secondary" onClick={() => onOpenLesson(lid)}>
                      <BookOpen className="h-3 w-3" />
                      <span>Core lesson {lid}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {activeCourse.walkthroughs ? (
                <div className="space-y-2">
                  <h4 className="font-semibold text-[var(--text-primary)]">Domain Walkthroughs / Reference Architectures</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {activeCourse.walkthroughs.map((w) => (
                      <div key={w.title} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5">
                        <div className="font-semibold text-[var(--text-primary)]">{w.title}</div>
                        <p className="mt-0.5 text-[var(--text-secondary)]">{w.summary}</p>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">Controls: {w.keyControls.join(', ')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {activeCourse.modules.map((mod) => (
                <div key={mod.id} className="space-y-3">
                  <h4 className="font-semibold text-[var(--text-primary)]">{mod.title}</h4>
                  {mod.lessons.map((lesson) => (
                    <div key={lesson.id} className="space-y-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-[var(--text-primary)]">{lesson.id}: {lesson.title}</div>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">{lesson.minutes} min</span>
                      </div>
                      <p className="text-[var(--text-secondary)]">{lesson.summary}</p>
                      <p className="text-[var(--text-secondary)]"><strong>Why it matters:</strong> {lesson.whyItMatters}</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-secondary)]">
                        {lesson.objectives.map((o) => <li key={o}>{o}</li>)}
                      </ul>
                      <div className="space-y-1">
                        {lesson.explanation.map((p) => <p key={p} className="leading-relaxed text-[var(--text-primary)]">{p}</p>)}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
                          <div className="font-semibold text-[var(--status-danger)]">Unsafe: {lesson.unsafeVsSafe.label}</div>
                          <code className="mt-1 block break-words text-[11px]">{lesson.unsafeVsSafe.unsafe}</code>
                        </div>
                        <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
                          <div className="font-semibold text-[var(--status-ok)]">Safe pattern</div>
                          <code className="mt-1 block break-words text-[11px]">{lesson.unsafeVsSafe.safe}</code>
                        </div>
                      </div>
                      <details className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2">
                        <summary className="cursor-pointer font-medium">Exercise &amp; Quiz Check: {lesson.exercise.prompt}</summary>
                        <div className="mt-1.5 space-y-1 text-[var(--text-secondary)]">
                          <p><strong>Solution:</strong> {lesson.exercise.solution}</p>
                          <p><strong>Quiz:</strong> {lesson.quiz.question} -&gt; <em>{lesson.quiz.options[lesson.quiz.correctIndex]}</em>. {lesson.quiz.explanation}</p>
                          <p><strong>Interview prompt:</strong> {lesson.interviewPrompt}</p>
                        </div>
                      </details>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {lesson.references.map((r) => (
                          <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[var(--accent)] hover:underline">
                            <span>{r.title}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </article>
          ) : (
            <div className="rounded border border-[var(--border-subtle)] p-6 text-center text-[var(--text-muted)]">
              Loading cybersecurity curriculum...
            </div>
          )}
        </div>
      ) : null}

      {subTab === 'projects' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CYBER_PROJECTS_15.map((p) => (
            <div key={p.id} className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-[var(--text-primary)]">{p.number}. {p.title}</h3>
                <Badge tone="neutral">{p.courseId}</Badge>
              </div>
              <p className="text-[var(--text-secondary)]">{p.problemStatement}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Architecture:</strong> {p.architecture}</p>
              <pre className="overflow-x-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2 text-[11px]">{p.codeExample}</pre>
              <p className="text-[11px] text-[var(--status-ok)]">Tested module: examples/security-projects/{p.testedExampleFile}</p>
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'cases' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {CYBER_CASE_STUDIES_20.map((cs) => (
            <div key={cs.id} className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-[var(--text-primary)]">{cs.number}. {cs.title}</h3>
                <Badge tone={cs.sourceType === 'publicly_documented_incident' ? 'accent' : 'neutral'}>
                  {cs.sourceType === 'publicly_documented_incident' ? 'Public incident' : 'Simulation'}
                </Badge>
              </div>
              <p className="text-[var(--text-secondary)]"><strong>Weakness:</strong> {cs.securityWeakness}</p>
              <p className="text-[var(--text-secondary)]"><strong>Root cause:</strong> {cs.rootCause}</p>
              <p className="text-[var(--text-secondary)]"><strong>Remediation:</strong> {cs.remediation}</p>
              <p className="text-[11px] text-[var(--text-muted)]"><strong>Controls:</strong> {cs.preventiveControls.join(' · ')}</p>
              {cs.sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[var(--accent)] hover:underline">
                  <span>Source: {s.title}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          ))}
        </div>
      ) : null}

      {subTab === 'diagrams' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {CYBER_DIAGRAMS_34.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDiagramId(d.id)}
                className={clsx(
                  'rounded-[var(--radius-sm)] border px-2 py-1 text-[11px] cursor-pointer',
                  d.id === activeDiagram.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {d.number}. {d.title}
              </button>
            ))}
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <StructuredDiagram
              diagram={{
                id: activeDiagram.id,
                kind: activeDiagram.kind,
                title: `${activeDiagram.number}. ${activeDiagram.title}`,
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {CYBER_GLOSSARY.map((g) => (
            <div key={g.term} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{g.term}</span>
                <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">{g.courseId}</span>
              </div>
              <p className="mt-1 text-[var(--text-secondary)]">{g.definition}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
