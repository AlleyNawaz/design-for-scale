import { CheckCircle2, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';

export interface ExerciseSpec {
  id: string;
  title: string;
  prompt: string;
  placeholder?: string;
  hints: string[];
  solution: string;
  verificationNote?: string;
}

export function ExerciseCard({
  exercise,
  completed,
  onToggleComplete,
}: {
  exercise: ExerciseSpec;
  completed: boolean;
  onToggleComplete: (exerciseId: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const reset = () => {
    setDraft('');
    setRevealedHints(0);
    setShowSolution(false);
  };

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{exercise.title}</h3>
            {completed ? <Badge tone="ok">Solved</Badge> : <Badge tone="neutral">Practice</Badge>}
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            {exercise.prompt}
          </p>
        </div>
      </div>

      <Textarea
        rows={3}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={exercise.placeholder ?? 'Work through your reasoning, numbers, or code here before revealing the solution...'}
        aria-label={`Draft answer for ${exercise.title}`}
        className="font-mono-tabular text-xs"
      />

      <div className="flex flex-wrap items-center gap-2">
        {exercise.hints.length > 0 ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setRevealedHints((h) => Math.min(exercise.hints.length, h + 1))}
            disabled={revealedHints >= exercise.hints.length}
          >
            <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warn)]" />
            <span>
              {revealedHints < exercise.hints.length
                ? `Hint (${revealedHints}/${exercise.hints.length})`
                : 'All hints shown'}
            </span>
          </Button>
        ) : null}

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowSolution((v) => !v)}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{showSolution ? 'Hide solution' : 'Show worked solution'}</span>
        </Button>

        <Button
          variant={completed ? 'secondary' : 'primary'}
          size="sm"
          onClick={() => onToggleComplete(exercise.id)}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{completed ? 'Completed' : 'Mark solved'}</span>
        </Button>

        {(draft || revealedHints > 0 || showSolution) ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Reset exercise ${exercise.title}`}
            onClick={reset}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        ) : null}
      </div>

      {revealedHints > 0 ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
          <div className="font-semibold text-[var(--status-warn)]">Hints</div>
          <ul className="mt-1 list-disc pl-4 flex flex-col gap-1 leading-relaxed">
            {exercise.hints.slice(0, revealedHints).map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {showSolution ? (
        <div className="rounded-[var(--radius-sm)] border border-[var(--status-ok-border)] bg-[var(--status-ok-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
          <div className="font-semibold text-[var(--status-ok)]">Worked solution</div>
          <pre className="mt-1.5 whitespace-pre-wrap font-mono-tabular text-[12px] leading-relaxed text-[var(--text-primary)]">
            {exercise.solution}
          </pre>
          {exercise.verificationNote ? (
            <p className="mt-2 border-t border-[var(--status-ok-border)] pt-1.5 text-[11px] text-[var(--text-secondary)]">
              Check: {exercise.verificationNote}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
