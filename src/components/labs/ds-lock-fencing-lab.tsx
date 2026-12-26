import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  acquireLease,
  createLockState,
  writeWithFencing,
  type LockServiceState,
} from '@/domain/ds-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

function cloneLock(s: LockServiceState): LockServiceState {
  return { ...s, events: [...s.events] };
}

export function DsLockFencingLab() {
  const [state, setState] = useState<LockServiceState>(createLockState);
  const [enforceFencing, setEnforceFencing] = useState(true);
  const [clientAToken, setClientAToken] = useState<number | null>(null);
  const [clientBToken, setClientBToken] = useState<number | null>(null);

  const acquire = (client: 'Client A' | 'Client B') => {
    const next = cloneLock(state);
    const tok = acquireLease(next, client, 10);
    setState(next);
    if (tok !== null) {
      if (client === 'Client A') setClientAToken(tok);
      else setClientBToken(tok);
    }
  };

  const pause15s = () => {
    const next = cloneLock(state);
    next.now += 15;
    next.events.push(`t=${next.now}s: simulated 15s GC pause / network stall (lease expired).`);
    setState(next);
  };

  const write = (client: 'Client A' | 'Client B', tok: number | null, val: string) => {
    if (tok === null) return;
    const next = cloneLock(state);
    writeWithFencing(next, client, tok, val, enforceFencing);
    setState(next);
  };

  const reset = () => {
    setState(createLockState());
    setClientAToken(null);
    setClientBToken(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={enforceFencing ? 'primary' : 'secondary'} onClick={() => setEnforceFencing((v) => !v)}>
          Storage fencing: {enforceFencing ? 'ON (Safe)' : 'OFF (Unsafe)'}
        </Button>
        <Button size="sm" variant="secondary" onClick={pause15s}>Advance clock +15s (GC pause)</Button>
        <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
        <Badge tone="neutral" className="font-mono-tabular">t={state.now}s | storage highest=#{state.highestStorageToken}</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 flex flex-col gap-2">
          <div className="font-semibold">Client A (token: {clientAToken ?? 'none'})</div>
          <Button size="sm" variant="secondary" onClick={() => acquire('Client A')}>Acquire lease (10s)</Button>
          <Button size="sm" variant="primary" disabled={clientAToken === null} onClick={() => write('Client A', clientAToken, 'A-balance=$100')}>
            Write A-balance=$100
          </Button>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 flex flex-col gap-2">
          <div className="font-semibold">Client B (token: {clientBToken ?? 'none'})</div>
          <Button size="sm" variant="secondary" onClick={() => acquire('Client B')}>Acquire lease (10s)</Button>
          <Button size="sm" variant="primary" disabled={clientBToken === null} onClick={() => write('Client B', clientBToken, 'B-balance=$500')}>
            Write B-balance=$500
          </Button>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="font-semibold">Protected Storage</div>
          <div className="mt-2 font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">{state.storageValue}</div>
          <div className="mt-1 text-[11px] text-[var(--text-muted)]">
            Lock holder: {state.holder ?? 'none'} (exp t={state.leaseExpiresAt}s)
          </div>
        </div>
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
        <ul className="space-y-0.5 font-mono-tabular text-[11px] text-[var(--text-secondary)] max-h-28 overflow-y-auto">
          {state.events.slice(-6).reverse().map((e, i) => <li key={i}>{e}</li>)}
        </ul>
      </div>

      <DsLabGuide
        objective="Prove why TTL leases alone cannot prevent split-brain writes after a process stall, and how fencing tokens enforce safety at storage."
        caveat="Real systems must validate the token atomically inside the database/storage engine (e.g., UPDATE ... WHERE last_token < $tok), not only inside app memory."
        experiments={[
          'Acquire lease on Client A, advance clock +15s, acquire lease on Client B, write from B, then write stale Client A with fencing ON.',
          'Repeat with Storage fencing OFF and observe Client A silently overwriting B!',
        ]}
        exercises={[
          { q: 'Why does raising lease TTL from 10s to 60s not guarantee safety?', solution: 'GC pauses, VM live migrations, or network stalls can exceed any fixed TTL.' },
          { q: 'Who must validate the fencing token?', solution: 'The authoritative storage/resource server atomically on write, never just the caller.' },
          { q: 'Does NTP clock sync remove the need for fencing tokens?', solution: 'No. Wall clocks drift and jump; monotonic integer tokens avoid clock assumptions entirely.' },
        ]}
      />
    </div>
  );
}
