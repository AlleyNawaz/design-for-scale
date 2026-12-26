import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import type { CaseChallenge } from '@/domain/engineering-case';
import { submissionHasSubstance } from '@/domain/assessment/system-design';
import { useLearning } from '@/state/learning-store';

export function CaseChallengePanel({
  challenge,
  onOpenPracticeLab,
}: {
  challenge: CaseChallenge;
  onOpenPracticeLab?: (labId: string) => void;
}) {
  const { designLabSubmissions, saveDesignLabSubmission } = useLearning();
  const saved = designLabSubmissions[challenge.id];
  const [requirements, setRequirements] = useState(saved?.requirements ?? '');
  const [architecture, setArchitecture] = useState(saved?.architecture ?? '');
  const [tradeoffs, setTradeoffs] = useState(saved?.tradeoffs ?? '');
  const [error, setError] = useState<string | null>(null);
  const [showReference, setShowReference] = useState(Boolean(saved));

  return (
    <section
      id={`challenge-${challenge.id}`}
      className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3"
      aria-labelledby={`challenge-title-${challenge.id}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 id={`challenge-title-${challenge.id}`} className="text-sm font-semibold text-[var(--text-primary)]">
          {challenge.title}
        </h3>
        <Badge tone="accent">{challenge.kind.replaceAll('_', ' ')}</Badge>
      </div>
      <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">{challenge.prompt}</p>
      <div>
        <h4 className="text-xs font-semibold text-[var(--text-primary)]">Requirements</h4>
        <ul className="mt-1 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {challenge.requirements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-xs font-semibold text-[var(--text-primary)]">Alternatives to compare</h4>
        <ul className="mt-1 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {challenge.alternatives.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-[var(--text-primary)]">Your requirements and constraints</span>
        <Textarea
          rows={3}
          value={requirements}
          onChange={(event) => setRequirements(event.target.value)}
          aria-label={`${challenge.title} requirements`}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-[var(--text-primary)]">Your chosen approach</span>
        <Textarea
          rows={3}
          value={architecture}
          onChange={(event) => setArchitecture(event.target.value)}
          aria-label={`${challenge.title} approach`}
        />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-[var(--text-primary)]">Trade-offs and failure handling</span>
        <Textarea
          rows={3}
          value={tradeoffs}
          onChange={(event) => setTradeoffs(event.target.value)}
          aria-label={`${challenge.title} trade-offs`}
        />
      </label>
      {error ? <p className="text-xs text-[var(--status-danger)]">{error}</p> : null}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            const draft = { requirements, architecture, tradeoffs };
            if (!submissionHasSubstance(draft)) {
              setError('Write requirements, approach, and trade-offs before saving. Architecture work is reviewed against criteria, not auto-graded as one correct design.');
              return;
            }
            setError(null);
            saveDesignLabSubmission({
              labId: challenge.id,
              requirements,
              estimates: saved?.estimates ?? '',
              dataModel: saved?.dataModel ?? '',
              architecture,
              tradeoffs,
              failures: saved?.failures ?? '',
              selfScores: saved?.selfScores ?? {},
              submittedAt: new Date().toISOString(),
            });
            setShowReference(true);
          }}
        >
          Submit decision
        </Button>
        {challenge.relatedPracticeLabId && onOpenPracticeLab ? (
          <Button variant="secondary" size="sm" onClick={() => onOpenPracticeLab(challenge.relatedPracticeLabId!)}>
            Open related Practice lab
          </Button>
        ) : null}
      </div>
      <div>
        <h4 className="text-xs font-semibold text-[var(--text-primary)]">Evaluation criteria</h4>
        <ul className="mt-1 list-disc pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {challenge.evaluationCriteria.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      {showReference ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <h4 className="text-xs font-semibold text-[var(--text-primary)]">Reference discussion</h4>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{challenge.referenceDiscussion}</p>
        </div>
      ) : (
        <p className="text-xs text-[var(--text-muted)]">Submit a written decision to compare it with the reference discussion.</p>
      )}
    </section>
  );
}
