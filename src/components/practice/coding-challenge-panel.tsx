import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { PRACTICE_CODING_CHALLENGES } from '@/data/assessment/coding-challenges';
import { CODING_CAPABILITY_NOTE, evaluateCodingTrace } from '@/domain/assessment/coding';
import { nextHint } from '@/domain/assessment/quiz-session';
import { useLearning } from '@/state/learning-store';

export function CodingChallengePanel({
  lessonId,
  onOpenLesson,
}: {
  lessonId?: string | null;
  onOpenLesson: (lessonId: string) => void;
}) {
  const { codingDrafts, saveCodingDraft } = useLearning();
  const challenges = useMemo(
    () =>
      lessonId
        ? PRACTICE_CODING_CHALLENGES.filter((item) => item.relatedLessonIds.includes(lessonId))
        : PRACTICE_CODING_CHALLENGES,
    [lessonId],
  );
  const [activeId, setActiveId] = useState(challenges[0]?.id ?? '');
  const challenge = challenges.find((item) => item.id === activeId) ?? challenges[0];
  const [predictedOutput, setPredictedOutput] = useState('');
  const [approach, setApproach] = useState('');
  const [complexity, setComplexity] = useState('');
  const [hintCount, setHintCount] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof evaluateCodingTrace> | null>(null);

  if (!challenge) {
    return (
      <p className="text-sm text-[var(--text-secondary)]">
        No coding trace is linked to this lesson. Open the full coding list or return to the lesson exercise.
      </p>
    );
  }

  const draft = codingDrafts[challenge.id] ?? '';
  const hint = nextHint(challenge.hints, hintCount);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{CODING_CAPABILITY_NOTE}</p>
      <div className="flex flex-wrap gap-1.5">
        {challenges.map((item) => (
          <Button
            key={item.id}
            variant={item.id === challenge.id ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setActiveId(item.id);
              setPredictedOutput('');
              setApproach('');
              setComplexity('');
              setHintCount(0);
              setResult(null);
            }}
          >
            {item.title}
          </Button>
        ))}
      </div>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{challenge.title}</h2>
          <Badge tone="neutral">{challenge.difficulty}</Badge>
          <Badge tone="warn">Non-execution mode</Badge>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">{challenge.objective}</p>
        <p className="text-[13px] text-[var(--text-primary)]">{challenge.statement}</p>
        <p className="text-xs text-[var(--text-muted)]">{challenge.constraints}</p>
        <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
          Example input: {challenge.exampleInput}
        </p>
        <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
          Example output: {challenge.exampleOutput}
        </p>
        <label className="text-xs font-medium text-[var(--text-primary)]" htmlFor="coding-draft">
          Draft solution (stored locally, not executed)
        </label>
        <Textarea
          id="coding-draft"
          rows={8}
          className="font-mono-tabular text-xs"
          value={draft}
          onChange={(event) => saveCodingDraft(challenge.id, event.target.value)}
        />
        <label className="text-xs font-medium text-[var(--text-primary)]" htmlFor="coding-output">
          Predicted sample output
        </label>
        <Textarea
          id="coding-output"
          rows={2}
          className="font-mono-tabular text-xs"
          value={predictedOutput}
          onChange={(event) => setPredictedOutput(event.target.value)}
        />
        <label className="text-xs font-medium text-[var(--text-primary)]" htmlFor="coding-approach">
          Approach
        </label>
        <Textarea id="coding-approach" rows={3} value={approach} onChange={(event) => setApproach(event.target.value)} />
        <label className="text-xs font-medium text-[var(--text-primary)]" htmlFor="coding-complexity">
          Expected complexity
        </label>
        <Textarea
          id="coding-complexity"
          rows={2}
          value={complexity}
          onChange={(event) => setComplexity(event.target.value)}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={hintCount >= challenge.hints.length}
            onClick={() => setHintCount(hint.nextCount)}
          >
            {hintCount === 0 ? 'Show hint' : 'Next hint'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setResult(evaluateCodingTrace(challenge, { predictedOutput, approach, complexity }))}
          >
            Check sample trace
          </Button>
        </div>
        {hintCount > 0 ? (
          <ol className="list-decimal pl-4 text-xs text-[var(--text-secondary)]">
            {challenge.hints.slice(0, hintCount).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        ) : null}
        {result ? (
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-secondary)]">
            <p>{result.note}</p>
            <p className="mt-1">
              Sample output: {result.correctOutput ? 'matches the published example' : 'does not match the published example'}.
            </p>
            {result.issues.map((issue) => (
              <p key={issue}>{issue}</p>
            ))}
            <p className="mt-1">Reference approach: {challenge.referenceApproach}</p>
            <p>Target complexity: {challenge.expectedComplexity}</p>
            {challenge.relatedLessonIds[0] ? (
              <Button variant="secondary" size="sm" className="mt-2" onClick={() => onOpenLesson(challenge.relatedLessonIds[0])}>
                Open related lesson
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
