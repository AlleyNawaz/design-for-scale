import { ArrowLeft } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { StructuredDiagram } from '@/components/curriculum/structured-diagram';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPublishedEngineeringCase } from '@/data/engineering-cases';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { STRUCTURED_LEARNING_PATHS } from '@/domain/learning/catalog';
import { claimKindLabel, evidenceLabel } from '@/domain/engineering-case';
import { saveWorkspaceNote } from '@/domain/knowledge/actions';
import { useLearning } from '@/state/learning-store';
import { CASE_REFERENCE_ARCHITECTURES, blueprintForReference } from '@/domain/workbench/references';
import { CaseChallengePanel } from './case-challenge-panel';

export function CaseReader({
  caseId,
  onBack,
  onOpenLesson,
  onOpenCase,
  onOpenPracticeLab,
  onOpenWorkbench,
}: {
  caseId: string;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenPracticeLab: (labId: string) => void;
  onOpenWorkbench?: (blueprint: import('@/domain/schema').Blueprint) => void;
}) {
  const study = getPublishedEngineeringCase(caseId);
  const { completedCaseStudies, toggleCaseStudyDone } = useLearning();
  const [answers, setAnswers] = useState<Record<string, number>>({});

  if (!study) {
    return (
      <div className="scroll-pane flex-1 p-6">
        <div className="mx-auto max-w-[760px] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">Case study unavailable</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            This case is unpublished or does not exist. The public library lists published cases only.
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={onBack}>
            Back to case library
          </Button>
        </div>
      </div>
    );
  }

  const done = completedCaseStudies.includes(study.id);
  const pathTitles = study.relatedPathIds
    .map((id) => STRUCTURED_LEARNING_PATHS.find((path) => path.id === id)?.title)
    .filter(Boolean);

  return (
    <div className="scroll-pane flex-1">
      <article className="mx-auto flex max-w-[860px] flex-col gap-8 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="pressable inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] cursor-pointer hover-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to case library
          </button>
          <span className="text-xs text-[var(--text-muted)]">{study.estimatedReadingMinutes} min read</span>
        </div>

        <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={study.evidenceClass === 'hypothetical_scenario' ? 'warn' : 'accent'}>
              {evidenceLabel(study.evidenceClass)}
            </Badge>
            <Badge tone="neutral" className="capitalize">
              {study.difficulty}
            </Badge>
            <span className="text-xs text-[var(--text-muted)]">{study.domain}</span>
          </div>
          <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.025em] text-[var(--text-primary)] md:text-[30px]">
            {study.title}
          </h1>
          <p className="text-[14.5px] leading-relaxed text-[var(--text-secondary)]">{study.shortDescription}</p>
          {study.evidenceClass === 'hypothetical_scenario' ? (
            <p className="rounded-[var(--radius-sm)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
              Hypothetical engineering scenario. This design is for teaching. It is not a documented production architecture.
            </p>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              Documented claims below cite public sources. Historical material is labeled with its publication date.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" className="self-start" onClick={() => toggleCaseStudyDone(study.id)}>
              {done ? 'Marked studied' : 'Mark studied'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                saveWorkspaceNote({
                  title: `${study.title} notes`,
                  content: study.shortDescription,
                  topic: study.domain,
                  sourceKind: 'case',
                  sourceId: study.id,
                })
              }
            >
              Save case note
            </Button>
          </div>
        </header>

        <Section title="Learning objectives">
          <List items={study.learningObjectives} />
        </Section>

        <Section title="Recommended study sequence">
          <ol className="list-decimal pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {study.studySequence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </Section>

        <Section title="Problem background">
          <Prose label="System" text={study.problemBackground.system} />
          <Prose label="Purpose" text={study.problemBackground.purpose} />
          <Prose label="Users" text={study.problemBackground.users} />
          <Prose label="Problem" text={study.problemBackground.problem} />
          <Prose label="Why this case matters" text={study.problemBackground.whyInteresting} />
        </Section>

        <Section title="Requirements">
          <ReqBlock title="Functional" items={study.requirements.functional} />
          <ReqBlock title="Non-functional" items={study.requirements.nonFunctional} />
          <ReqBlock title="Performance" items={study.requirements.performance} />
          <ReqBlock title="Availability" items={study.requirements.availability} />
          <ReqBlock title="Security" items={study.requirements.security} />
          <ReqBlock title="Data" items={study.requirements.data} />
          <ReqBlock title="Operational" items={study.requirements.operational} />
        </Section>

        <Section title="Claim classification">
          <ul className="flex flex-col gap-2">
            {study.claims.map((claim) => (
              <li key={claim.statement} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <Badge tone="neutral">{claimKindLabel(claim.kind)}</Badge>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{claim.statement}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Architecture">
          {onOpenWorkbench ? (
            <div className="mb-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
              <p className="text-xs text-[var(--text-secondary)]">
                Open a simplified teaching topology for this case. Verified public facts stay in the case text. The canvas uses educational assumptions and is not a confidential company architecture.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-2"
                onClick={() => {
                  const ref =
                    CASE_REFERENCE_ARCHITECTURES.find((item) => item.id === study.id) ??
                    CASE_REFERENCE_ARCHITECTURES.find((item) => item.id === 'ecs-url-shortener');
                  const blueprint = ref ? blueprintForReference(ref) : undefined;
                  if (blueprint) onOpenWorkbench(blueprint);
                }}
              >
                Explore architecture in Playground
              </Button>
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {study.architecture.components.map((component) => (
              <div key={component.name} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{component.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{component.responsibility}</p>
              </div>
            ))}
          </div>
          <ReqBlock title="Data flow" items={study.architecture.dataFlow} />
          <ReqBlock title="Communication" items={study.architecture.communication} />
          <ReqBlock title="Storage" items={study.architecture.storage} />
          <ReqBlock title="External dependencies" items={study.architecture.externalDependencies} />
          <ReqBlock title="Failure boundaries" items={study.architecture.failureBoundaries} />
        </Section>

        <Section title="Architecture diagrams">
          <div className="flex flex-col gap-4">
            {study.diagrams.map((diagram) => (
              <StructuredDiagram key={diagram.id} diagram={diagram} />
            ))}
          </div>
        </Section>

        <Section title="Engineering decision records">
          <div className="flex flex-col gap-4">
            {study.decisions.map((decision) => (
              <article key={decision.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{decision.title}</h3>
                <Prose label="Context" text={decision.context} />
                <Prose label="Problem" text={decision.problem} />
                <ReqBlock title="Constraints" items={decision.constraints} />
                <div className="mt-2">
                  <h4 className="text-xs font-semibold text-[var(--text-primary)]">Alternatives</h4>
                  <ul className="mt-1 flex flex-col gap-1 text-xs text-[var(--text-secondary)]">
                    {decision.alternatives.map((alternative) => (
                      <li key={alternative.name}>
                        <span className="font-medium text-[var(--text-primary)]">{alternative.name}.</span> {alternative.summary}
                      </li>
                    ))}
                  </ul>
                </div>
                <Prose label="Chosen approach" text={decision.chosenApproach} />
                <Prose label="Reasoning" text={decision.reasoning} />
                <ReqBlock title="Trade-offs" items={decision.tradeoffs} />
                <ReqBlock title="Risks" items={decision.risks} />
                <ReqBlock title="Consequences" items={decision.consequences} />
                <ReqBlock title="Reconsider when" items={decision.reconsiderWhen} />
              </article>
            ))}
          </div>
        </Section>

        {study.scalingChallenges.length > 0 ? (
          <Section title="Scaling challenges">
            <List items={study.scalingChallenges} />
          </Section>
        ) : null}

        <Section title="Failure scenarios">
          <div className="flex flex-col gap-3">
            {study.failureScenarios.map((failure) => (
              <div key={failure.title} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{failure.title}</h3>
                <Prose label="What happens" text={failure.whatHappens} />
                <Prose label="Architecture response" text={failure.architectureResponse} />
                <Prose label="Remaining vulnerability" text={failure.remainingVulnerability} />
              </div>
            ))}
          </div>
        </Section>

        {study.incident ? (
          <Section title="Incident analysis">
            <p className="text-xs text-[var(--text-muted)]">
              {study.incident.label === 'hypothetical'
                ? 'Hypothetical incident. The timeline is invented for teaching.'
                : 'Documented incident. Details come from the cited public report.'}
            </p>
            <Prose label="Triggering event" text={study.incident.triggeringEvent} />
            <Prose label="Root cause" text={study.incident.rootCause} />
            <ReqBlock title="Contributing factors" items={study.incident.contributingFactors} />
            <Prose label="Detection" text={study.incident.detection} />
            <Prose label="Detection failure" text={study.incident.detectionFailure} />
            <Prose label="Customer impact" text={study.incident.customerImpact} />
            <Prose label="Recovery" text={study.incident.recovery} />
            <Prose label="Recovery failure" text={study.incident.recoveryFailure} />
            <Prose label="Communication" text={study.incident.communication} />
            <ReqBlock title="Prevention" items={study.incident.prevention} />
            <ReqBlock title="Follow-up" items={study.incident.followUp} />
          </Section>
        ) : null}

        {study.capacity ? (
          <Section title="Capacity estimation">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{study.capacity.title}</h3>
            <ReqBlock title="Assumptions" items={study.capacity.assumptions} />
            <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                    <th className="px-3 py-2 font-medium">Step</th>
                    <th className="px-3 py-2 font-medium">Formula</th>
                    <th className="px-3 py-2 font-medium">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {study.capacity.steps.map((step) => (
                    <tr key={step.label} className="border-b border-[var(--border-subtle)]">
                      <td className="px-3 py-2 font-medium text-[var(--text-primary)]">{step.label}</td>
                      <td className="px-3 py-2 text-[var(--text-secondary)]">{step.formula}</td>
                      <td className="px-3 py-2 text-[var(--text-secondary)]">{step.result}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Prose label="Uncertainty" text={study.capacity.uncertainty} />
          </Section>
        ) : null}

        {study.cost ? (
          <Section title="Cost drivers">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{study.cost.title}</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Currency: {study.cost.currency}. Pricing date: {study.cost.pricingDate}. Region: {study.cost.region}.
            </p>
            <ReqBlock title="Pricing assumptions" items={study.cost.pricingAssumptions} />
            <ReqBlock title="Infrastructure assumptions" items={study.cost.infrastructureAssumptions} />
            <ReqBlock title="Drivers" items={study.cost.drivers} />
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{study.cost.note}</p>
          </Section>
        ) : null}

        <Section title="Practical challenges">
          <div className="flex flex-col gap-4">
            {study.challenges.map((challenge) => (
              <CaseChallengePanel
                key={challenge.id}
                challenge={challenge}
                onOpenPracticeLab={onOpenPracticeLab}
              />
            ))}
          </div>
        </Section>

        <Section title="Assessment questions">
          <div className="flex flex-col gap-4">
            {study.assessmentQuestions.map((question) => {
              const chosen = answers[question.id];
              return (
                <fieldset key={question.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3">
                  <legend className="text-sm font-semibold text-[var(--text-primary)]">{question.question}</legend>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {question.options.map((option, index) => (
                      <label key={option} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                        <input
                          type="radio"
                          name={question.id}
                          checked={chosen === index}
                          onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: index }))}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  {chosen !== undefined ? (
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {chosen === question.correctIndex ? 'Correct. ' : 'Review this point. '}
                      {question.explanation}
                    </p>
                  ) : null}
                </fieldset>
              );
            })}
          </div>
        </Section>

        <Section title="Engineering lessons">
          <ReqBlock title="Important lessons" items={study.lessons.important} />
          <ReqBlock title="Common misconceptions" items={study.lessons.misconceptions} />
          <ReqBlock title="Trade-offs" items={study.lessons.tradeoffs} />
          <ReqBlock title="Practical recommendations" items={study.lessons.recommendations} />
          <ReqBlock title="Related concepts" items={study.lessons.relatedConcepts} />
          <ReqBlock title="Questions for further thought" items={study.lessons.furtherQuestions} />
        </Section>

        <Section title="Related curriculum">
          <div className="flex flex-wrap gap-2">
            {study.relatedLessonIds.map((lessonId) => {
              const title = PUBLISHED_LESSON_SEARCH_INDEX.find((lesson) => lesson.id === lessonId)?.title ?? lessonId;
              return (
                <Button key={lessonId} variant="secondary" size="sm" onClick={() => onOpenLesson(lessonId)}>
                  Open {lessonId}: {title}
                </Button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--text-muted)]">Learning paths: {pathTitles.join(', ')}</p>
          <p className="text-xs text-[var(--text-muted)]">Glossary: {study.glossaryTerms.join(', ')}</p>
          <div className="flex flex-wrap gap-2">
            {study.followUpCaseIds.map((followUpId) => {
              const followUp = getPublishedEngineeringCase(followUpId);
              if (!followUp) return null;
              return (
                <Button key={followUpId} variant="ghost" size="sm" onClick={() => onOpenCase(followUpId)}>
                  Next: {followUp.title}
                </Button>
              );
            })}
          </div>
        </Section>

        {study.sources.length > 0 ? (
          <Section title="Sources">
            <ul className="flex flex-col gap-3">
              {study.sources.map((source) => (
                <li key={source.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs">
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[var(--accent)] underline-offset-2 hover:underline"
                  >
                    {source.title}
                  </a>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    {source.publisher}
                    {source.publicationDate ? ` · ${source.publicationDate}` : ''}
                    {` · accessed ${source.accessedOn} · ${source.sourceClass} source`}
                  </p>
                  <List items={source.claims} />
                  {source.limitation ? <p className="mt-1 text-[var(--text-muted)]">{source.limitation}</p> : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </article>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold tracking-[-0.015em] text-[var(--text-primary)]">{title}</h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function ReqBlock({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-xs font-semibold text-[var(--text-primary)]">{title}</h3>
      <List items={items} />
    </div>
  );
}

function Prose({ label, text }: { label: string; text: string }) {
  return (
    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
      <span className="font-medium text-[var(--text-primary)]">{label}. </span>
      {text}
    </p>
  );
}
