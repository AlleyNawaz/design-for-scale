import clsx from 'clsx';
import type { HTMLAttributes } from 'react';

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'animate-pulse rounded-[var(--radius-sm)] bg-[var(--bg-surface-elevated)]',
        className,
      )}
      {...props}
    />
  );
}
