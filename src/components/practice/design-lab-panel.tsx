import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { SYSTEM_DESIGN_PRACTICE_LABS } from '@/data/assessment/system-design-labs';
import type { LabId } from '@/data/curriculum/types';
import { nextHint } from '@/domain/assessment/quiz-session';
import {
  scoreSystemDesignSelfAssessment,
  submissionHasSubstance,
  type SystemDesignSubmission,
} from '@/domain/assessment/system-design';
import { useLearning } from '@/state/learning-store';

const EMPTY: Omit<SystemDesignSubmission, 'labId' | 'submittedAt'> = {
  requirements: '',
  estimates: '',
  dataModel: '',
  architecture: '',
  tradeoffs: '',
  failures: '',
  selfScores: {},
};

export function DesignLabPanel({
  lessonId,
  preferredLabId = null,
  onOpenLesson,
  onOpenLab,
}: {
  lessonId?: string | null;
  preferredLabId?: string | null;
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: LabId) => void;
}) {
  const { designLabSubmissions, saveDesignLabSubmission } = useLearning();
  const labs = useMemo(
    () =>
      preferredLabId
        ? SYSTEM_DESIGN_PRACTICE_LABS
        : lessonId
          ? SYSTEM_DESIGN_PRACTICE_LABS.filter((lab) => lab.relatedLessonIds.includes(lessonId))
          : SYSTEM_DESIGN_PRACTICE_LABS,
    [lessonId, preferredLabId],
  );
  const [activeId, setActiveId] = useState(preferredLabId ?? labs[0]?.id ?? '');

  useEffect(() => {
    if (preferredLabId) setActiveId(preferredLabId);
  }, [preferredLabId]);
  const lab = labs.find((item) => item.id === activeId) ?? labs[0];
  const saved = lab ? designLabSubmissions[lab.id] : undefined;
  const [draft, setDraft] = useState(saved ?? EMPTY);
  const [hintCount, setHintCount] = useState(0);
  const [showReference, setShowReference] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!lab) {
    return (
      <p className="text-sm text-[var(--text-secondary)]">
        No system design practice lab is linked to this lesson. Open the full design list to choose a scenario.
      </p>
    );
  }

  const rubric = scoreSystemDesignSelfAssessment(draft.selfScores);
  const hint = nextHint(lab.hints, hintCount);

  const update = (patch: Partial<typeof draft>) => setDraft((prev) => ({ ...prev, ...patch }));

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        These labs ask for a written design. The platform does not auto-grade architecture decisions as one correct answer.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {labs.map((item) => (
          <Button
            key={item.id}
            variant={item.id === lab.id ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setActiveId(item.id);
              setDraft(designLabSubmissions[item.id] ?? EMPTY);
              setHintCount(0);
              setShowReference(false);
              setError(null);
            }}
          >
            {item.title}
          </Button>
        ))}
      </div>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{lab.title}</h2>
          <Badge tone="neutral">Rubric review</Badge>
        </div>
        <p className="text-[13px] text-[var(--text-primary)]">{lab.problem}</p>
        <div>
          <h3 className="font-semibold text-[var(--text-primary)]">Business requirements</h3>
          <ul className="mt-1 list-disc pl-4 text-[var(--text-secondary)]">
            {lab.businessRequirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--text-primary)]">Functional and non-functional requirements</h3>
          <ul className="mt-1 list-disc pl-4 text-[var(--text-secondary)]">
            {[...lab.functionalRequirements, ...lab.nonFunctionalRequirements].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--text-primary)]">Deliverables and design questions</h3>
          <ul className="mt-1 list-disc pl-4 text-[var(--text-secondary)]">
            {[...lab.deliverables, ...lab.designQuestions].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-[var(--text-primary)]">Constraints and trade-offs</h3>
          <ul className="mt-1 list-disc pl-4 text-[var(--text-secondary)]">
            {[...lab.constraints, ...lab.tradeoffs].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        {(
          [
            ['requirements', 'Requirement notes'],
            ['estimates', 'Traffic and storage estimates'],
            ['dataModel', 'Data model'],
            ['architecture', 'Architecture'],
            ['tradeoffs', 'Trade-off reasoning'],
            ['failures', 'Failure handling'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="font-medium text-[var(--text-primary)]">{label}</span>
            <Textarea rows={3} value={draft[key]} onChange={(event) => update({ [key]: event.target.value })} />
          </label>
        ))}
        <div>
          <h3 className="font-semibold text-[var(--text-primary)]">Self-review rubric</h3>
          <p className="mt-1 text-[var(--text-muted)]">Score each dimension from 1 to 5 after you write the design. These are your scores, not an automated judgment.</p>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            {lab.rubric.map((dimension) => (
              <label key={dimension.id} className="flex flex-col gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-2">
                <span className="font-medium text-[var(--text-primary)]">{dimension.label}</span>
                <span className="text-[var(--text-muted)]">{dimension.prompt}</span>
                <select
                  aria-label={`${dimension.label} score`}
                  className="h-8 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2"
                  value={draft.selfScores[dimension.id] ?? ''}
                  onChange={(event) =>
                    update({
                      selfScores: { ...draft.selfScores, [dimension.id]: Number(event.target.value) },
                    })
                  }
                >
                  <option value="">Not scored</option>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
        {error ? <p className="text-[var(--status-danger)]">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={hintCount >= lab.hints.length}
            onClick={() => setHintCount(hint.nextCount)}
          >
            {hintCount === 0 ? 'Show hint' : 'Next hint'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (!submissionHasSubstance(draft)) {
                setError('Write requirements, architecture, and trade-offs before saving. Open-ended design is not scored from empty fields.');
                return;
              }
              setError(null);
              saveDesignLabSubmission({
                labId: lab.id,
                ...draft,
                submittedAt: new Date().toISOString(),
              });
              setShowReference(true);
            }}
          >
            Save design and compare
          </Button>
        </div>
        {hintCount > 0 ? (
          <ol className="list-decimal pl-4 text-[var(--text-secondary)]">
            {lab.hints.slice(0, hintCount).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        ) : null}
        {showReference ? (
          <div className="rounded-[var(--radius-sm)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] p-3">
            <p className="font-semibold text-[var(--text-primary)]">Reference discussion</p>
            <p className="mt-1 text-[var(--text-secondary)]">{lab.referenceDiscussion}</p>
            <p className="mt-2 text-[var(--text-muted)]">{rubric.note}</p>
            {rubric.average !== null ? <p className="mt-1">Your rubric average: {rubric.average} / 5</p> : null}
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {lab.relatedLessonIds.map((id) => (
            <Button key={id} variant="secondary" size="sm" onClick={() => onOpenLesson(id)}>
              Open {id}
            </Button>
          ))}
          {lab.relatedLabIds.map((id) => (
            <Button key={id} variant="secondary" size="sm" onClick={() => onOpenLab(id as LabId)}>
              Open related lab
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
