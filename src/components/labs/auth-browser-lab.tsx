import clsx from 'clsx';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Tab = 'auth' | 'browser' | 'api';

const AUTH_FLOWS = {
  session: {
    label: 'HttpOnly Session Cookie',
    steps: [
      '1. Browser POST /login with credentials over HTTPS.',
      '2. Server verifies Argon2id/scrypt hash, regenerates fresh random session ID.',
      '3. Stores session in Redis/DB; sets Cookie: sid=...; HttpOnly; Secure; SameSite=Lax.',
      '4. Logout deletes server row immediately (instant revocation).',
    ],
    note: 'Best default for single-backend web apps and BFF architectures. Pair unsafe mutations with SameSite + CSRF tokens.',
  },
  jwt: {
    label: 'Short-Lived JWT + Refresh Rotation',
    steps: [
      '1. Auth issues 10-min signed Access JWT (readable Base64URL claims, NOT encrypted!) + rotating Refresh token.',
      '2. APIs verify signature offline via cached JWKS public keys + iss/aud/exp checks.',
      '3. Refresh swaps old token for new token; replaying an already-used token revokes the entire family.',
    ],
    note: 'Never store secret fields inside JWS JWT claims or long-lived refresh tokens inside localStorage.',
  },
  pkce: {
    label: 'OAuth 2.0 Auth Code + PKCE',
    steps: [
      '1. Client creates random state, nonce, and code_verifier; computes S256 code_challenge.',
      '2. Redirects to /authorize; Auth Server validates exact registered redirect_uri.',
      '3. Callback verifies state matches cookie; exchanges code + raw code_verifier at /token.',
      '4. Receives Access Token (for APIs) + ID Token (for client login identity only).',
    ],
    note: 'Standard OAuth 2.1 baseline replacing deprecated Implicit flow.',
  },
};

const FAULTS = {
  none: { label: 'Healthy', status: '200 OK', detail: 'Passed middleware -> auth -> validation -> service -> DB -> JSON response.' },
  ratelimit: { label: 'Rate Limit', status: '429 Too Many Requests', detail: 'Stopped at edge/gateway before reaching DB. Includes Retry-After header.' },
  auth: { label: 'Auth Failure', status: '401 Unauthorized', detail: 'Stopped at auth middleware with generic message (zero stack trace leak).' },
  validation: { label: 'Bad Input', status: '400 Bad Request', detail: 'Stopped at DTO schema validator returning RFC 9457 Problem Details.' },
  db: { label: 'DB Outage', status: '503 Service Unavailable', detail: 'Caught inside error mapper; /readyz flips unhealthy while hiding raw SQL error text.' },
};

export function AuthBrowserLab() {
  const [tab, setTab] = useState<Tab>('auth');
  const [flow, setFlow] = useState<keyof typeof AUTH_FLOWS>('pkce');
  const [deferJs, setDeferJs] = useState(true);
  const [fault, setFault] = useState<keyof typeof FAULTS>('none');

  const activeFlow = AUTH_FLOWS[flow];
  const activeFault = FAULTS[fault];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Auth browser and API tabs">
        {([
          ['auth', 'Auth Flow Explorer'],
          ['browser', 'Browser Rendering Pipeline'],
          ['api', 'API Fault Lifecycle'],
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

      {tab === 'auth' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(AUTH_FLOWS) as Array<keyof typeof AUTH_FLOWS>).map((k) => (
              <Button key={k} size="sm" variant={flow === k ? 'primary' : 'secondary'} onClick={() => setFlow(k)}>
                {AUTH_FLOWS[k].label}
              </Button>
            ))}
          </div>
          <div className="flex flex-col gap-2 text-xs">
            {activeFlow.steps.map((s) => (
              <div key={s} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--text-primary)]">{s}</div>
            ))}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{activeFlow.note}</p>
        </div>
      ) : null}

      {tab === 'browser' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={!deferJs ? 'primary' : 'secondary'} onClick={() => setDeferJs(false)}>Blocking &lt;script&gt; in &lt;head&gt;</Button>
            <Button size="sm" variant={deferJs ? 'primary' : 'secondary'} onClick={() => setDeferJs(true)}>&lt;script defer&gt;</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(deferJs
              ? ['HTML Stream -> DOM', 'CSS -> CSSOM (parallel)', 'Render Tree -> Layout', 'Paint -> GPU Composite', 'Run deferred JS']
              : ['HTML starts', 'WAIT for blocking CSS', 'PAUSE for sync JS download & run', 'Finish DOM -> Layout', 'Paint -> GPU Composite']
            ).map((stage, i) => (
              <Badge key={stage} tone={stage.includes('PAUSE') || stage.includes('WAIT') ? 'warn' : i >= 3 ? 'ok' : 'accent'}>
                {stage}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {deferJs
              ? 'defer lets the browser download scripts in parallel without halting HTML parsing.'
              : 'Render-blocking scripts inside <head> delay First Contentful Paint unnecessarily.'}
          </p>
        </div>
      ) : null}

      {tab === 'api' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(FAULTS) as Array<keyof typeof FAULTS>).map((k) => (
              <Button key={k} size="sm" variant={fault === k ? 'primary' : 'secondary'} onClick={() => setFault(k)}>
                {FAULTS[k].label}
              </Button>
            ))}
          </div>
          <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
            <Badge tone={fault === 'none' ? 'ok' : 'danger'}>{activeFault.status}</Badge>
            <p className="mt-2 text-[var(--text-primary)]">{activeFault.detail}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
