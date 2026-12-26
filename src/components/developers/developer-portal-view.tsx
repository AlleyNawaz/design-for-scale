import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EXPLORER_ENDPOINTS, LOCAL_API_BASE, sandboxResponse } from '@/platform/explorer';
import { DOCUMENTED_ROUTES } from '@/platform/routes';
import { API_SCOPES, WEBHOOK_EVENTS } from '@/platform/types';

const SECTIONS = [
  { id: 'start', label: 'Getting started' },
  { id: 'overview', label: 'API overview' },
  { id: 'auth', label: 'Authentication' },
  { id: 'scopes', label: 'Scopes' },
  { id: 'reference', label: 'API reference' },
  { id: 'examples', label: 'Examples' },
  { id: 'pagination', label: 'Pagination' },
  { id: 'errors', label: 'Errors' },
  { id: 'limits', label: 'Rate limits' },
  { id: 'webhooks', label: 'Webhooks' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'versioning', label: 'Versioning' },
  { id: 'security', label: 'Security' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
] as const;

export function DeveloperPortalView() {
  const [section, setSection] = useState<(typeof SECTIONS)[number]['id']>('start');
  const [selected, setSelected] = useState('GET /api/v1/lessons');
  const [probe, setProbe] = useState<string>('Local API not checked yet.');
  const selectedRoute = useMemo(
    () =>
      EXPLORER_ENDPOINTS.find((route) => `${route.method} ${route.path}` === selected) ?? EXPLORER_ENDPOINTS[0],
    [selected],
  );
  const sandbox = sandboxResponse(selectedRoute.method, selectedRoute.path);

  async function probeLocalApi() {
    try {
      const response = await fetch(`${LOCAL_API_BASE}/api/v1/health`);
      const payload = await response.json();
      setProbe(`Real local response from ${LOCAL_API_BASE}: ${JSON.stringify(payload)}`);
    } catch {
      setProbe('The local API is not running. Start it with npm run api. Sandbox examples below are simulated.');
    }
  }

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Developer platform
            </h1>
            <Badge tone="warn">Local API only</Badge>
          </div>
          <p className="max-w-[72ch] text-[13px] leading-relaxed text-[var(--text-secondary)]">
            Design for Scale documents a local developer API for published curriculum data. The hosted website is still a
            static app. Tokens, private learner records, and webhooks work only while `npm run api` is running on this
            machine. Browser notes and progress are not exposed.
          </p>
        </header>

        <nav aria-label="Developer documentation sections" className="flex flex-wrap gap-1.5">
          {SECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              aria-current={section === item.id ? 'page' : undefined}
              className={`pressable h-8 rounded-[var(--radius-sm)] px-2.5 text-[12px] font-medium cursor-pointer ${
                section === item.id
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {section === 'start' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Getting started</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Start the local API, then request published lessons. No token is required for public catalog routes.
            </p>
            <pre className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              {`npm run api\ncurl http://127.0.0.1:8787/api/v1/lessons?page=1&pageSize=5`}
            </pre>
            <Button variant="secondary" size="sm" onClick={() => void probeLocalApi()}>
              Check local API
            </Button>
            <p className="text-sm text-[var(--text-secondary)]" role="status">
              {probe}
            </p>
          </section>
        ) : null}

        {section === 'overview' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">API overview</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Public routes return published lessons, paths, topics, cases, studio projects, and glossary terms.
              Authenticated routes read and write a local platform store used by the API process. They do not read
              `dfs-learning-v2` or other browser stores.
            </p>
          </section>
        ) : null}

        {section === 'auth' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Authentication</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Authenticated requests send `Authorization: Bearer dfs_pat_...`. The API stores only a SHA-256 hash. The
              secret is shown once at creation. Local bootstrap uses an operator secret and is not a public login.
            </p>
          </section>
        ) : null}

        {section === 'scopes' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Authorization scopes</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {API_SCOPES.map((scope) => (
                <li key={scope} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-3 py-2 text-sm">
                  {scope}
                </li>
              ))}
            </ul>
            <p className="text-sm text-[var(--text-secondary)]">
              A token can only reach records owned by its user. Scopes never grant another learner&apos;s data.
            </p>
          </section>
        ) : null}

        {section === 'reference' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">API reference</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3">Method</th>
                    <th className="py-2 pr-3">Path</th>
                    <th className="py-2 pr-3">Auth</th>
                    <th className="py-2">Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {DOCUMENTED_ROUTES.map((route) => (
                    <tr key={`${route.method}-${route.path}`} className="border-b border-[var(--border-subtle)]">
                      <td className="py-2 pr-3 font-mono">{route.method}</td>
                      <td className="py-2 pr-3 font-mono">{route.path}</td>
                      <td className="py-2 pr-3">{route.auth}</td>
                      <td className="py-2">{route.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {section === 'examples' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Request examples</h2>
            <pre className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              {`curl "http://127.0.0.1:8787/api/v1/lessons/LES-001"

// JavaScript
const response = await fetch('http://127.0.0.1:8787/api/v1/lessons?page=1');
const payload = await response.json();

# Python
# python3 -c "import urllib.request,json; print(json.load(urllib.request.urlopen('http://127.0.0.1:8787/api/v1/health')))"`}
            </pre>
          </section>
        ) : null}

        {section === 'pagination' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Pagination</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Collection routes use offset pagination with `page` and `pageSize`. The default page size is 20 and the
              maximum is 50. Published catalogs are small and ordered. Cursor pagination is reserved for a future live
              private store.
            </p>
          </section>
        ) : null}

        {section === 'errors' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Error handling</h2>
            <pre className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
              {`{\n  "error": {\n    "code": "insufficient_scope",\n    "message": "This token does not include the notes:write scope.",\n    "requestId": "req_..."\n  }\n}`}
            </pre>
          </section>
        ) : null}

        {section === 'limits' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Rate limits</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Limits are enforced inside one local API process. Anonymous reads allow 60 requests per minute. Writes,
              token creation, search, webhook management, and GitHub lookups have tighter limits. A blocked request
              returns HTTP 429, `Retry-After`, and `X-RateLimit-*` headers.
            </p>
          </section>
        ) : null}

        {section === 'webhooks' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Webhooks</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Local events are {WEBHOOK_EVENTS.join(', ')}. Payloads are signed with HMAC-SHA256 over
              `timestamp.body`. Delivery is at least once. Consumers must ignore duplicate event IDs. Loopback URLs work
              only when local test delivery is enabled.
            </p>
          </section>
        ) : null}

        {section === 'integrations' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Integration management</h2>
            <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold">GitHub</h3>
                <Badge tone="neutral">Not connected</Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Account linking is unavailable because GitHub OAuth is not configured. The local API can look up public
                repository metadata. A repository URL does not prove that project code was tested. Design for Scale does
                not clone, modify, or push to user repositories.
              </p>
              <Button className="mt-3" variant="secondary" size="sm" disabled>
                Connect GitHub
              </Button>
            </article>
          </section>
        ) : null}

        {section === 'versioning' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Versioning</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              The current version is URL-based: `/api/v1`. Additive fields are compatible. Removing or renaming fields is
              a breaking change and would require a new version. Only one version exists.
            </p>
          </section>
        ) : null}

        {section === 'security' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Security guidance</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Keep tokens out of URLs, logs, and browser storage. Verify webhook signatures and timestamps. Reject
              private webhook targets. Public catalog routes never return private learner notes.
            </p>
          </section>
        ) : null}

        {section === 'troubleshooting' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">Troubleshooting</h2>
            <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
              <li>If the portal cannot reach the API, run `npm run api` and check port 8787.</li>
              <li>A 401 response means the token is missing, invalid, expired, or revoked.</li>
              <li>A 403 response means the token is valid but lacks the required scope.</li>
              <li>A 404 on a lesson usually means the lesson is unpublished or the ID is wrong.</li>
            </ul>
          </section>
        ) : null}

        <section className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-4">
          <h2 className="text-base font-semibold">API explorer</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            The explorer shows schemas and simulated responses. It does not send write requests. Simulated output is
            labeled and is not a live API response.
          </p>
          <label className="text-sm" htmlFor="explorer-endpoint">
            Endpoint
          </label>
          <select
            id="explorer-endpoint"
            className="h-9 max-w-xl rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm"
            value={`${selectedRoute.method} ${selectedRoute.path}`}
            onChange={(event) => setSelected(event.target.value)}
          >
            {EXPLORER_ENDPOINTS.map((route) => (
              <option key={`${route.method}-${route.path}`} value={`${route.method} ${route.path}`}>
                {route.method} {route.path}
              </option>
            ))}
          </select>
          <p className="text-sm text-[var(--text-secondary)]">
            Auth: {selectedRoute.auth}. Scopes: {selectedRoute.scopes.join(', ') || 'none'}.
          </p>
          <pre className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
            {JSON.stringify(sandbox, null, 2)}
          </pre>
        </section>
      </div>
    </div>
  );
}
