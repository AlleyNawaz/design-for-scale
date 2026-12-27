import clsx from 'clsx';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './button';

export interface SidebarNavItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

export interface SidebarNavGroup<T extends string = string> {
  heading: string;
  items: SidebarNavItem<T>[];
}

/**
 * Grouped vertical navigation with mobile drawer trigger.
 * Prevents horizontal tab wrapping (DFS-001) on dense engineering tracks.
 */
export function SidebarNav<T extends string>({
  groups,
  value,
  onChange,
  title = 'Sections',
  className,
}: {
  groups: SidebarNavGroup<T>[];
  value: T;
  onChange: (value: T) => void;
  title?: string;
  className?: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const select = (id: T) => {
    onChange(id);
    setMobileOpen(false);
  };

  const navBody = (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.heading} className="flex flex-col gap-1">
          <div className="px-2.5 pb-1 font-mono-tabular text-[10.5px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]">
            {group.heading}
          </div>
          {group.items.map((item) => {
            const active = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => select(item.id)}
                className={clsx(
                  'pressable flex min-h-[38px] lg:min-h-[34px] w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 text-left text-[13px] font-medium cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]',
                )}
              >
                <span className="truncate">{item.label}</span>
                {item.count !== undefined ? (
                  <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <div className="lg:hidden mb-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
        >
          <Menu className="h-3.5 w-3.5" />
          <span>{title}</span>
        </Button>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[var(--scrim)]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label={title}
            className="relative z-10 flex h-full w-[min(300px,85vw)] flex-col bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] p-4 overflow-y-auto"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="text-[13.5px] font-semibold text-[var(--text-primary)]">{title}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label={`Close ${title}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            {navBody}
          </aside>
        </div>
      ) : null}

      <aside
        aria-label={title}
        className={clsx(
          'hidden lg:block w-56 shrink-0 border-r border-[var(--border-subtle)] pr-4',
          className,
        )}
      >
        {navBody}
      </aside>
    </>
  );
}
