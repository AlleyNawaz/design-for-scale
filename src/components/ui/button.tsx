import { forwardRef, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'secondary', size = 'md', type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={clsx(
          'pressable inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
          size === 'sm' && 'h-8 px-2.5 text-[13px]',
          size === 'md' && 'h-9 px-3.5 text-sm',
          size === 'icon' && 'h-8 w-8 p-0',
          variant === 'primary' &&
            'bg-[var(--accent)] text-[var(--accent-ink)] border border-transparent hover-accent shadow-[var(--shadow-xs)]',
          variant === 'secondary' &&
            'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover-surface hover-border shadow-[var(--shadow-xs)]',
          variant === 'ghost' &&
            'bg-transparent text-[var(--text-secondary)] border border-transparent hover-surface hover-text',
          variant === 'danger' &&
            'bg-[var(--status-danger-soft)] text-[var(--status-danger)] border border-[var(--status-danger-border)] hover-border',
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';
