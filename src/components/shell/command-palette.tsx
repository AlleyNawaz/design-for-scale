import { Command } from 'cmdk';
import {
  FileText,
  GitBranch,
  Moon,
  Plus,
  Scale,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useEffect } from 'react';
import { useTheme } from '@/components/theme-provider';
import { NODE_CATALOG_LIST } from '@/domain/catalog';
import { useWorkbench } from '@/state/workbench-store';
import { NodeIcon } from './node-icon';

/**
 * Keyboard-initiated command menu (⌘K / Ctrl+K).
 * Intentionally ZERO open/close animation per frequency rules (100+/day action).
 */
export function CommandPalette({
  open,
  onOpenChange,
  onOpenNewBlueprint,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenNewBlueprint: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const {
    blueprints,
    activeBlueprint,
    setView,
    selectBlueprint,
    addNodeFromCatalog,
  } = useWorkbench();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const run = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--scrim)] px-3 pt-[14vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <Command
        className="w-full max-w-[540px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-dialog)]"
        label="Command palette"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <Command.Input
            autoFocus
            placeholder="Jump to view, blueprint, or add component…"
            className="h-11 w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono-tabular text-[11px] text-[var(--text-muted)]">
            Esc
          </kbd>
        </div>

        <Command.List className="max-h-[360px] overflow-y-auto overscroll-contain p-1.5">
          <Command.Empty className="py-8 text-center text-sm text-[var(--text-muted)]">
            No matching commands.
          </Command.Empty>

          <Command.Group
            heading="Views"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]"
          >
            <Command.Item
              onSelect={() => run(() => setView('topology'))}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
            >
              <GitBranch className="h-4 w-4 text-[var(--text-muted)]" />
              <span>Topology canvas</span>
            </Command.Item>
            <Command.Item
              onSelect={() => run(() => setView('capacity'))}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[var(--text-muted)]" />
              <span>Capacity estimator</span>
            </Command.Item>
            <Command.Item
              onSelect={() => run(() => setView('tradeoffs'))}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
            >
              <Scale className="h-4 w-4 text-[var(--text-muted)]" />
              <span>Trade-offs & ADRs</span>
            </Command.Item>
            <Command.Item
              onSelect={() => run(() => setView('spec'))}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
            >
              <FileText className="h-4 w-4 text-[var(--text-muted)]" />
              <span>Architecture spec & export</span>
            </Command.Item>
          </Command.Group>

          <Command.Separator className="my-1.5 h-px bg-[var(--border-subtle)]" />

          <Command.Group
            heading="Add component to topology"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]"
          >
            {NODE_CATALOG_LIST.map((entry) => (
              <Command.Item
                key={entry.kind}
                value={`add ${entry.name} ${entry.category}`}
                onSelect={() =>
                  run(() => {
                    setView('topology');
                    addNodeFromCatalog(entry.kind);
                  })
                }
                className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
              >
                <span className="flex items-center gap-2.5">
                  <NodeIcon kind={entry.kind} className="h-4 w-4 text-[var(--text-muted)]" />
                  <span>Add {entry.name}</span>
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">{entry.category}</span>
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Separator className="my-1.5 h-px bg-[var(--border-subtle)]" />

          <Command.Group
            heading="Blueprints"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]"
          >
            <Command.Item
              onSelect={() => run(onOpenNewBlueprint)}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
            >
              <Plus className="h-4 w-4 text-[var(--text-muted)]" />
              <span>Create new blueprint</span>
            </Command.Item>
            {blueprints.map((bp) => (
              <Command.Item
                key={bp.id}
                value={`blueprint ${bp.name} ${bp.domain}`}
                onSelect={() => run(() => selectBlueprint(bp.id))}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
              >
                <span className="truncate">{bp.name}</span>
                {bp.id === activeBlueprint.id ? (
                  <span className="text-[11px] text-[var(--accent)]">Active</span>
                ) : (
                  <span className="text-[11px] text-[var(--text-muted)]">{bp.domain}</span>
                )}
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Separator className="my-1.5 h-px bg-[var(--border-subtle)]" />

          <Command.Group
            heading="Preferences"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]"
          >
            <Command.Item
              onSelect={() => run(toggleTheme)}
              className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-[var(--text-primary)] cursor-pointer data-[selected=true]:bg-[var(--bg-subtle)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--text-muted)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-muted)]" />
              )}
              <span>Toggle {theme === 'dark' ? 'light' : 'dark'} theme</span>
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
