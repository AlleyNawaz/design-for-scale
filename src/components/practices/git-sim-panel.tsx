import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  GIT_SIM_HONESTY,
  commitOnHead,
  createBranch,
  createGitSim,
  mergeIntoHead,
  rebasePrivateOntoMain,
  resolveConflict,
  revertOnMain,
  switchBranch,
  type GitSimState,
} from '@/domain/practices/git-sim';

const RESOLUTIONS = [
  'export const timeoutMs = 2000;',
  'export const timeoutMs = 1500;',
  'export const timeoutMs = 1800;',
];

export function GitSimPanel({
  mode,
  onResolved,
  onBranched,
}: {
  mode: 'branch' | 'conflict';
  onResolved?: () => void;
  onBranched?: () => void;
}) {
  const [state, setState] = useState<GitSimState>(() => createGitSim());

  const update = (next: GitSimState) => setState(next);

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          {mode === 'conflict' ? 'Simulated merge conflict' : 'Simulated Git branches'}
        </h2>
        <Badge tone="warn">Educational model</Badge>
      </div>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{GIT_SIM_HONESTY}</p>
      <p className="mt-2 text-xs text-[var(--text-muted)]" role="status" aria-live="polite">
        {state.note}
      </p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        HEAD is on <span className="font-medium text-[var(--text-primary)]">{state.head}</span>. Branches:{' '}
        {Object.entries(state.branches)
          .map(([name, tip]) => `${name}@${tip}`)
          .join(', ')}
      </p>
      <ol className="mt-3 flex flex-col gap-1 text-sm text-[var(--text-secondary)]">
        {state.commits.map((commit) => (
          <li key={commit.id}>
            {commit.id} {commit.message} ({commit.parents.join(', ') || 'root'})
            {commit.shared ? ' shared' : ' private'}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            const next = createBranch(state, 'feature-timeout');
            update(next);
            if (next.branches['feature-timeout']) onBranched?.();
          }}
        >
          Create feature-timeout
        </Button>
        <Button size="sm" variant="secondary" onClick={() => update(switchBranch(state, 'main'))}>
          Switch to main
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => update(commitOnHead(state, state.head === 'main' ? 'timeout on main' : 'timeout on feature'))}
        >
          Commit timeout edit
        </Button>
        {mode === 'conflict' ? (
          <>
            <Button size="sm" variant="secondary" onClick={() => update(switchBranch(state, 'feature-timeout'))}>
              Switch to feature-timeout
            </Button>
            <Button size="sm" variant="primary" onClick={() => update(mergeIntoHead(state, 'feature-timeout'))}>
              Merge feature-timeout
            </Button>
          </>
        ) : (
          <>
            <Button size="sm" variant="secondary" onClick={() => update(rebasePrivateOntoMain(state))}>
              Rebase private branch
            </Button>
            <Button size="sm" variant="secondary" onClick={() => update(revertOnMain(state, 'c2'))}>
              Revert c2 on main
            </Button>
          </>
        )}
      </div>
      {state.conflict ? (
        <div className="mt-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Conflict in {state.conflict.file}</h3>
          <pre className="mt-2 overflow-x-auto text-xs text-[var(--text-secondary)]">{`<<<<<<< HEAD\n${state.conflict.ours}\n=======\n${state.conflict.theirs}\n>>>>>>> feature-timeout`}</pre>
          <div className="mt-3 flex flex-col gap-2">
            {RESOLUTIONS.map((resolution) => (
              <Button
                key={resolution}
                size="sm"
                variant="secondary"
                onClick={() => {
                  const next = resolveConflict(state, resolution);
                  update(next);
                  if (!next.conflict) onResolved?.();
                }}
              >
                Resolve with {resolution}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
