import clsx from 'clsx';
import { WORKBENCH_TABS } from './nav-tabs';
import { useWorkbench } from '@/state/workbench-store';

export function MobileTabBar() {
  const { activeView, setView } = useWorkbench();

  return (
    <nav
      aria-label="Mobile workbench sections"
      className="md:hidden shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom,0px))]"
    >
      <div className="grid grid-cols-4 gap-1">
        {WORKBENCH_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setView(tab.id)}
              className={clsx(
                'pressable flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] text-[11px] font-medium cursor-pointer',
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={active ? 2 : 1.7} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
