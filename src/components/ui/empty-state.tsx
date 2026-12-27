import clsx from 'clsx';
import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-center',
        className,
      )}
    >
      {icon ? <div className="text-[var(--text-muted)]">{icon}</div> : null}
      <div className="max-w-md">
        <h3 className="text-[14.5px] font-semibold text-[var(--text-primary)]">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
