import clsx from 'clsx';
import { Search } from 'lucide-react';
import { forwardRef, type InputHTMLAttributes } from 'react';

export interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  shortcutHint?: string;
  error?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, shortcutHint, error, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <input
            ref={ref}
            type="search"
            aria-invalid={error ? true : undefined}
            className={clsx(
              'h-9 w-full rounded-[var(--radius-sm)] border bg-[var(--bg-surface)] pl-9 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
              shortcutHint ? 'pr-12' : 'pr-3',
              error
                ? 'border-[var(--status-error)]'
                : 'border-[var(--border-subtle)] hover:border-[var(--border-default)]',
              className,
            )}
            {...props}
          />
          {shortcutHint ? (
            <kbd className="pointer-events-none absolute right-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono-tabular text-[10.5px] text-[var(--text-muted)]">
              {shortcutHint}
            </kbd>
          ) : null}
        </div>
        {error ? (
          <span role="alert" className="text-[11.5px] text-[var(--status-error)]">
            {error}
          </span>
        ) : null}
      </div>
    );
  },
);

SearchInput.displayName = 'SearchInput';
