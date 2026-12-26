import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { routeExchange } from '@/domain/messaging-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

const BINDINGS = [
  { queue: 'billing-q', pattern: 'order.*' },
  { queue: 'audit-q', pattern: 'order.#' },
  { queue: 'eu-tax-q', pattern: 'order.eu.paid' },
];

export function MqPubSubDlqLab() {
  const [exType, setExType] = useState<'direct' | 'fanout' | 'topic'>('topic');
  const [routingKey, setRoutingKey] = useState('order.eu.paid');
  const [dlqItems, setDlqItems] = useState<string[]>([]);
  const [retries, setRetries] = useState(0);
  const [maxRetries, setMaxRetries] = useState(3);
  const [status, setStatus] = useState('Pick an exchange type and routing key to inspect matched queues.');

  const matched = routeExchange(exType, BINDINGS, routingKey);

  const failAttempt = () => {
    const next = retries + 1;
    if (next >= maxRetries) {
      setDlqItems((d) => [...d, `msg-${d.length + 1} (${routingKey})`]);
      setRetries(0);
      setStatus(`Exceeded ${maxRetries} retries -> routed poison message to DLQ.`);
    } else {
      setRetries(next);
      setStatus(`Consumer failed attempt ${next}/${maxRetries} -> requeued with backoff.`);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        {(['direct', 'fanout', 'topic'] as const).map((t) => (
          <Button key={t} size="sm" variant={exType === t ? 'primary' : 'secondary'} onClick={() => setExType(t)}>
            Exchange: {t}
          </Button>
        ))}
        <span className="text-[var(--text-muted)] ml-1">Key:</span>
        {['order.paid', 'order.eu.paid', 'user.signup'].map((k) => (
          <Button key={k} size="sm" variant={routingKey === k ? 'primary' : 'ghost'} onClick={() => setRoutingKey(k)}>
            {k}
          </Button>
        ))}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="font-semibold text-[var(--text-primary)]">Matched Queues ({matched.length})</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {matched.length === 0 ? (
            <span className="text-[var(--text-muted)]">No matching bindings (dropped unless alternate exchange set).</span>
          ) : (
            matched.map((q) => <Badge key={q} tone="ok">{q}</Badge>)
          )}
        </div>
        <p className="mt-2 text-[var(--text-muted)]">Bindings: billing-q (order.*), audit-q (order.#), eu-tax-q (order.eu.paid).</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <Button size="sm" variant="danger" onClick={failAttempt}>Simulate failing message ({retries}/{maxRetries})</Button>
        <Button size="sm" variant="secondary" onClick={() => setMaxRetries((m) => (m === 3 ? 2 : 3))}>Max retries: {maxRetries}</Button>
        <Button size="sm" variant="secondary" disabled={dlqItems.length === 0} onClick={() => { setDlqItems([]); setStatus('Replayed DLQ messages back to main queue.'); }}>
          Replay DLQ ({dlqItems.length})
        </Button>
        <Button size="sm" variant="ghost" onClick={() => { setRetries(0); setDlqItems([]); setStatus('Reset lab.'); }}>Reset</Button>
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-[var(--text-secondary)]">
        <strong>Status:</strong> {status}
      </div>

      <DsLabGuide
        objective="Compare RabbitMQ direct, fanout, and wildcard topic routing alongside bounded retry -> DLQ quarantine."
        caveat="Local deterministic routing model; real RabbitMQ adds prefetch limits, publisher confirms, and quorum queues."
        experiments={[
          'Compare topic key order.paid vs order.eu.paid across billing-q (order.*) and audit-q (order.#).',
          'Trigger failing attempts past maxRetries to route a poison record into the DLQ, then replay.',
        ]}
        exercises={[
          { q: 'Difference between * and # in AMQP topic bindings?', solution: '* matches exactly one dot-separated word; # matches zero or more words.' },
          { q: 'What happens to an unmatched message without an alternate exchange?', solution: 'The exchange silently drops it.' },
          { q: 'Does moving a poison pill to a DLQ fix the bug?', solution: 'No. It isolates bad records so healthy traffic keeps flowing until fixed and replayed.' },
        ]}
      />
    </div>
  );
}
