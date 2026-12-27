import { ArrowLeft } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import { getPublishedEngineeringCase } from '@/data/engineering-cases';
import { getPublishedStudioProject } from '@/data/studio-projects';
import { STUDIO_REFERENCE_ARCHITECTURES, blueprintForReference } from '@/domain/workbench/references';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { RWE_IMPLEMENTATION_LABS_24 } from '@/data/real-world-projects/implementation-labs';
import { isSafeHttpUrl } from '@/domain/projects-portfolio';
import { saveCodeExample } from '@/domain/knowledge/actions';
import { loadPracticeProgress, savePracticeProgress, STUDIO_WORKFLOW_STEPS } from '@/domain/practices/progress';
import {
  canMarkStudioComplete,
  loadStudioProgress,
  saveStudioProgress,
  startStudioProject,
  studioStatusLabel,
  type StudioProjectProgress,
} from '@/domain/studio-progress';

export function StudioProjectReader({
  projectId,
  onBack,
  onOpenLesson,
  onOpenCase,
  onOpenCollaborationPlan,
  onOpenWorkbench,
}: {
  projectId: string;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenCollaborationPlan?: (projectId: string) => void;
  onOpenWorkbench?: (blueprint: import('@/domain/schema').Blueprint) => void;
}) {
  const project = getPublishedStudioProject(projectId);
  const [progress, setProgress] = useState<StudioProjectProgress>(() => loadStudioProgress(projectId));
  const [phaseId, setPhaseId] = useState(project?.phases[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  const phase = project?.phases.find((item) => item.id === phaseId) ?? project?.phases[0];
  const completion = useMemo(
    () => (project ? canMarkStudioComplete(project, progress) : { ok: false, missingPhases: [], missingAcceptance: [] }),
    [project, progress],
  );

  if (!project) {
    return (
      <div className="scroll-pane flex-1 p-6">
        <div className="mx-auto max-w-[760px] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Project unavailable</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            This project is unpublished or does not exist. The public studio lists published projects only.
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={onBack}>
            Back to Project Studio
          </Button>
        </div>
      </div>
    );
  }

  const persist = (next: StudioProjectProgress) => {
    saveStudioProgress(next);
    setProgress(loadStudioProgress(project.id));
  };

  const begin = () => {
    setError(null);
    startStudioProject(project.id);
    persist({
      ...loadStudioProgress(project.id),
      status: progress.status === 'revisited' ? 'revisited' : progress.status === 'not_started' ? 'started' : progress.status,
    });
  };

  const togglePhase = (id: string) => {
    const exists = progress.phasesCompleted.includes(id);
    const phasesCompleted = exists
      ? progress.phasesCompleted.filter((item) => item !== id)
      : [...progress.phasesCompleted, id];
    persist({
      ...progress,
      phasesCompleted,
      status: progress.status === 'completed' ? 'revisited' : 'in_progress',
    });
  };

  const toggleAcceptance = (id: string) => {
    const exists = progress.acceptanceChecked.includes(id);
    persist({
      ...progress,
      acceptanceChecked: exists
        ? progress.acceptanceChecked.filter((item) => item !== id)
        : [...progress.acceptanceChecked, id],
      lastValidationAt: new Date().toISOString(),
      status: progress.status === 'completed' ? 'revisited' : 'in_progress',
    });
  };

  const markComplete = () => {
    if (!completion.ok) {
      setError('Completion needs every phase and every acceptance check. Reaching the last phase is not enough.');
      return;
    }
    setError(null);
    persist({ ...progress, status: 'completed' });
  };

  const savePortfolio = () => {
    if (!isSafeHttpUrl(progress.repoUrl) || !isSafeHttpUrl(progress.demoUrl)) {
      setError('Repository and demo URLs must be empty or start with http:// or https://.');
      return;
    }
    setError(null);
    persist(progress);
  };

  return (
    <div className="scroll-pane flex-1">
      <article className="mx-auto flex max-w-[900px] flex-col gap-8 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer hover-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Project Studio
          </button>
          <span className="text-xs text-[var(--text-muted)]">{project.estimatedHours} hour estimate</span>
        </div>

        <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{project.difficulty}</Badge>
            <Badge tone="neutral">{project.category}</Badge>
            <Badge tone="neutral">{studioStatusLabel(progress.status)}</Badge>
          </div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)] md:text-[30px]">
            {project.title}
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[var(--text-secondary)]">{project.shortDescription}</p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{project.problem}</p>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{project.whyItMatters}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={begin}>
              {progress.status === 'not_started' ? 'Start project' : 'Continue project'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => persist({ ...progress, status: 'submitted_for_review' })}>
              Mark submitted for local review
            </Button>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Submitted for review means you recorded a local review request. No reviewer account or repository inspection runs.
          </p>
        </header>

        <Section title="Learning objectives">
          <List items={project.learningObjectives} />
        </Section>

        <Section title="Prerequisites and skills">
          <p className="text-sm text-[var(--text-secondary)]">Required skills: {project.requiredSkills.join(', ')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.prerequisites.map((lessonId) => (
              <Button key={lessonId} variant="secondary" size="sm" onClick={() => onOpenLesson(lessonId)}>
                {lessonTitle(lessonId)}
              </Button>
            ))}
          </div>
        </Section>

        <Section title="Specification">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Functional requirements</h3>
          <List items={project.requirements.functional} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Non-functional requirements</h3>
          <List items={project.requirements.nonFunctional} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Technical constraints</h3>
          <List items={project.requirements.constraints} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Acceptance criteria</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {project.requirements.acceptance.map((item) => (
              <li key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <label className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={progress.acceptanceChecked.includes(item.id)}
                    onChange={() => toggleAcceptance(item.id)}
                  />
                  <span>
                    <span className="font-medium text-[var(--text-primary)]">{item.statement}</span>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">{item.howToVerify}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Checking a box records your local claim that you ran the check. The web app does not execute the test.
          </p>
        </Section>

        <Section title="Architecture">
          {onOpenWorkbench ? (
            <div className="mb-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
              <p className="text-xs text-[var(--text-secondary)]">
                Open a starter architecture in the Playground, simulate it, and record the design against this project. The canvas does not run the starter code.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => {
                  const ref = STUDIO_REFERENCE_ARCHITECTURES.find((item) => item.id === project.id);
                  const blueprint = ref ? blueprintForReference(ref) : undefined;
                  if (!blueprint) return;
                  const current = loadStudioProgress(project.id);
                  saveStudioProgress({
                    ...current,
                    decisions: `${current.decisions}\nWorkbench design: ${blueprint.name}`.trim().slice(0, 2000),
                    updatedAt: new Date().toISOString(),
                  });
                  onOpenWorkbench(blueprint);
                }}
              >
                Design architecture in Playground
              </Button>
            </div>
          ) : null}
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{project.architecture.overview}</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{project.architecture.whyThisShape}</p>
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Alternatives</h3>
          <ul className="mt-2 flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
            {project.architecture.alternatives.map((item) => (
              <li key={item.name}>
                <span className="font-medium text-[var(--text-primary)]">{item.name}.</span> {item.limitation}
              </li>
            ))}
          </ul>
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Data flow</h3>
          <List items={project.architecture.dataFlow} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">API design</h3>
          <List items={project.architecture.apiDesign} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Data design</h3>
          <List items={project.architecture.dataDesign} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Failure boundaries</h3>
          <List items={project.architecture.failureBoundaries} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Security</h3>
          <List items={project.architecture.security} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Scaling</h3>
          <List items={project.architecture.scaling} />
          <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">Trade-offs</h3>
          <List items={project.architecture.tradeoffs} />
        </Section>

        <Section title="Implementation phases">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Project phases">
            {project.phases.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={phase?.id === item.id}
                onClick={() => setPhaseId(item.id)}
                className={`pressable min-h-[44px] rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  phase?.id === item.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {item.number}. {item.title}
              </button>
            ))}
          </div>
          {phase ? (
            <div className="mt-4 flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{phase.title}</h3>
              <List items={phase.objectives} />
              <List items={phase.instructions} />
              <p className="text-sm text-[var(--text-secondary)]">Expected output: {phase.expectedOutput}</p>
              <p className="text-sm text-[var(--text-secondary)]">Files: {phase.filesToCreate.join(', ')}</p>
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">Validation</h4>
              <List items={phase.validationSteps} />
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">Common mistakes</h4>
              <List items={phase.commonMistakes} />
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">Completion criteria</h4>
              <List items={phase.completionCriteria} />
              <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={progress.phasesCompleted.includes(phase.id)}
                  onChange={() => togglePhase(phase.id)}
                />
                Record this phase as done in this browser
              </label>
            </div>
          ) : null}
        </Section>

        <Section title="Starter and local setup">
          <p className="text-sm text-[var(--text-secondary)]">{project.starter.notes}</p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Path: {project.starter.path}</p>
          <List items={project.starter.setupCommands} />
          <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--code-border)] bg-[var(--code-bg)] p-3 text-xs text-[var(--text-primary)]">
            {project.starter.smokeCommand}
            {'\n'}
            {project.starter.acceptanceCommand}
          </pre>
          <Button
            className="mt-3"
            variant="secondary"
            size="sm"
            onClick={() =>
              saveCodeExample({
                title: `${project.title} starter commands`,
                language: 'bash',
                code: [...project.starter.setupCommands, project.starter.smokeCommand, project.starter.acceptanceCommand].join('\n'),
                explanation: project.starter.notes,
                topic: project.title,
                sourceKind: 'project',
                sourceId: project.id,
              })
            }
          >
            Save starter commands
          </Button>
        </Section>

        <Section title="Validation">
          <ul className="flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
            {project.validation.map((item) => (
              <li key={item.id}>
                <span className="font-medium text-[var(--text-primary)]">{item.kind}.</span> {item.proves}
                <pre className="mt-1 overflow-x-auto text-xs">{item.command}</pre>
              </li>
            ))}
          </ul>
          <label className="mt-3 flex flex-col gap-1 text-xs">
            <span className="font-medium text-[var(--text-primary)]">Validation notes</span>
            <Textarea
              value={progress.validationNotes}
              onChange={(event) => setProgress({ ...progress, validationNotes: event.target.value })}
              onBlur={() => persist(progress)}
              aria-label="Validation notes"
            />
          </label>
        </Section>

        <Section title="Quality checklist">
          <List items={project.qualityChecklist} />
        </Section>

        {onOpenCollaborationPlan ? (
          <Section title="Team planning">
            <p className="text-sm text-[var(--text-secondary)]">
              Write a personal plan for roles, milestones, and handover. Live team workspaces need accounts and a shared
              database. This plan stays in this browser.
            </p>
            <Button className="mt-3" size="sm" variant="secondary" onClick={() => onOpenCollaborationPlan(project.id)}>
              Open personal project plan
            </Button>
          </Section>
        ) : null}

        <Section title="Professional workflow">
          <p className="text-sm text-[var(--text-secondary)]">
            Apply these practices on this project. Checking a step records local intent. It does not run Git, tests, or a release for you.
          </p>
          <StudioWorkflowChecks projectId={project.id} />
        </Section>

        <Section title="Optional extensions">
          {project.extensions.map((extension) => (
            <div key={extension.id} className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{extension.title}</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{extension.whenUseful}</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Cost: {extension.operationalCost}</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{extension.instructions}</p>
              <label className="mt-2 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <input
                  type="checkbox"
                  checked={progress.extensionsAttempted.includes(extension.id)}
                  onChange={() => {
                    const exists = progress.extensionsAttempted.includes(extension.id);
                    persist({
                      ...progress,
                      extensionsAttempted: exists
                        ? progress.extensionsAttempted.filter((id) => id !== extension.id)
                        : [...progress.extensionsAttempted, extension.id],
                    });
                  }}
                />
                Record this extension as attempted
              </label>
            </div>
          ))}
        </Section>

        <Section title="Evaluation rubric">
          <p className="text-sm text-[var(--text-secondary)]">
            Score your own work from 1 to 3. The platform does not assign a perfect score automatically.
          </p>
          {project.rubric.map((criterion) => (
            <div key={criterion.id} className="mt-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{criterion.title}</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Weak: {criterion.weak}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Acceptable: {criterion.acceptable}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Strong: {criterion.strong}</p>
              <label className="mt-2 flex items-center gap-2 text-xs">
                <span>Self score</span>
                <select
                  value={progress.rubricScores[criterion.id] ?? ''}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    persist({
                      ...progress,
                      rubricScores: { ...progress.rubricScores, [criterion.id]: value },
                    });
                  }}
                  aria-label={`${criterion.title} self score`}
                  className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2"
                >
                  <option value="">Not scored</option>
                  <option value="1">1 weak</option>
                  <option value="2">2 acceptable</option>
                  <option value="3">3 strong</option>
                </select>
              </label>
            </div>
          ))}
        </Section>

        <Section title="Educational shortcuts">
          <List items={project.educationalShortcuts} />
        </Section>

        <Section title="Related lessons and cases">
          <div className="flex flex-wrap gap-2">
            {project.relatedLessonIds.map((lessonId) => (
              <Button key={lessonId} variant="secondary" size="sm" onClick={() => onOpenLesson(lessonId)}>
                {lessonTitle(lessonId)}
              </Button>
            ))}
            {project.relatedCaseIds.map((caseId) => {
              const study = getPublishedEngineeringCase(caseId);
              return study ? (
                <Button key={caseId} variant="secondary" size="sm" onClick={() => onOpenCase(caseId)}>
                  {study.title}
                </Button>
              ) : null;
            })}
          </div>
        </Section>

        <Section title="Related exercises">
          <p className="text-sm text-[var(--text-secondary)]">
            These Step 22 implementation labs stay in Curriculum, Projects and Portfolio, Impl Labs.
            The studio lists the canonical lab. It does not copy the lab text.
          </p>
          <ul className="mt-2 flex flex-col gap-2 text-sm text-[var(--text-secondary)]">
            {project.relatedExerciseIds.map((exerciseId) => {
              const lab = RWE_IMPLEMENTATION_LABS_24.find((item) => item.id === exerciseId);
              return (
                <li key={exerciseId}>
                  <span className="font-medium text-[var(--text-primary)]">{lab?.title ?? exerciseId}</span>
                  {lab ? <span className="mt-1 block text-xs text-[var(--text-muted)]">{lab.objective}</span> : null}
                </li>
              );
            })}
          </ul>
        </Section>

        <Section title="Project report prompts">
          <List items={project.reportPrompts} />
        </Section>

        <Section title="Portfolio notes">
          <p className="text-sm text-[var(--text-secondary)]">
            These notes stay private in this browser. A repository link is stored as text. Ownership is not verified.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-[var(--text-primary)]">Technical decisions</span>
              <Textarea
                value={progress.decisions}
                onChange={(event) => setProgress({ ...progress, decisions: event.target.value })}
                aria-label="Technical decisions"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-[var(--text-primary)]">Lessons learned</span>
              <Textarea
                value={progress.lessonsLearned}
                onChange={(event) => setProgress({ ...progress, lessonsLearned: event.target.value })}
                aria-label="Lessons learned"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-[var(--text-primary)]">Skills developed</span>
              <Input
                value={progress.skillsDeveloped.join(', ')}
                onChange={(event) =>
                  setProgress({
                    ...progress,
                    skillsDeveloped: event.target.value.split(',').map((item) => item.trim()).filter(Boolean),
                  })
                }
                aria-label="Skills developed"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-[var(--text-primary)]">Repository link</span>
              <Input
                value={progress.repoUrl}
                onChange={(event) => setProgress({ ...progress, repoUrl: event.target.value })}
                aria-label="Repository link"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-[var(--text-primary)]">Demonstration link</span>
              <Input
                value={progress.demoUrl}
                onChange={(event) => setProgress({ ...progress, demoUrl: event.target.value })}
                aria-label="Demonstration link"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={savePortfolio}>
                Save portfolio notes
              </Button>
              <Button variant="primary" size="sm" onClick={markComplete}>
                Mark project complete
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => persist({ ...progress, status: 'revisited' })}
              >
                Mark revisited
              </Button>
            </div>
            {error ? (
              <p className="text-sm text-[var(--status-danger)]" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </Section>
      </article>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold text-[var(--text-primary)]">{title}</h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function lessonTitle(lessonId: string): string {
  return PUBLISHED_LESSON_SEARCH_INDEX.find((lesson) => lesson.id === lessonId)?.title ?? lessonId;
}

function StudioWorkflowChecks({ projectId }: { projectId: string }) {
  const [checked, setChecked] = useState<string[]>(() => loadPracticeProgress().studioWorkflow[projectId] ?? []);

  return (
    <div className="flex flex-col gap-2">
      {STUDIO_WORKFLOW_STEPS.map((step) => (
        <label key={step} className="flex items-start gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={checked.includes(step)}
            onChange={() => {
              const next = checked.includes(step) ? checked.filter((item) => item !== step) : [...checked, step];
              setChecked(next);
              const progress = loadPracticeProgress();
              savePracticeProgress({
                ...progress,
                studioWorkflow: { ...progress.studioWorkflow, [projectId]: next },
              });
            }}
          />
          <span>{step}</span>
        </label>
      ))}
    </div>
  );
}
