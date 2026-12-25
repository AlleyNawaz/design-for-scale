import { lazy, Suspense, useState } from 'react';
import { Toaster } from 'sonner';
import { ThemeProvider, useTheme } from '@/components/theme-provider';
import { CommandPalette } from '@/components/shell/command-palette';
import { DataModeToggle } from '@/components/shell/data-mode-toggle';
import { ErrorBoundary } from '@/components/shell/error-boundary';
import { MobileTabBar } from '@/components/shell/mobile-tab-bar';
import { NewBlueprintDialog } from '@/components/shell/new-blueprint-dialog';
import { WorkbenchHeader } from '@/components/shell/workbench-header';
import { TopologyView } from '@/components/topology/topology-view';
import { WorkbenchProvider, useWorkbench } from '@/state/workbench-store';

const CapacityView = lazy(() =>
  import('@/components/capacity/capacity-view').then((m) => ({ default: m.CapacityView })),
);
const TradeoffsView = lazy(() =>
  import('@/components/tradeoffs/tradeoffs-view').then((m) => ({ default: m.TradeoffsView })),
);
const SpecView = lazy(() =>
  import('@/components/spec/spec-view').then((m) => ({ default: m.SpecView })),
);

function ViewFallback() {
  return (
    <div className="flex-1 p-6">
      <div
        className="mx-auto max-w-[1360px] flex flex-col gap-4"
        aria-busy="true"
        aria-label="Loading Design for Scale view"
      >
        <div className="h-7 w-48 rounded-[var(--radius-sm)] bg-[var(--bg-subtle)]" />
        <div className="h-24 w-full rounded-[var(--radius-md)] bg-[var(--bg-subtle)]" />
        <div className="h-64 w-full rounded-[var(--radius-md)] bg-[var(--bg-subtle)]" />
      </div>
    </div>
  );
}

function WorkbenchShell() {
  const { theme } = useTheme();
  const { activeView } = useWorkbench();
  const [commandOpen, setCommandOpen] = useState(false);
  const [newBpOpen, setNewBpOpen] = useState(false);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <WorkbenchHeader
        onOpenCommand={() => setCommandOpen(true)}
        onOpenNewBlueprint={() => setNewBpOpen(true)}
      />

      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {activeView === 'topology' ? (
          <TopologyView />
        ) : activeView === 'capacity' ? (
          <Suspense fallback={<ViewFallback />}>
            <CapacityView />
          </Suspense>
        ) : activeView === 'tradeoffs' ? (
          <Suspense fallback={<ViewFallback />}>
            <TradeoffsView />
          </Suspense>
        ) : (
          <Suspense fallback={<ViewFallback />}>
            <SpecView />
          </Suspense>
        )}
      </main>

      <MobileTabBar />
      <DataModeToggle />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onOpenNewBlueprint={() => setNewBpOpen(true)}
      />
      <NewBlueprintDialog open={newBpOpen} onOpenChange={setNewBpOpen} />

      <Toaster
        theme={theme}
        position="bottom-right"
        offset={16}
        mobileOffset={72}
        toastOptions={{
          style: {
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
            borderRadius: '8px',
          },
        }}
      />
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <WorkbenchProvider>
          <WorkbenchShell />
        </WorkbenchProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
