import clsx from 'clsx';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  tone?: 'accent' | 'success' | 'warning' | 'error';
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = 'accent',
  className,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(safeMax, value));
  const percent = (clamped / safeMax) * 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      className={clsx(
        'h-1.5 w-full overflow-hidden rounded-[var(--radius-full)] bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)]',
        className,
      )}
    >
      <div
        className={clsx(
          'h-full rounded-[var(--radius-full)] transition-[width] duration-200 ease-[var(--ease-out)]',
          tone === 'accent' && 'bg-[var(--accent)]',
          tone === 'success' && 'bg-[var(--status-success)]',
          tone === 'warning' && 'bg-[var(--status-warning)]',
          tone === 'error' && 'bg-[var(--status-error)]',
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
