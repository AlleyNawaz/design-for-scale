import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Field } from '@/components/ui/field';

export function NetworkingLab() {
  const [rttMs, setRttMs] = useState(40);
  const [lossPct, setLossPct] = useState(2);
  const [protocol, setProtocol] = useState<'http1' | 'http2' | 'http3'>('http3');
  const [dnsCached, setDnsCached] = useState(false);

  const dnsRtts = dnsCached ? 0 : 1.5;
  const tcpRtts = protocol === 'http3' ? 0 : 1; // QUIC combines transport + TLS
  const tlsRtts = protocol === 'http3' ? 1 : 1;
  const reqRtts = 1;

  // Simplified head-of-line penalty illustrating TCP vs QUIC behavior under loss
  const lossPenaltyMs =
    protocol === 'http3'
      ? lossPct * rttMs * 0.15
      : lossPct * rttMs * (protocol === 'http2' ? 0.85 : 0.55);

  const phases = [
    { name: 'DNS Lookup', rtts: dnsRtts, ms: dnsRtts * rttMs, note: dnsCached ? 'Served from OS/browser cache' : 'Recursive resolver lookup' },
    { name: protocol === 'http3' ? 'QUIC + TLS 1.3' : 'TCP 3-Way Handshake', rtts: protocol === 'http3' ? tlsRtts : tcpRtts, ms: (protocol === 'http3' ? tlsRtts : tcpRtts) * rttMs, note: protocol === 'http3' ? 'UDP combined handshake (1 RTT)' : 'SYN → SYN-ACK → ACK' },
    ...(protocol === 'http3'
      ? []
      : [{ name: 'TLS 1.3 Handshake', rtts: tlsRtts, ms: tlsRtts * rttMs, note: 'ECDHE key share + cert verification' }]),
    { name: 'HTTP Request + TTFB', rtts: reqRtts, ms: reqRtts * rttMs + 18, note: '1 RTT + 18 ms sample origin compute' },
    { name: 'Packet Loss Penalty', rtts: lossPenaltyMs / rttMs, ms: lossPenaltyMs, note: protocol === 'http3' ? 'Loss isolated to 1 stream' : 'TCP HOL blocks multiplexed streams' },
  ];

  const totalMs = Math.round(phases.reduce((s, p) => s + p.ms, 0));

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <Field label="Protocol" htmlFor="lab-proto">
          <div className="flex gap-1" role="group" aria-label="Protocol version">
            {(['http1', 'http2', 'http3'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProtocol(p)}
                className={clsx(
                  'pressable flex-1 h-8 rounded-[var(--radius-sm)] border text-xs font-mono-tabular cursor-pointer',
                  protocol === p
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]',
                )}
              >
                {p === 'http1' ? 'HTTP/1.1' : p === 'http2' ? 'HTTP/2' : 'HTTP/3'}
              </button>
            ))}
          </div>
        </Field>

        <Field
          label="Base RTT"
          htmlFor="lab-rtt"
          action={<span className="font-mono-tabular text-xs text-[var(--text-primary)]">{rttMs} ms</span>}
        >
          <input id="lab-rtt" type="range" min={5} max={200} value={rttMs} onChange={(e) => setRttMs(Number(e.target.value))} className="dfs-range" />
        </Field>

        <Field
          label="Packet loss"
          htmlFor="lab-loss"
          action={<span className="font-mono-tabular text-xs text-[var(--text-primary)]">{lossPct}%</span>}
        >
          <input id="lab-loss" type="range" min={0} max={10} step={0.5} value={lossPct} onChange={(e) => setLossPct(Number(e.target.value))} className="dfs-range" />
        </Field>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer self-start">
        <input type="checkbox" checked={dnsCached} onChange={(e) => setDnsCached(e.target.checked)} className="accent-[var(--accent)]" />
        <span>Warm DNS cache (skip recursive lookup)</span>
      </label>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
          <span className="text-sm font-semibold text-[var(--text-primary)]">Cold-request waterfall</span>
          <Badge tone={totalMs > 250 ? 'warn' : 'ok'} className="font-mono-tabular">
            Total TTFB: {totalMs} ms
          </Badge>
        </div>

        {phases.map((phase) => {
          const widthPct = totalMs > 0 ? Math.max(2, (phase.ms / totalMs) * 100) : 0;
          return (
            <div key={phase.name} className="grid grid-cols-1 sm:grid-cols-[180px_minmax(0,1fr)_76px] gap-2 items-center text-xs">
              <div>
                <div className="font-medium text-[var(--text-primary)]">{phase.name}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{phase.note}</div>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className={clsx(
                    'h-full rounded-full transition-[width] duration-150',
                    phase.name.includes('Loss') ? 'bg-[var(--status-warn)]' : 'bg-[var(--accent-secondary)]',
                  )}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <span className="text-right font-mono-tabular text-[var(--text-primary)]">
                {Math.round(phase.ms)} ms
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
