import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Tab = 'http' | 'dns' | 'osi';

const METHODS: Record<string, { safe: boolean; idempotent: boolean; status: string; resp: string }> = {
  GET: { safe: true, idempotent: true, status: '200 OK', resp: '{"items":["item-1","item-2"],"nextCursor":null}' },
  POST: { safe: false, idempotent: false, status: '201 Created', resp: '{"id":"ord_91","status":"DRAFT"}' },
  PUT: { safe: false, idempotent: true, status: '200 OK', resp: '{"id":"ord_91","status":"UPDATED"}' },
  DELETE: { safe: false, idempotent: true, status: '204 No Content', resp: '' },
};

const OSI_LAYERS = [
  { num: 'L7', name: 'Application', proto: 'HTTP/3, DNS, TLS, WebSockets', wrap: 'HTTP Request / JSON Payload' },
  { num: 'L6', name: 'Presentation', proto: 'TLS framing, UTF-8, gzip', wrap: 'Encrypted / compressed bytes' },
  { num: 'L5', name: 'Session', proto: 'TLS session / RPC stream', wrap: 'Connection dialogue context' },
  { num: 'L4', name: 'Transport', proto: 'TCP, UDP, QUIC', wrap: 'TCP/UDP header (Src/Dst Port, Seq)' },
  { num: 'L3', name: 'Network', proto: 'IPv4, IPv6, ICMP, BGP', wrap: 'IP header (Src/Dst IP, TTL)' },
  { num: 'L2', name: 'Data Link', proto: 'Ethernet, Wi-Fi, ARP', wrap: 'Frame header (Src/Dst MAC) + FCS' },
  { num: 'L1', name: 'Physical', proto: 'Fiber, copper, RF', wrap: 'Bits / light pulses / radio waves' },
];

export function HttpDnsLab() {
  const [tab, setTab] = useState<Tab>('http');
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET');
  const [withAuth, setWithAuth] = useState(true);
  const [withIdem, setWithIdem] = useState(false);
  const [dnsCached, setDnsCached] = useState(false);
  const [layerIdx, setLayerIdx] = useState(0);

  const meta = METHODS[method];
  const rawReq = [
    `${method} /v1/orders HTTP/1.1`,
    'Host: api.example.com',
    withAuth ? 'Authorization: Bearer <access-token>' : null,
    method === 'POST' && withIdem ? 'Idempotency-Key: idem_8f2a' : null,
    method === 'POST' || method === 'PUT' ? 'Content-Type: application/json\n\n{"sku":"KB-1","qty":1}' : '',
  ].filter(Boolean).join('\n');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="HTTP DNS and OSI tabs">
        {([
          ['http', 'HTTP Request Builder'],
          ['dns', 'DNS TTL Simulator'],
          ['osi', 'OSI Encapsulation'],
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

      {tab === 'http' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((m) => (
              <Button key={m} size="sm" variant={method === m ? 'primary' : 'secondary'} onClick={() => setMethod(m)}>{m}</Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => setWithAuth((v) => !v)}>Auth: {withAuth ? 'ON' : 'OFF'}</Button>
            <Button size="sm" variant="ghost" onClick={() => setWithIdem((v) => !v)}>Idempotency-Key: {withIdem ? 'ON' : 'OFF'}</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone={meta.safe ? 'ok' : 'neutral'}>{meta.safe ? 'Safe' : 'Mutating'}</Badge>
            <Badge tone={meta.idempotent || (method === 'POST' && withIdem) ? 'ok' : 'warn'}>
              {meta.idempotent ? 'Naturally Idempotent' : withIdem ? 'Guarded Idempotent' : 'Not Idempotent'}
            </Badge>
            <Badge tone={withAuth ? 'accent' : 'danger'}>{withAuth ? meta.status : '401 Unauthorized'}</Badge>
          </div>
          <pre className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]">{rawReq}</pre>
          <pre className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono text-xs text-[var(--text-secondary)]">
            {withAuth ? `HTTP/1.1 ${meta.status}\nContent-Type: application/json\n\n${meta.resp || '(empty body)'}` : 'HTTP/1.1 401 Unauthorized\nContent-Type: application/problem+json\n\n{"status":401,"code":"unauthorized"}'}
          </pre>
        </div>
      ) : null}

      {tab === 'dns' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={!dnsCached ? 'primary' : 'secondary'} onClick={() => setDnsCached(false)}>Cold Cache (Full Lookup)</Button>
            <Button size="sm" variant={dnsCached ? 'primary' : 'secondary'} onClick={() => setDnsCached(true)}>Warm Resolver Cache (TTL hit)</Button>
          </div>
          <div className="flex flex-col gap-2 text-xs">
            {(dnsCached
              ? ['1. Stub Resolver checks local OS/browser cache -> HIT (TTL remaining: 142s) -> returns 203.0.113.10 immediately.']
              : [
                  '1. Stub Resolver asks Recursive Resolver (cache miss).',
                  '2. Recursive queries Root Server (.) -> referral to .com TLD.',
                  '3. Recursive queries .com TLD -> referral to example.com authoritative NS.',
                  '4. Authoritative NS returns A record 203.0.113.10 (TTL 300s).',
                  '5. Recursive caches answer for 300s and replies to browser.',
                ]
            ).map((step) => (
              <div key={step} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)]">
                {step}
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Educational simulation using documentation IP 203.0.113.10 (RFC 5737). Real lookups vary with Anycast caches and DNSSEC.
          </p>
        </div>
      ) : null}

      {tab === 'osi' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {OSI_LAYERS.map((l, idx) => (
              <Button key={l.num} size="sm" variant={layerIdx === idx ? 'primary' : 'secondary'} onClick={() => setLayerIdx(idx)}>
                {l.num} {l.name}
              </Button>
            ))}
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <div className="font-semibold text-[var(--text-primary)]">{OSI_LAYERS[layerIdx].num}: {OSI_LAYERS[layerIdx].name} Layer</div>
            <p className="mt-1 text-[var(--text-secondary)]">Example protocols: {OSI_LAYERS[layerIdx].proto}</p>
            <p className="mt-1 text-[var(--accent)]">Encapsulation added on send: {OSI_LAYERS[layerIdx].wrap}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
