import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DsLabGuide } from './ds-lab-guide';

type ServiceKey = 'order' | 'inventory' | 'payment' | 'shipping' | 'notification';

export function EdaEcommerceFlowLab() {
  const [failService, setFailService] = useState<'none' | 'payment' | 'shipping'>('none');
  const [log, setLog] = useState<string[]>(['Ready. Click Place Order to trace async events.']);
  const [states, setStates] = useState<Record<ServiceKey, string>>({
    order: 'idle',
    inventory: 'idle',
    payment: 'idle',
    shipping: 'idle',
    notification: 'idle',
  });

  const placeOrder = () => {
    if (failService === 'payment') {
      setStates({ order: 'cancelled', inventory: 'released', payment: 'failed', shipping: 'skipped', notification: 'sent-fail' });
      setLog([
        'OrderPlaced -> InventoryReserved -> PaymentFailed',
        'Compensation: InventoryReleased -> OrderCancelled -> CustomerNotified',
      ]);
    } else if (failService === 'shipping') {
      setStates({ order: 'retrying-ship', inventory: 'reserved', payment: 'charged', shipping: 'dlq-wait', notification: 'sent-delay' });
      setLog([
        'OrderPlaced -> InventoryReserved -> PaymentCharged -> ShippingUnavailable (503)',
        'Shipping event routed to retry topic (order still paid; pivot transaction retry forward)',
      ]);
    } else {
      setStates({ order: 'completed', inventory: 'reserved', payment: 'charged', shipping: 'dispatched', notification: 'sent-ok' });
      setLog([
        'OrderPlaced -> InventoryReserved -> PaymentCharged -> ShippingDispatched -> EmailSent',
        'All downstream consumers updated asynchronously via domain events.',
      ]);
    }
  };

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="primary" onClick={placeOrder}>Place Order (emit OrderPlaced)</Button>
        <span className="text-[var(--text-muted)]">Inject failure:</span>
        {(['none', 'payment', 'shipping'] as const).map((f) => (
          <Button key={f} size="sm" variant={failService === f ? 'danger' : 'secondary'} onClick={() => setFailService(f)}>
            {f}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => {
          setStates({ order: 'idle', inventory: 'idle', payment: 'idle', shipping: 'idle', notification: 'idle' });
          setLog(['Reset workflow.']);
        }}>Reset</Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {(Object.entries(states) as Array<[ServiceKey, string]>).map(([svc, st]) => (
          <div key={svc} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="font-semibold capitalize">{svc}</div>
            <Badge className="mt-1.5" tone={st.includes('fail') || st.includes('dlq') || st === 'cancelled' ? 'danger' : st === 'idle' ? 'neutral' : 'ok'}>
              {st}
            </Badge>
          </div>
        ))}
      </div>

      <div role="status" aria-live="polite" className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 font-mono-tabular text-[11px] space-y-1">
        {log.map((l, i) => <div key={i}>{l}</div>)}
      </div>

      <DsLabGuide
        objective="Trace event-driven decoupling across Order, Inventory, Payment, Shipping, and Notification services under normal and failure paths."
        caveat="Real services pair event publication with a Transactional Outbox so DB commits and broker events never diverge."
        experiments={[
          'Run happy path (fail=none) and trace OrderPlaced through EmailSent.',
          'Inject payment failure to trigger compensating InventoryReleased before shipping.',
          'Inject shipping failure after payment (pivot transaction) and observe retry-forward behavior.',
        ]}
        exercises={[
          { q: 'Command vs event difference?', solution: 'A command asks for an action (ChargeCard) and can be rejected; an event records an immutable fact that already happened (PaymentCharged).' },
          { q: 'Why does Notification never block checkout?', solution: 'Slow SMTP/SMS outages sit behind an async event consumer instead of delaying the user HTTP response.' },
          { q: 'What breaks if Order service updates DB and publishes to Kafka directly without an Outbox?', solution: 'Dual-write race: crashes between the two calls drop events or emit phantom orders.' },
        ]}
      />
    </div>
  );
}
