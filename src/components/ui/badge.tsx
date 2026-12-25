import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'ok' | 'warn' | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] font-medium leading-[1.35] whitespace-nowrap shrink-0 border',
        tone === 'neutral' &&
          'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
        tone === 'accent' &&
          'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
        tone === 'ok' &&
          'bg-[var(--status-ok-soft)] text-[var(--status-ok)] border-[var(--status-ok-border)]',
        tone === 'warn' &&
          'bg-[var(--status-warn-soft)] text-[var(--status-warn)] border-[var(--status-warn-border)]',
        tone === 'danger' &&
          'bg-[var(--status-danger-soft)] text-[var(--status-danger)] border-[var(--status-danger-border)]',
        className,
      )}
      {...props}
    />
  );
}
