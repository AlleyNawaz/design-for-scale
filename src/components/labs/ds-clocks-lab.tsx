import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  compareVectorClocks,
  lamportReceive,
  lamportTick,
  vectorReceive,
  vectorTick,
  type VectorClock,
} from '@/domain/ds-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

interface ClockNode {
  id: 'A' | 'B' | 'C';
  lamport: number;
  vector: VectorClock;
  events: string[];
}

function initNodes(): ClockNode[] {
  return [
    { id: 'A', lamport: 0, vector: { A: 0, B: 0, C: 0 }, events: [] },
    { id: 'B', lamport: 0, vector: { A: 0, B: 0, C: 0 }, events: [] },
    { id: 'C', lamport: 0, vector: { A: 0, B: 0, C: 0 }, events: [] },
  ];
}

function fmtVec(v: VectorClock): string {
  return `[${v.A ?? 0},${v.B ?? 0},${v.C ?? 0}]`;
}

export function DsClocksLab() {
  const [nodes, setNodes] = useState<ClockNode[]>(initNodes);
  const [lastMsg, setLastMsg] = useState<{ from: string; lamport: number; vector: VectorClock } | null>(null);
  const [status, setStatus] = useState('Generate local events or send a message between processes.');

  const localEvent = (id: 'A' | 'B' | 'C') => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== id) return n;
        const l = lamportTick(n.lamport);
        const v = vectorTick(n.vector, id);
        setStatus(`Process ${id} local event -> Lamport=${l}, Vector=${fmtVec(v)}`);
        return { ...n, lamport: l, vector: v, events: [...n.events.slice(-4), `local L=${l} V=${fmtVec(v)}`] };
      }),
    );
  };

  const sendMsg = (from: 'A' | 'B' | 'C', to: 'A' | 'B' | 'C') => {
    const src = nodes.find((n) => n.id === from)!;
    const sentL = lamportTick(src.lamport);
    const sentV = vectorTick(src.vector, from);
    setLastMsg({ from, lamport: sentL, vector: sentV });
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id === from) {
          return { ...n, lamport: sentL, vector: sentV, events: [...n.events.slice(-4), `send->${to} L=${sentL} V=${fmtVec(sentV)}`] };
        }
        if (n.id === to) {
          const recvL = lamportReceive(n.lamport, sentL);
          const recvV = vectorReceive(n.vector, sentV, to);
          setStatus(`${from} -> ${to}: receiver updated to Lamport=${recvL}, Vector=${fmtVec(recvV)}`);
          return { ...n, lamport: recvL, vector: recvV, events: [...n.events.slice(-4), `recv<-${from} L=${recvL} V=${fmtVec(recvV)}`] };
        }
        return n;
      }),
    );
  };

  const relAB = compareVectorClocks(nodes[0].vector, nodes[1].vector);
  const relBC = compareVectorClocks(nodes[1].vector, nodes[2].vector);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => sendMsg('A', 'B')}>Send A -&gt; B</Button>
        <Button size="sm" variant="secondary" onClick={() => sendMsg('B', 'C')}>Send B -&gt; C</Button>
        <Button size="sm" variant="secondary" onClick={() => sendMsg('C', 'A')}>Send C -&gt; A</Button>
        <Button size="sm" variant="ghost" onClick={() => { setNodes(initNodes()); setLastMsg(null); setStatus('Clocks reset to 0.'); }}>
          Reset
        </Button>
        <Badge tone={relAB === 'concurrent' ? 'warn' : 'ok'} className="font-mono-tabular">
          A vs B: {relAB}
        </Badge>
        <Badge tone={relBC === 'concurrent' ? 'warn' : 'ok'} className="font-mono-tabular">
          B vs C: {relBC}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        {nodes.map((n) => (
          <div key={n.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--text-primary)]">Process {n.id}</span>
              <span className="font-mono-tabular text-[var(--accent)]">L={n.lamport} | V={fmtVec(n.vector)}</span>
            </div>
            <Button className="mt-2.5 w-full" size="sm" variant="primary" onClick={() => localEvent(n.id)}>
              + Local event on {n.id}
            </Button>
            <ul className="mt-2.5 space-y-1 font-mono-tabular text-[11px] text-[var(--text-secondary)]">
              {n.events.length === 0 ? <li>(no events yet)</li> : n.events.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          </div>
        ))}
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-secondary)]">
        <strong>Last step:</strong> {status} {lastMsg ? `(in-flight clock ${fmtVec(lastMsg.vector)})` : ''}
      </div>

      <DsLabGuide
        objective="Compare scalar Lamport timestamps with Vector Clocks and identify concurrent events without trusting wall-clock time."
        caveat="Vector clock metadata grows O(N) with number of processes; real storage engines often prune old actors or use Hybrid Logical Clocks (HLC)."
        experiments={[
          'Click local event on A and local event on B: Vector Clocks report concurrent even though one button was clicked second.',
          'Click Send A -> B and verify B merges A vector entries and flips relation to before/after.',
          'Trace a causal chain A -> B -> C and observe transitive ordering.',
        ]}
        exercises={[
          { q: 'If Lamport(x) < Lamport(y), did x definitely cause y?', solution: 'No! Causal order implies L(x) < L(y), NOT the reverse. Concurrent events can have different Lamport numbers.' },
          { q: 'When are two vector clocks concurrent?', solution: 'When neither dominates: some entry is smaller in A while another entry is smaller in B.' },
          { q: 'Why do databases still use HLC?', solution: 'HLC combines a physical clock estimate with a small logical counter, staying bounded O(1) while preserving happened-before ordering.' },
        ]}
      />
    </div>
  );
}
