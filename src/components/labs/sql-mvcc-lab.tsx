import clsx from 'clsx';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { evaluateEducationalSql, SQL_EVALUATOR_LABEL, type SqlCatalog } from '@/domain/data-platform';

type Tab = 'sql' | 'mvcc' | 'plan';

const USERS = [
  { id: 1, name: 'Amina', plan: 'pro' },
  { id: 2, name: 'Bilal', plan: 'free' },
  { id: 3, name: 'Sara', plan: 'pro' },
];
const ORDERS = [
  { id: 101, user_id: 1, status: 'paid', cents: 4000 },
  { id: 102, user_id: 1, status: 'cancelled', cents: 1500 },
  { id: 103, user_id: 3, status: 'paid', cents: 9000 },
];

const PRESETS = [
  {
    label: 'LEFT JOIN paid counts (safe ON)',
    sql: 'SELECT u.name, COUNT(o.id) AS paid_orders FROM users u LEFT JOIN orders o ON o.user_id = u.id AND o.status = \'paid\' GROUP BY u.name',
    run: () =>
      USERS.map((u) => ({
        name: u.name,
        paid_orders: ORDERS.filter((o) => o.user_id === u.id && o.status === 'paid').length,
      })),
    note: 'Filtering o.status in ON keeps Bilal with 0 paid orders instead of dropping him.',
  },
  {
    label: 'INNER JOIN paid orders',
    sql: 'SELECT u.name, o.cents FROM users u INNER JOIN orders o ON o.user_id = u.id WHERE o.status = \'paid\'',
    run: () =>
      ORDERS.filter((o) => o.status === 'paid').map((o) => ({
        name: USERS.find((u) => u.id === o.user_id)?.name ?? '',
        cents: o.cents,
      })),
    note: 'INNER JOIN returns strictly users who have matching paid orders.',
  },
  {
    label: 'Pro plan users only',
    sql: 'SELECT id, name, plan FROM users WHERE plan = \'pro\'',
    run: () => USERS.filter((u) => u.plan === 'pro'),
    note: 'Simple equality predicate suitable for a selective index on large tables.',
  },
];

interface TupleVersion {
  id: string;
  balance: number;
  xmin: number;
  xmax: number | null;
}

