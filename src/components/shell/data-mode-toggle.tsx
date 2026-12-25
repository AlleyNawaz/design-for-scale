import clsx from 'clsx';
import { useWorkbench, type DataMode } from '@/state/workbench-store';

const OPTIONS: Array<{ id: DataMode; label: string }> = [
  { id: 'demo', label: 'Demo data' },
  { id: 'worst', label: 'Worst case' },
  { id: 'empty', label: 'Empty' },
];

/**
 * Dev-only fixture switch (break-ui workflow). Never rendered in production builds.
 */
export function DataModeToggle() {
  const { dataMode, setDataMode } = useWorkbench();
  if (!import.meta.env.DEV) return null;

  return (
    <div
      className="fixed bottom-16 md:bottom-3 left-1/2 z-40 -translate-x-1/2 flex items-center gap-0.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5 shadow-[var(--shadow-popover)]"
      role="group"
      aria-label="Dev data fixture switcher"
    >
      {OPTIONS.map((opt) => {
        const active = dataMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setDataMode(opt.id)}
            className={clsx(
              'rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap cursor-pointer',
              active
                ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                : 'text-[var(--text-secondary)]',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
