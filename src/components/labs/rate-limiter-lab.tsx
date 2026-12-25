import { RotateCcw, Zap } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export function RateLimiterLab() {
  const [algo, setAlgo] = useState<'token' | 'fixed'>('token');
  const [tokens, setTokens] = useState(10);
  const [fixedCount, setFixedCount] = useState(0);
  const [windowLabel, setWindowLabel] = useState('00:59');
  const [allowed, setAllowed] = useState(0);
  const [blocked, setBlocked] = useState(0);

  // Circuit breaker state machine
  const [cbState, setCbState] = useState<'CLOSED' | 'OPEN' | 'HALF_OPEN'>('CLOSED');
  const [failures, setFailures] = useState(0);

  const sendBurst = (n: number) => {
    let ok = 0;
    let nope = 0;
    if (algo === 'token') {
      let cur = tokens;
      for (let i = 0; i < n; i++) {
        if (cur >= 1) {
          cur -= 1;
          ok += 1;
        } else {
          nope += 1;
        }
      }
      setTokens(cur);
    } else {
      let cur = fixedCount;
      for (let i = 0; i < n; i++) {
        if (cur < 10) {
          cur += 1;
          ok += 1;
        } else {
          nope += 1;
        }
      }
      setFixedCount(cur);
    }
    setAllowed((a) => a + ok);
    setBlocked((b) => b + nope);
  };

  const advanceSecond = () => {
    if (algo === 'token') {
      setTokens((t) => Math.min(10, t + 2));
    } else {
      setFixedCount(0);
      setWindowLabel((w) => (w === '00:59' ? '01:00 (new window!)' : '00:59'));
    }
  };

  const recordOutcome = (success: boolean) => {
    if (cbState === 'OPEN') return;
    if (success) {
      setFailures(0);
      setCbState('CLOSED');
    } else {
      const next = failures + 1;
      setFailures(next);
      if (cbState === 'HALF_OPEN' || next >= 3) {
        setCbState('OPEN');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Token Bucket vs Fixed Window burst
          </h3>
          <Badge tone="neutral" className="font-mono-tabular">Limit: 10 req</Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {([
            ['token', 'Token Bucket (refill +2/s)'],
            ['fixed', 'Fixed Window (resets at boundary)'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setAlgo(id);
                setTokens(10);
                setFixedCount(0);
                setAllowed(0);
                setBlocked(0);
              }}
              className={`pressable h-7 rounded-[var(--radius-sm)] border px-2.5 text-xs cursor-pointer ${
                algo === id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono-tabular text-xs">
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="font-sans text-[10px] text-[var(--text-muted)]">
              {algo === 'token' ? 'Tokens left' : `Window ${windowLabel}`}
            </div>
            <div className="mt-0.5 text-lg font-semibold text-[var(--accent)]">
              {algo === 'token' ? `${tokens}/10` : `${10 - fixedCount}/10`}
            </div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="font-sans text-[10px] text-[var(--text-muted)]">Allowed (200)</div>
            <div className="mt-0.5 text-lg font-semibold text-[var(--status-ok)]">{allowed}</div>
          </div>
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            <div className="font-sans text-[10px] text-[var(--text-muted)]">Blocked (429)</div>
            <div className="mt-0.5 text-lg font-semibold text-[var(--status-danger)]">{blocked}</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={() => sendBurst(8)}>
            <Zap className="h-3.5 w-3.5" />
            <span>Fire 8 requests</span>
          </Button>
          <Button variant="secondary" size="sm" onClick={advanceSecond}>
            {algo === 'token' ? 'Advance +1s (+2 tokens)' : 'Cross minute boundary'}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Reset rate limiter" onClick={() => { setTokens(10); setFixedCount(0); setAllowed(0); setBlocked(0); }}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          Try firing 8 requests, crossing the minute boundary, and firing 8 again: Fixed Window allows <strong>16</strong> requests inside 2 seconds; Token Bucket smoothly caps the spike.
        </p>
      </section>

      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Circuit Breaker state machine
          </h3>
          <Badge tone={cbState === 'CLOSED' ? 'ok' : cbState === 'OPEN' ? 'danger' : 'warn'} className="font-mono-tabular">
            {cbState}
          </Badge>
        </div>

        <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
          3 consecutive downstream failures trip the breaker <strong>OPEN</strong> so calls fail fast instead of exhausting threads waiting on timeouts.
        </p>

        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono-tabular text-xs">
          Consecutive errors: <strong>{failures} / 3</strong> · State: <strong>{cbState}</strong>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => recordOutcome(false)} disabled={cbState === 'OPEN'}>
            Inject downstream 500
          </Button>
          <Button variant="primary" size="sm" onClick={() => recordOutcome(true)} disabled={cbState === 'OPEN'}>
            Simulate 200 OK
          </Button>
          {cbState === 'OPEN' ? (
            <Button variant="secondary" size="sm" onClick={() => setCbState('HALF_OPEN')}>
              Cooldown expired → HALF_OPEN probe
            </Button>
          ) : null}
          <Button variant="ghost" size="icon" aria-label="Reset circuit breaker" onClick={() => { setCbState('CLOSED'); setFailures(0); }}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </section>
    </div>
  );
}
