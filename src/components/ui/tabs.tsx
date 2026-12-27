import clsx from 'clsx';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  badge?: string | number;
}

/**
 * Accessible horizontal segmented control designed for <= 6 items.
 * For dense tracks with more than 6 destinations, use SidebarNav instead.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={clsx(
        'inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1',
        className,
      )}
    >
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={clsx(
              'pressable inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] px-3 text-[13px] font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
              selected
                ? 'bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-default)]'
                : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]',
            )}
          >
            <span>{item.label}</span>
            {item.badge !== undefined ? (
              <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