export function SqlMvccLab() {
  const [tab, setTab] = useState<Tab>('sql');
  const [presetIdx, setPresetIdx] = useState(0);
  const [hasIndex, setHasIndex] = useState(false);

  // MVCC educational state (PostgreSQL-style xmin/xmax)
  const [versions, setVersions] = useState<TupleVersion[]>([
    { id: 'v1', balance: 100, xmin: 1, xmax: null },
  ]);
  const [nextTx, setNextTx] = useState(2);
  const [committedTx, setCommittedTx] = useState<number[]>([1]);
  const [mvccLog, setMvccLog] = useState('Initial row committed at tx 1 (balance = 100).');
  const [freeSql, setFreeSql] = useState("SELECT name, plan FROM users WHERE plan = 'pro'");
  const [freeMessage, setFreeMessage] = useState('');
  const [freeRows, setFreeRows] = useState<Array<Record<string, string | number | null>>>([]);
  const catalog: SqlCatalog = {
    users: USERS.map((user) => ({ id: user.id, name: user.name, plan: user.plan })),
    orders: ORDERS.map((order) => ({ id: order.id, user_id: order.user_id, status: order.status, cents: order.cents })),
  };

  const activePreset = PRESETS[presetIdx];
  const rows = activePreset.run();
  const cols = rows.length ? Object.keys(rows[0]) : [];

  const updateRow = () => {
    const tx = nextTx;
    setNextTx((n) => n + 1);
    const live = versions[versions.length - 1];
    if (!live) return;
    setVersions((prev) => [
      ...prev.map((v) => (v.id === live.id ? { ...v, xmax: tx } : v)),
      { id: `v${prev.length + 1}`, balance: live.balance + 25, xmin: tx, xmax: null },
    ]);
    setCommittedTx((prev) => [...prev, tx]);
    setMvccLog(`tx ${tx} committed UPDATE: marked ${live.id}.xmax=${tx} and appended v${versions.length + 1} (balance = ${live.balance + 25}). Old reader snapshots at tx 1 still see 100.`);
  };

  const runVacuum = () => {
    const latest = versions[versions.length - 1];
    const dropped = versions.length - 1;
    setVersions(latest ? [latest] : []);
    setMvccLog(`VACUUM reclaimed ${dropped} dead tuple version(s) invisible to active snapshots.`);
  };

  const resetMvcc = () => {
    setVersions([{ id: 'v1', balance: 100, xmin: 1, xmax: null }]);
    setNextTx(2);
    setCommittedTx([1]);
    setMvccLog('Reset MVCC table to initial committed row.');
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="SQL and MVCC tabs">
        {([
          ['sql', 'SQL Simulator (Safe Subset)'],
          ['mvcc', 'MVCC & VACUUM Visualizer'],
          ['plan', 'Query Plan Explorer'],
        ] as Array<[Tab, string]>).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={clsx(
              'pressable rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
              tab === id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'sql' ? (
        <div className="flex flex-col gap-4">
          <p className="text-xs text-[var(--text-muted)]">
            {SQL_EVALUATOR_LABEL} Sample tables are <code>users</code> (3 rows) and <code>orders</code> (3 rows). Preset buttons still show the original teaching results. Freeform queries use the labeled subset evaluator. Nothing runs against a production database.
          </p>
          <Textarea value={freeSql} onChange={(event) => setFreeSql(event.target.value)} rows={4} aria-label="Freeform SQL editor" />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={() => {
              const result = evaluateEducationalSql(freeSql, catalog);
              if (!result.ok) {
                setFreeRows([]);
                setFreeMessage(result.error);
                return;
              }
              setFreeRows(result.rows);
              setFreeMessage('Educational evaluator returned these rows.');
            }}>Run educational SQL</Button>
            <Button size="sm" variant="secondary" onClick={() => { setFreeSql(''); setFreeRows([]); setFreeMessage('Editor reset.'); }}>Reset editor</Button>
          </div>
          {freeMessage ? <p className="text-xs text-[var(--text-secondary)]">{freeMessage}</p> : null}
          {freeRows.length > 0 ? (
            <pre className="overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-elevated)] p-3 text-xs">{JSON.stringify(freeRows, null, 2)}</pre>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p, idx) => (
              <Button key={p.label} size="sm" variant={presetIdx === idx ? 'primary' : 'secondary'} onClick={() => setPresetIdx(idx)}>
                {p.label}
              </Button>
            ))}
          </div>
          <pre className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]">
            {activePreset.sql}
          </pre>
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full min-w-[320px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                  {cols.map((c) => <th key={c} className="px-4 py-2 font-mono">{c}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {rows.map((r, i) => (
                  <tr key={i}>
                    {cols.map((c) => (
                      <td key={c} className="px-4 py-2 font-mono-tabular text-[var(--text-primary)]">
                        {String((r as Record<string, unknown>)[c])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{activePreset.note}</p>
        </div>
      ) : null}

      {tab === 'mvcc' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="primary" onClick={updateRow}>Commit UPDATE (+25)</Button>
            <Button size="sm" variant="secondary" onClick={runVacuum}>Run VACUUM Cleanup</Button>
            <Button size="sm" variant="ghost" onClick={resetMvcc}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
            <Badge tone="neutral" className="font-mono-tabular">Committed tx: {committedTx.join(', ')}</Badge>
          </div>
          <p className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            {mvccLog}
          </p>
          <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]">
                  <th className="px-4 py-2">Tuple</th>
                  <th className="px-4 py-2">balance</th>
                  <th className="px-4 py-2">xmin</th>
                  <th className="px-4 py-2">xmax</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {versions.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-2 font-mono">{v.id}</td>
                    <td className="px-4 py-2 font-mono-tabular font-semibold">{v.balance}</td>
                    <td className="px-4 py-2 font-mono-tabular">{v.xmin}</td>
                    <td className="px-4 py-2 font-mono-tabular">{v.xmax ?? 'NULL'}</td>
                    <td className="px-4 py-2">
                      <Badge tone={v.xmax === null ? 'ok' : 'warn'}>{v.xmax === null ? 'Live head' : 'Dead (old snapshot only)'}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Educational PostgreSQL-style model. MySQL InnoDB instead updates rows in place and keeps prior versions inside undo logs.
          </p>
        </div>
      ) : null}

      {tab === 'plan' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={!hasIndex ? 'primary' : 'secondary'} onClick={() => setHasIndex(false)}>No Index on (tenant_id, status)</Button>
            <Button size="sm" variant={hasIndex ? 'primary' : 'secondary'} onClick={() => setHasIndex(true)}>Add Composite Covering Index</Button>
          </div>
          <pre className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]">
            {hasIndex
              ? `SELECT id, created_at FROM tickets WHERE tenant_id = 7 AND status = 'open' ORDER BY created_at DESC LIMIT 10;\n\nPlan (educational model):\n-> Index-Only Scan using idx_tickets_cover (tenant_id, status, created_at)\n   Avoids external sort and avoids random heap lookups when visibility map is clean.`
              : `SELECT id, created_at FROM tickets WHERE tenant_id = 7 AND status = 'open' ORDER BY created_at DESC LIMIT 10;\n\nPlan (educational model):\n-> Limit (10 rows)\n   -> Sort (created_at DESC) [risk of disk spill if > work_mem]\n      -> Seq Scan on tickets (filter: tenant_id=7 AND status='open')`}
          </pre>
          <p className="text-[11px] text-[var(--text-muted)]">
            Note: Plan steps illustrate conceptual cost behavior; no fabricated latency benchmarks are shown. Verify real plans with EXPLAIN ANALYZE on your target engine.
          </p>
        </div>
      ) : null}
    </div>
  );
}
