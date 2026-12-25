import { Menu } from '@base-ui/react/menu';
import clsx from 'clsx';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Command,
  Copy,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useWorkbench } from '@/state/workbench-store';
import { WORKBENCH_TABS } from './nav-tabs';

export function WorkbenchHeader({
  onOpenCommand,
  onOpenNewBlueprint,
}: {
  onOpenCommand: () => void;
  onOpenNewBlueprint: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const {
    blueprints,
    activeBlueprint,
    activeView,
    setView,
    selectBlueprint,
    duplicateActiveBlueprint,
    deleteBlueprint,
    resetAll,
    analysis,
  } = useWorkbench();

  const dangerCount = analysis.findings.filter((f) => f.severity === 'danger').length;
  const warnCount = analysis.findings.filter((f) => f.severity === 'warn').length;

  return (
    <header className="app-header sticky top-0 z-30 flex items-center justify-between gap-2 px-3 md:px-4 shrink-0">
      {/* Left: Brand mark + Blueprint Switcher */}
      <div className="flex items-center gap-2 min-w-0">
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]"
          aria-hidden="true"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="4.5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.4" />
            <rect x="9.5" y="2" width="4.5" height="4.5" rx="1" stroke="currentColor" strokeWidth="1.4" />
            <rect x="5.75" y="9.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
            <path d="M4.25 6.5V8H11.75V6.5M8 8V9.5" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </div>

        <span className="hidden lg:inline text-[13px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] whitespace-nowrap">
          design-for-scale
        </span>

        <span className="hidden lg:inline text-[var(--border-strong)] select-none" aria-hidden="true">
          /
        </span>

        <Menu.Root>
          <Menu.Trigger
            className="pressable flex h-8 min-w-0 max-w-[190px] sm:max-w-[260px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[13px] font-medium text-[var(--text-primary)] cursor-pointer hover-surface hover-border"
            title={activeBlueprint.name}
          >
            <span className="truncate">{activeBlueprint.name}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
          </Menu.Trigger>

          <Menu.Portal>
            <Menu.Positioner sideOffset={6} align="start" className="z-50">
              <Menu.Popup className="ui-popover w-[280px] p-1.5 outline-none">
                <div className="px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                  Blueprints
                </div>
                <div className="max-h-[260px] overflow-y-auto overscroll-contain">
                  {blueprints.map((bp) => {
                    const isActive = bp.id === activeBlueprint.id;
                    return (
                      <Menu.Item
                        key={bp.id}
                        onClick={() => selectBlueprint(bp.id)}
                        className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-[13px] text-[var(--text-primary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-subtle)]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-medium">{bp.name}</div>
                          <div className="truncate text-[11px] text-[var(--text-muted)]">
                            {bp.domain}
                          </div>
                        </div>
                        {isActive ? (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                        ) : null}
                      </Menu.Item>
                    );
                  })}
                </div>

                <div className="my-1.5 h-px bg-[var(--border-subtle)]" />

                <Menu.Item
                  onClick={onOpenNewBlueprint}
                  className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-[13px] text-[var(--text-primary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-subtle)]"
                >
                  <Plus className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span>New blueprint</span>
                </Menu.Item>
                <Menu.Item
                  onClick={duplicateActiveBlueprint}
                  className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-[13px] text-[var(--text-primary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-subtle)]"
                >
                  <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span>Duplicate current</span>
                </Menu.Item>
                {blueprints.length > 1 ? (
                  <Menu.Item
                    onClick={() => deleteBlueprint(activeBlueprint.id)}
                    className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-[13px] text-[var(--status-danger)] cursor-pointer outline-none data-[highlighted]:bg-[var(--status-danger-soft)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete current</span>
                  </Menu.Item>
                ) : null}
                <Menu.Item
                  onClick={resetAll}
                  className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-1.5 text-[13px] text-[var(--text-secondary)] cursor-pointer outline-none data-[highlighted]:bg-[var(--bg-subtle)]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  <span>Reset presets</span>
                </Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </div>

      {/* Center: Desktop segmented view navigation (instant swap, zero delay) */}
      <nav
        aria-label="Workbench sections"
        className="hidden md:flex items-center gap-0.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5"
      >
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
                'pressable flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 text-[13px] font-medium whitespace-nowrap cursor-pointer',
                active
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-xs)]'
                  : 'text-[var(--text-secondary)] hover-text',
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Health badge, command menu trigger, theme toggle */}
      <div className="flex items-center gap-1.5 shrink-0">
        {dangerCount > 0 ? (
          <button
            type="button"
            onClick={() => setView('capacity')}
            className="hidden sm:inline-flex cursor-pointer"
            title="Inspect critical architecture risks"
          >
            <Badge tone="danger">
              <AlertTriangle className="h-3 w-3" />
              <span className="tabular-nums">
                {dangerCount} {dangerCount === 1 ? 'risk' : 'risks'}
              </span>
            </Badge>
          </button>
        ) : warnCount > 0 ? (
          <button
            type="button"
            onClick={() => setView('capacity')}
            className="hidden sm:inline-flex cursor-pointer"
            title="Inspect architecture warnings"
          >
            <Badge tone="warn">
              <span className="tabular-nums">
                {warnCount} {warnCount === 1 ? 'warning' : 'warnings'}
              </span>
            </Badge>
          </button>
        ) : (
          <Badge tone="ok" className="hidden xl:inline-flex">
            Healthy
          </Badge>
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={onOpenCommand}
          aria-label="Open command menu"
          className="h-8 gap-1.5 px-2 text-[var(--text-secondary)]"
        >
          <Command className="h-3.5 w-3.5" />
          <span className="hidden sm:inline text-xs font-mono-tabular">K</span>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}
