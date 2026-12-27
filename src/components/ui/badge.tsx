import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export type BadgeTone =
  | 'neutral'
  | 'default'
  | 'accent'
  | 'ok'
  | 'success'
  | 'warn'
  | 'warning'
  | 'danger'
  | 'error'
  | 'outline';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] font-medium leading-[1.35] whitespace-nowrap shrink-0 border',
        (tone === 'neutral' || tone === 'default') &&
          'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
        tone === 'outline' &&
          'bg-transparent text-[var(--text-secondary)] border-[var(--border-default)]',
        tone === 'accent' &&
          'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]',
        (tone === 'ok' || tone === 'success') &&
          'bg-[var(--status-ok-soft)] text-[var(--status-success)] border-[var(--status-ok-border)]',
        (tone === 'warn' || tone === 'warning') &&
          'bg-[var(--status-warn-soft)] text-[var(--status-warning)] border-[var(--status-warn-border)]',
        (tone === 'danger' || tone === 'error') &&
          'bg-[var(--status-danger-soft)] text-[var(--status-error)] border-[var(--status-danger-border)]',
        className,
      )}
      {...props}
    />
  );
}
