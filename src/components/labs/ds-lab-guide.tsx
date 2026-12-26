import clsx from 'clsx';

export function DsLabGuide({
  objective,
  caveat,
  experiments,
  exercises,
}: {
  objective: string;
  caveat?: string;
  experiments: string[];
  exercises: Array<{ q: string; solution: string }>;
}) {
  return (
    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
        <h3 className="font-semibold text-[var(--text-primary)]">Objective &amp; guided experiments</h3>
        <p className="mt-1 text-[var(--text-secondary)]">{objective}</p>
        <ul className="mt-2 list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
          {experiments.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        {caveat ? (
          <p className="mt-2.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[11px] text-[var(--text-muted)]">
            <strong>Model scope:</strong> {caveat}
          </p>
        ) : null}
      </div>
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
        <h3 className="font-semibold text-[var(--text-primary)]">Practice exercises</h3>
        <div className="mt-2 flex flex-col gap-2">
          {exercises.map((ex, i) => (
            <details
              key={ex.q}
              className={clsx(
                'rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2',
              )}
            >
              <summary className="cursor-pointer font-medium text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
                {i + 1}. {ex.q}
              </summary>
              <p className="mt-1.5 text-[var(--text-secondary)]">{ex.solution}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
