import { Play, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { calculateCidr } from '@/domain/lab-engines';

const TCP_STEPS = [
  { label: 'Client → Server: SYN (seq=100)', note: 'Client requests connection with random initial sequence number.' },
  { label: 'Server → Client: SYN-ACK (seq=300, ack=101)', note: 'Server allocates TCB state and acknowledges SYN+1.' },
  { label: 'Client → Server: ACK (seq=101, ack=301)', note: 'Handshake complete! Full-duplex data can now flow.' },
  { label: 'Client → Server: HTTP GET (1,400 bytes)', note: 'Payload segmented up to MSS (~1,460 B on 1500 MTU).' },
  { label: 'Client → Server: FIN / ACK teardown', note: 'Graceful close; client enters TIME_WAIT (~2×MSL) to drain stragglers.' },
];

export function CidrTcpLab() {
  const [cidrInput, setCidrInput] = useState('10.0.12.42/24');
  const [step, setStep] = useState(0);
  const [dropPacket, setDropPacket] = useState(false);

  const info = calculateCidr(cidrInput);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Live CIDR calculator */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3.5">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            IPv4 CIDR subnet calculator
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Try `/24` (254 hosts), `/26` (62 hosts), `/16` (65,534 hosts), or `/32` (single host).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={cidrInput}
            onChange={(e) => setCidrInput(e.target.value)}
            aria-label="IPv4 CIDR notation"
            className="h-8 font-mono-tabular text-xs"
          />
          <Badge tone={info.valid ? 'ok' : 'danger'}>{info.valid ? `/${info.prefix}` : 'Invalid'}</Badge>
        </div>

        {info.valid ? (
          <div className="grid grid-cols-2 gap-2.5 text-xs font-mono-tabular">
            {[
              ['Subnet mask', info.mask],
              ['Network address', info.network],
              ['Broadcast address', info.broadcast],
              ['Usable range', `${info.firstUsable} – ${info.lastUsable}`],
              ['Total addresses', info.totalAddresses.toLocaleString()],
              ['Usable hosts', info.usableHosts.toLocaleString()],
            ].map(([label, val]) => (
              <div key={label} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                <div className="font-sans text-[10px] text-[var(--text-muted)]">{label}</div>
                <div className="mt-0.5 font-semibold text-[var(--text-primary)] break-all">{val}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--status-danger)]">{info.error}</p>
        )}
      </section>

      {/* TCP Handshake stepper */}
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              TCP 3-way handshake &amp; loss trace
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Step through sequence/ACK numbers and simulate a dropped SYN-ACK.
            </p>
          </div>
          <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={dropPacket}
              onChange={(e) => setDropPacket(e.target.checked)}
              className="accent-[var(--status-danger)]"
            />
            <span>Simulate SYN-ACK loss</span>
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          {TCP_STEPS.map((s, idx) => (
            <div
              key={s.label}
              className={`rounded-[var(--radius-sm)] border px-3 py-2 text-xs ${
                idx <= step
                  ? idx === 1 && dropPacket
                    ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--text-primary)]'
                    : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
              }`}
            >
              <div className="font-mono-tabular font-semibold">{s.label}</div>
              <div className="mt-0.5 text-[11px] opacity-85">
                {idx === 1 && dropPacket
                  ? 'DROPPED! Client RTO expires (~1s default) and retransmits SYN before continuing.'
                  : s.note}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setStep((s) => Math.min(TCP_STEPS.length - 1, s + 1))} disabled={step >= TCP_STEPS.length - 1}>
            <Play className="h-3.5 w-3.5" />
            <span>Next packet</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setStep(0)}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </Button>
        </div>
      </section>
    </div>
  );
}
