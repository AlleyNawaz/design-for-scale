import { Popover } from '@base-ui/react/popover';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { NodeIcon } from '@/components/shell/node-icon';
import { Button } from '@/components/ui/button';
import { COMPONENT_LIBRARY, LIBRARY_CATEGORIES } from '@/domain/workbench/component-library';
import { useWorkbench } from '@/state/workbench-store';

export function AddNodePopover({
  onNodeAdded,
}: {
  onNodeAdded?: () => void;
}) {
  const { addNodeFromCatalog } = useWorkbench();
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        render={
          <Button variant="primary" size="sm" className="h-8">
            <Plus className="h-3.5 w-3.5" />
            <span>Add node</span>
          </Button>
        }
      />

      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="start" className="z-40">
          <Popover.Popup className="ui-popover w-[300px] sm:w-[340px] max-h-[420px] overflow-y-auto overscroll-contain p-2.5 outline-none">
            <div className="mb-2 px-1 text-xs font-medium text-[var(--text-muted)]">
              Infrastructure components
            </div>
            <div className="flex flex-col gap-3">
              {LIBRARY_CATEGORIES.map((category) => {
                const items = COMPONENT_LIBRARY.filter((entry) => entry.category === category);
                return (
                  <div key={category}>
                    <div className="mb-1 px-1 text-[11px] font-medium text-[var(--text-muted)]">
                      {category}
                    </div>
                    <div className="grid grid-cols-1 gap-0.5">
                      {items.map((entry) => (
                        <button
                          key={entry.type}
                          type="button"
                          onClick={() => {
                            addNodeFromCatalog(entry.kind, undefined, entry.type);
                            setOpen(false);
                            onNodeAdded?.();
                          }}
                          className="pressable flex w-full items-start gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 text-left cursor-pointer hover-surface"
                        >
                          <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]">
                            <NodeIcon kind={entry.kind} className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                              {entry.name}
                            </div>
                            <div className="text-[11px] leading-snug text-[var(--text-muted)] line-clamp-1">
                              {entry.description}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
