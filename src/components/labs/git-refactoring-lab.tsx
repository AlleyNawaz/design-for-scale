import clsx from 'clsx';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Mode = 'git' | 'smells';

interface CommitNode {
  id: string;
  branch: 'main' | 'feature';
  msg: string;
  parent: string;
  mergedFrom?: string;
}

const INITIAL_COMMITS: CommitNode[] = [
  { id: 'c1', branch: 'main', msg: 'init repo', parent: '-' },
  { id: 'c2', branch: 'main', msg: 'add config', parent: 'c1' },
];

const SMELL_DRILLS = [
  {
    id: 'sm1',
    title: 'Five-parameter primitive date helper',
    snippet: `function book(startY, startM, startD, endY, endD, tz) { /* ... */ }`,
    answer: 'Data Clumps / Primitive Obsession',
    options: ['Data Clumps / Primitive Obsession', 'Dead Code', 'Singleton'],
    fix: 'Introduce an immutable DateRange value object validated once at creation.',
  },
  {
    id: 'sm2',
    title: 'One change edits 7 unrelated files',
    snippet: `// Adding currency EUR requires touching cart, invoice, email, analytics, export, admin, and tax helpers.`,
    answer: 'Shotgun Surgery',
    options: ['Shotgun Surgery', 'Inappropriate Intimacy', 'Flyweight'],
    fix: 'Consolidate currency formatting and rounding rules inside one shared Money module.',
  },
  {
    id: 'sm3',
    title: 'Unbounded Map inside caching Proxy',
    snippet: `const cache = new Map();\nfunction getUser(id) {\n  if (!cache.has(id)) cache.set(id, db.get(id));\n  return cache.get(id);\n}`,
    answer: 'Memory Leak (Missing Eviction/TTL)',
    options: ['Memory Leak (Missing Eviction/TTL)', 'Feature Envy', 'Over-DRY'],
    fix: 'Cap cache capacity with LRU eviction and explicit TTL expiry.',
  },
];

export function GitRefactoringLab() {
  const [mode, setMode] = useState<Mode>('git');
  const [commits, setCommits] = useState<CommitNode[]>(INITIAL_COMMITS);
  const [branchCreated, setBranchCreated] = useState(false);
  const [seq, setSeq] = useState(3);
  const [note, setNote] = useState('Repository initialized at c2 on main.');
  const [picks, setPicks] = useState<Record<string, string>>({});

  const mainHead = [...commits].reverse().find((c) => c.branch === 'main')?.id ?? 'c2';
  const featHead = [...commits].reverse().find((c) => c.branch === 'feature')?.id;

  const commitOn = (branch: 'main' | 'feature', msg: string) => {
    const id = `c${seq}`;
    setSeq((n) => n + 1);
    const parent = branch === 'main' ? mainHead : featHead ?? mainHead;
    setCommits((prev) => [...prev, { id, branch, msg, parent }]);
    setNote(`Added commit ${id} on ${branch} (parent ${parent}).`);
  };

  const handleMerge = () => {
    if (!featHead) return;
    const id = `c${seq}`;
    setSeq((n) => n + 1);
    setCommits((prev) => [
      ...prev,
      { id, branch: 'main', msg: `merge feature (${featHead})`, parent: mainHead, mergedFrom: featHead },
    ]);
    setNote(`Created non-destructive merge commit ${id} preserving full branch history.`);
  };

  const handleRebase = () => {
    if (!featHead) return;
    const featCommits = commits.filter((c) => c.branch === 'feature');
    let parent = mainHead;
    const replayed: CommitNode[] = [];
    let nextSeq = seq;
    for (const fc of featCommits) {
      const id = `r${nextSeq++}`;
      replayed.push({ id, branch: 'feature', msg: `${fc.msg} (rebased)`, parent });
      parent = id;
    }
    setSeq(nextSeq);
    setCommits((prev) => [...prev.filter((c) => c.branch === 'main'), ...replayed]);
    setNote('Replayed feature commits onto main head for a linear history (new commit hashes; safe only on unshared branches).');
  };

  const resetGit = () => {
    setCommits(INITIAL_COMMITS);
    setBranchCreated(false);
    setSeq(3);
    setNote('Reset simulator back to clean initial state.');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Git and refactoring tabs">
        {([
          ['git', 'Git Branch / Merge / Rebase Simulator'],
          ['smells', 'Code Smell & Refactoring Drill'],
        ] as Array<[Mode, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
              mode === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'git' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => commitOn('main', 'update main')}>commit main</Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={branchCreated}
              onClick={() => {
                setBranchCreated(true);
                commitOn('feature', 'feat: add api');
              }}
            >
              branch + commit feature
            </Button>
            <Button size="sm" variant="secondary" disabled={!branchCreated} onClick={() => commitOn('feature', 'feat: add test')}>commit feature</Button>
            <Button size="sm" variant="primary" disabled={!featHead} onClick={handleMerge}>merge feature -&gt; main</Button>
            <Button size="sm" variant="secondary" disabled={!featHead} onClick={handleRebase}>rebase feature onto main</Button>
            <Button size="sm" variant="ghost" onClick={resetGit}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          </div>
          <p className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            {note}
          </p>
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex min-w-[460px] flex-col gap-2">
              {commits.map((c) => (
                <div key={c.id} className="flex items-center gap-3 text-xs">
                  <Badge tone={c.branch === 'main' ? 'accent' : 'ok'} className="w-[74px] justify-center font-mono-tabular">
                    {c.branch}
                  </Badge>
                  <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">{c.id}</span>
                  <span className="text-[var(--text-secondary)]">{c.msg}</span>
                  <span className="ml-auto font-mono-tabular text-[11px] text-[var(--text-muted)]">
                    parent: {c.parent}{c.mergedFrom ? ` + ${c.mergedFrom}` : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Safety note: never rebase commits already pushed and shared with teammates without explicit agreement (rewrites commit hashes).
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {SMELL_DRILLS.map((d) => {
            const picked = picks[d.id];
            const correct = picked === d.answer;
            return (
              <div key={d.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{d.title}</h3>
                <pre className="mt-2 overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-[12px] text-[var(--text-primary)]">
                  {d.snippet}
                </pre>
                <div className="mt-3 flex flex-wrap gap-2">
                  {d.options.map((opt) => (
                    <Button
                      key={opt}
                      size="sm"
                      variant={picked === opt ? 'primary' : 'secondary'}
                      onClick={() => setPicks((prev) => ({ ...prev, [d.id]: opt }))}
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
                {picked ? (
                  <div className="mt-3 flex items-start gap-2 text-xs">
                    {correct
                      ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                      : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-err)]" />}
                    <span className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{correct ? 'Correct.' : `Expected ${d.answer}.`}</strong> {d.fix}
                    </span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
