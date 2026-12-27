import { Loader2 } from 'lucide-react';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'secondary',
      size = 'md',
      type = 'button',
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;
    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={clsx(
          'pressable inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
          size === 'sm' && 'min-h-[40px] sm:min-h-0 h-8 px-2.5 text-[13px]',
          size === 'md' && 'min-h-[40px] sm:min-h-0 h-9 px-3.5 text-sm',
          size === 'lg' && 'h-11 px-5 text-[15px]',
          size === 'icon' && 'min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 h-8 w-8 p-0',
          variant === 'primary' &&
            'bg-[var(--accent)] text-[var(--accent-foreground)] border border-transparent hover-accent shadow-[var(--shadow-xs)]',
          variant === 'secondary' &&
            'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover-surface hover-border shadow-[var(--shadow-xs)]',
          variant === 'outline' &&
            'bg-transparent text-[var(--text-primary)] border border-[var(--border-default)] hover-surface hover-border',
          variant === 'ghost' &&
            'bg-transparent text-[var(--text-secondary)] border border-transparent hover-surface hover-text',
          variant === 'danger' &&
            'bg-[var(--status-danger-soft)] text-[var(--status-error)] border border-[var(--status-danger-border)] hover-border',
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
