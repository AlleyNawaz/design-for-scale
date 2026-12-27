import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { PRESET_BLUEPRINTS } from '@/domain/presets';
import type { Blueprint } from '@/domain/schema';
import type { ThreatFlow } from '@/domain/security-sim-engines';
import {
  INTERVIEW_GUIDES,
  INTERVIEW_PROMPTS,
  RELATED_LINKS,
  SECURITY_DOMAINS,
  SECURITY_FUNDAMENTALS,
  SECURITY_JOURNEY,
  SECURITY_PATHS,
  SIMULATION_LABEL,
  STANDARDS_LIBRARY,
  STANDARDS_VERIFIED_ON,
  SYNTHETIC_EVENTS,
  loadSecurityEngineeringProgress,
  masteryFromSecurityEngineering,
  prioritizeAlert,
  reviewAiControls,
  reviewApiRequest,
  reviewAuthFlow,
  reviewCertificate,
  reviewCloudConfig,
  reviewCryptoChoice,
  reviewDependency,
  reviewHeaders,
  reviewInputValidation,
  reviewNetworkPath,
  reviewOutputEncoding,
  reviewSecurityArchitecture,
  reviewSession,
  reviewSqlBinding,
  reviewSyntheticEvents,
  reviewTenantRows,
  reviewThreatFlow,
  reviewUpload,
  reviewWebhook,
  saveSecurityEngineeringProgress,
  type SecurityEngineeringProgress,
} from '@/domain/security-engineering';

const SECTIONS = [
  'Learn',
  'AppSec',
  'Auth',
  'Threat model',
  'Crypto',
  'API',
  'Cloud',
  'Operations',
  'Architecture',
  'Paths',
  'Interview',
  'Standards',
] as const;

type Section = (typeof SECTIONS)[number];

const selectClass =
  'h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-sm';

function markLab(progress: SecurityEngineeringProgress, id: string): SecurityEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

function sampleUnsafeBlueprint(): Blueprint {
  const preset = PRESET_BLUEPRINTS.find((item) => item.id === 'url-shortener') ?? PRESET_BLUEPRINTS[0];
  return {
    ...preset,
    nodes: [
      ...preset.nodes,
      {
        id: 'n-store',
        kind: 'object_store',
        label: 'Public export bucket',
        subtitle: 'Teaching store',
        x: 1180,
        y: 70,
        replicas: 1,
        maxRpsPerReplica: 1000,
        latencyMs: 20,
        availability: 0.999,
        multiAz: true,
      },
    ],
    edges: [
      ...preset.edges,
      {
        id: 'e-public-store',
        sourceId: 'n-client',
        targetId: 'n-store',
        protocol: 'S3',
        trafficShare: 0.1,
        sync: true,
      },
    ],
  };
}

export function SecurityEngineeringView({
  onOpenLesson,
  onOpenLab,
  onOpenCase,
  onOpenStudio,
  onOpenSre,
  onOpenPlayground,
  onOpenCloud,
  onOpenAi,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: () => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenCloud: () => void;
  onOpenAi: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<SecurityEngineeringProgress>(() => loadSecurityEngineeringProgress());
  const mastery = masteryFromSecurityEngineering(progress);

  const persist = (next: SecurityEngineeringProgress) => {
    setProgress(next);
    saveSecurityEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Security engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Design, review, and operate secure software. Labs are educational simulations.
              They do not scan hosts, exploit systems, or run a live security operations center.
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Security engineering sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenLab={onOpenLab}
              onOpenCurriculum={onOpenCurriculum}
              onOpenStudio={onOpenStudio}
              onOpenCase={onOpenCase}
              onOpenSre={onOpenSre}
              onOpenPlayground={onOpenPlayground}
              onOpenCloud={onOpenCloud}
              onOpenAi={onOpenAi}
              onOpenNotes={onOpenNotes}
              onOpenInterviews={onOpenInterviews}
            />
          ) : null}
          {section === 'AppSec' ? <AppSecSection onComplete={() => persist(markLab(progress, 'appsec'))} /> : null}
          {section === 'Auth' ? (
            <AuthSection onComplete={() => persist({ ...markLab(progress, 'auth'), authReviewed: true })} />
          ) : null}
          {section === 'Threat model' ? (
            <ThreatSection onComplete={() => persist({ ...markLab(progress, 'threat'), threatModelWritten: true })} />
          ) : null}
          {section === 'Crypto' ? <CryptoSection onComplete={() => persist(markLab(progress, 'crypto'))} /> : null}
          {section === 'API' ? <ApiSection onComplete={() => persist(markLab(progress, 'api'))} /> : null}
          {section === 'Cloud' ? <CloudSection onComplete={() => persist(markLab(progress, 'cloud'))} /> : null}
          {section === 'Operations' ? (
            <OpsSection onComplete={() => persist({ ...markLab(progress, 'ops'), incidentSummarized: true })} />
          ) : null}
          {section === 'Architecture' ? (
            <ArchitectureSection
              onOpenPlayground={onOpenPlayground}
              onComplete={() => persist({ ...markLab(progress, 'architecture'), architectureReviewed: true })}
            />
          ) : null}
          {section === 'Paths' ? <PathsSection /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Standards' ? <StandardsSection /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenLab,
  onOpenCurriculum,
  onOpenStudio,
  onOpenCase,
  onOpenSre,
  onOpenPlayground,
  onOpenCloud,
  onOpenAi,
  onOpenNotes,
  onOpenInterviews,
}: {
  onOpenLesson: (id: string) => void;
  onOpenLab: () => void;
  onOpenCurriculum: () => void;
  onOpenStudio: () => void;
  onOpenCase: (id: string) => void;
  onOpenSre: () => void;
  onOpenPlayground: () => void;
  onOpenCloud: () => void;
  onOpenAi: () => void;
  onOpenNotes: () => void;
  onOpenInterviews: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Security journey</h2>
        <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
        <ol className="mt-3 list-decimal pl-5">
          {SECURITY_JOURNEY.map((item) => <li key={item}>{item}</li>)}
        </ol>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {SECURITY_FUNDAMENTALS.map((item) => (
            <article key={item.title} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
              <h3 className="font-semibold">{item.title}</h3>
              <p className="mt-1 text-[var(--text-secondary)]">{item.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Curriculum domains</h2>
        <p className="mt-2 text-[var(--text-secondary)]">
          These domains reuse the published Step 14 courses and canonical lessons. Open Curriculum to read the full course text.
        </p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {SECURITY_DOMAINS.map((item) => (
            <article key={item.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
              <h3 className="font-semibold">{item.id}. {item.title}</h3>
              <p className="mt-1 text-[var(--text-secondary)]">{item.focus}</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{item.courses.join(', ')}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Reuse existing courses</h2>
        <p className="mt-2 text-[var(--text-secondary)]">
          Step 14 already teaches CYB-01 to CYB-20. This route connects those courses to labs, the workbench, Studio, SRE, cloud, and AI.
          Completing a lab is practice evidence. It is not a certification.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {RELATED_LINKS.lessons.map((id) => (
            <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={onOpenLab}>Open security labs</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open workbench</Button>
          <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCloud}>Open cloud</Button>
          <Button size="sm" variant="secondary" onClick={onOpenAi}>Open AI</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={onOpenInterviews}>Open interviews</Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {RELATED_LINKS.cases.map((id) => (
            <Button key={id} size="sm" variant="ghost" onClick={() => onOpenCase(id)}>{id}</Button>
          ))}
        </div>
      </section>
    </>
  );
}

function AppSecSection({ onComplete }: { onComplete: () => void }) {
  const [value, setValue] = useState('user_17');
  const [raw, setRaw] = useState('<script>alert(1)</script>');
  const [sqlMode, setSqlMode] = useState<'concatenated' | 'parameterized'>('concatenated');
  const input = reviewInputValidation({ value, maxLength: 12, allowPattern: '^[a-z0-9_]+$' });
  const encoded = reviewOutputEncoding(raw);
  const sql = reviewSqlBinding(sqlMode, "1 OR 1=1");
  const [httpOnly, setHttpOnly] = useState(true);
  const [secure, setSecure] = useState(true);
  const [sameSite, setSameSite] = useState<'Strict' | 'Lax' | 'None'>('Lax');
  const session = reviewSession({ httpOnly, secure, sameSite, rotateOnLogin: true, idleMinutes: 30 });
  const headers = reviewHeaders({
    'strict-transport-security': 'max-age=31536000',
    'content-security-policy': "default-src 'self'",
    'x-content-type-options': 'nosniff',
    'access-control-allow-origin': 'https://app.example',
  });
  const upload = reviewUpload({
    extension: '.png',
    mimeType: 'image/png',
    magicMatches: true,
    sizeMb: 1,
    maxMb: 2,
    renamedToUuid: true,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Application security lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Allowlisted input" htmlFor="sec-input">
          <Input id="sec-input" value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
        <Field label="Untrusted HTML text" htmlFor="sec-html">
          <Input id="sec-html" value={raw} onChange={(event) => setRaw(event.target.value)} />
        </Field>
      </div>
      <p className="mt-2">{input.accepted ? 'Input accepted by the allowlist.' : input.findings.join(' ')}</p>
      <p className="mt-1">Encoded output: <code>{encoded.encoded}</code></p>
      <p className="mt-1 text-[var(--text-secondary)]">{encoded.note}</p>
      <Field label="SQL binding mode" htmlFor="sec-sql">
        <select id="sec-sql" className={selectClass} value={sqlMode} onChange={(event) => setSqlMode(event.target.value as 'concatenated' | 'parameterized')}>
          <option value="concatenated">Concatenated query</option>
          <option value="parameterized">Parameterized query</option>
        </select>
      </Field>
      <p className="mt-2">{sql.query}</p>
      <p className="mt-1 text-[var(--text-secondary)]">{sql.safe ? 'Binding keeps the value as data.' : 'Concatenation lets a value change the query.'}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={httpOnly} onChange={(event) => setHttpOnly(event.target.checked)} /> HttpOnly</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={secure} onChange={(event) => setSecure(event.target.checked)} /> Secure</label>
        <label className="flex items-center gap-2">
          SameSite
          <select className={selectClass} value={sameSite} onChange={(event) => setSameSite(event.target.value as 'Strict' | 'Lax' | 'None')}>
            <option>Strict</option>
            <option>Lax</option>
            <option>None</option>
          </select>
        </label>
      </div>
      <p className="mt-2">{session.findings.join(' ') || 'Session cookie flags look consistent for this teaching check.'}</p>
      <p className="mt-2">Header review: {headers.hardened ? 'required teaching headers are present.' : headers.findings.join(' ')}</p>
      <p className="mt-1">Upload review: {upload.accepted ? 'the sample file passed the teaching checks.' : upload.findings.join(' ')}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record application security lab</Button>
    </section>
  );
}

function AuthSection({ onComplete }: { onComplete: () => void }) {
  const [passwordHash, setPasswordHash] = useState<'sha256' | 'argon2id'>('sha256');
  const [rateLimited, setRateLimited] = useState(false);
  const [genericResetMessage, setGenericResetMessage] = useState(true);
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [tokenSigned, setTokenSigned] = useState(false);
  const [tokenExpired, setTokenExpired] = useState(true);
  const [frontendOnlyAuthz, setFrontendOnlyAuthz] = useState(true);
  const review = reviewAuthFlow({
    passwordHash,
    rateLimited,
    genericResetMessage,
    mfaEnabled,
    tokenSigned,
    tokenExpired,
    frontendOnlyAuthz,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Authentication lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
      <ol className="mt-3 list-decimal pl-5">
        {review.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label="Password hash" htmlFor="sec-hash">
          <select id="sec-hash" className={selectClass} value={passwordHash} onChange={(event) => setPasswordHash(event.target.value as 'sha256' | 'argon2id')}>
            <option value="sha256">Fast SHA-256</option>
            <option value="argon2id">Argon2id</option>
          </select>
        </Field>
        <label className="flex items-center gap-2"><input type="checkbox" checked={rateLimited} onChange={(event) => setRateLimited(event.target.checked)} /> Rate limit login</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={genericResetMessage} onChange={(event) => setGenericResetMessage(event.target.checked)} /> Generic reset message</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={mfaEnabled} onChange={(event) => setMfaEnabled(event.target.checked)} /> MFA enabled</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={tokenSigned} onChange={(event) => setTokenSigned(event.target.checked)} /> Token signature verified</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={tokenExpired} onChange={(event) => setTokenExpired(event.target.checked)} /> Token expired</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={frontendOnlyAuthz} onChange={(event) => setFrontendOnlyAuthz(event.target.checked)} /> Frontend-only authorization</label>
      </div>
      <ul className="mt-3 list-disc pl-5">
        {review.findings.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="mt-2">{review.safe ? 'This teaching flow has no remaining finding.' : 'Identify each insecure setting before calling the flow safe.'}</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record authentication review</Button>
    </section>
  );
}

function ThreatSection({ onComplete }: { onComplete: () => void }) {
  const [flow, setFlow] = useState<ThreatFlow>({
    id: 'flow-orders',
    source: 'Browser',
    target: 'Orders API',
    crossesTrustBoundary: true,
    dataClass: 'pii',
    hasAuth: false,
    hasTls: true,
    hasValidation: false,
    hasAuditLog: false,
    hasRateLimit: false,
  });
  const [mitigation, setMitigation] = useState('Authenticate the caller and authorize the order on the server.');
  const review = reviewThreatFlow(flow);
  const toggle = (key: keyof ThreatFlow) => {
    if (typeof flow[key] === 'boolean') setFlow({ ...flow, [key]: !flow[key] });
  };
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Threat modeling lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
      <p className="mt-2">Assets: customer orders. Entry point: {flow.source}. Trust boundary: public browser to API.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {(['hasAuth', 'hasTls', 'hasValidation', 'hasAuditLog', 'hasRateLimit'] as const).map((key) => (
          <Button key={key} size="sm" variant={flow[key] ? 'primary' : 'secondary'} onClick={() => toggle(key)}>
            {key}: {flow[key] ? 'on' : 'off'}
          </Button>
        ))}
      </div>
      <p className="mt-3">Risk: {review.riskLevel}. Band: {review.risk.band}.</p>
      <ul className="mt-2 list-disc pl-5">
        {review.findings.map((item) => <li key={item.note}>{item.category}: {item.note}</li>)}
      </ul>
      <pre className="mt-3 overflow-x-auto rounded-[var(--radius-sm)] bg-[var(--bg-canvas)] p-3 font-mono text-xs">{review.report.join('\n')}</pre>
      <Field label="Selected mitigation" htmlFor="sec-mitigation">
        <select id="sec-mitigation" className={selectClass} value={mitigation} onChange={(event) => setMitigation(event.target.value)}>
          <option>Authenticate the caller and authorize the order on the server.</option>
          <option>Hide the order button in the browser.</option>
          <option>Validate the request and write an audit log.</option>
        </select>
      </Field>
      <p className="mt-2">{mitigation.startsWith('Hide') ? 'A hidden control is not a mitigation. The server must decide.' : `Mitigation recorded: ${mitigation}`}</p>
      <p className="mt-1 text-[var(--text-secondary)]">Remaining risk stays after the listed controls. A diagram review is not a professional audit.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record threat model</Button>
    </section>
  );
}

function CryptoSection({ onComplete }: { onComplete: () => void }) {
  const [choice, setChoice] = useState<'hash' | 'encrypt' | 'password-hash' | 'sign'>('hash');
  const note = reviewCryptoChoice(choice);
  const cert = reviewCertificate({ hostnameMatches: true, expired: false, chainTrusted: true, revoked: false });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cryptography lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
      <p className="mt-2 text-[var(--text-secondary)]">
        These notes explain when a primitive is appropriate. They do not implement production cryptography.
        Use established libraries. Do not invent an algorithm.
      </p>
      <Field label="Primitive" htmlFor="sec-crypto">
        <select id="sec-crypto" className={selectClass} value={choice} onChange={(event) => setChoice(event.target.value as typeof choice)}>
          <option value="hash">Hashing versus encryption</option>
          <option value="encrypt">Symmetric or asymmetric encryption</option>
          <option value="password-hash">Password hashing</option>
          <option value="sign">Digital signature</option>
        </select>
      </Field>
      <p className="mt-2">{note.note}</p>
      <p className="mt-2">Certificate check: {cert.valid ? 'the teaching chain is accepted.' : cert.issues.join(' ')}</p>
      <p className="mt-1 text-[var(--text-secondary)]">TLS handshake concepts stay in LES-115 and the Step 14 crypto labs. Key rotation replaces a key on a schedule and after exposure.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record cryptography lab</Button>
    </section>
  );
}

function ApiSection({ onComplete }: { onComplete: () => void }) {
  const [owner, setOwner] = useState('user-2');
  const api = reviewApiRequest({
    callerUserId: 'user-1',
    resourceOwnerId: owner,
    callerRole: 'user',
    adminEndpoint: false,
    bodyKeys: ['title'],
    allowedKeys: ['title'],
    authenticated: true,
    requestsInWindow: 3,
    rateLimit: 10,
    responseFields: owner === 'user-1' ? ['id', 'title'] : ['id', 'title', 'email'],
    allowedResponseFields: ['id', 'title'],
  });
  const webhook = reviewWebhook({ signatureValid: true, timestampSkewSeconds: 20, replayed: false });
  const tenant = reviewTenantRows('t1', true);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">API security lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL}</p>
      <Field label="Resource owner" htmlFor="sec-owner">
        <select id="sec-owner" className={selectClass} value={owner} onChange={(event) => setOwner(event.target.value)}>
          <option value="user-1">user-1 owns the object</option>
          <option value="user-2">user-2 owns the object</option>
        </select>
      </Field>
      <p className="mt-2">{api.allowed ? 'The sample request passed object-level checks.' : api.issues.join(' ')}</p>
      <p className="mt-1">Webhook check: {webhook.accepted ? 'signature, freshness, and replay checks passed.' : webhook.issues.join(' ')}</p>
      <p className="mt-1">Tenant filter returned {tenant.rows.length} synthetic rows for tenant t1.</p>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record API lab</Button>
    </section>
  );
}

function CloudSection({ onComplete }: { onComplete: () => void }) {
  const [publicBucket, setPublicBucket] = useState(true);
  const [wildcardIam, setWildcardIam] = useState(true);
  const [secretInRepo, setSecretInRepo] = useState(false);
  const [defaultNetworkOpen, setDefaultNetworkOpen] = useState(true);
  const [rbacWildcard, setRbacWildcard] = useState(true);
  const review = reviewCloudConfig({ publicBucket, wildcardIam, secretInRepo, defaultNetworkOpen, rbacWildcard });
  const network = reviewNetworkPath('edge', 'data', 5432);
  const dep = reviewDependency({ cvss: 9.8, reachable: true, internetExposed: true, fixAvailable: true });
  const ai = reviewAiControls({
    separatesUntrustedData: true,
    validatesOutputs: false,
    toolAllowlistEnforced: false,
    ragTenantAclFiltered: true,
    tokenBudgetCapped: true,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Cloud and AI control review</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{SIMULATION_LABEL} No cloud account or live model is used.</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <label className="flex items-center gap-2"><input type="checkbox" checked={publicBucket} onChange={(event) => setPublicBucket(event.target.checked)} /> Public storage</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={wildcardIam} onChange={(event) => setWildcardIam(event.target.checked)} /> Wildcard IAM</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={secretInRepo} onChange={(event) => setSecretInRepo(event.target.checked)} /> Secret in repo</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={defaultNetworkOpen} onChange={(event) => setDefaultNetworkOpen(event.target.checked)} /> Flat network</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={rbacWildcard} onChange={(event) => setRbacWildcard(event.target.checked)} /> Wildcard RBAC</label>
      </div>
      <ul className="mt-3 list-disc pl-5">
        {review.findings.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="mt-2">Network path edge to data: {network.allowed ? 'allowed' : 'denied'}.</p>
      <p className="mt-1">Dependency triage: {dep.priority}. Scanner ran: {String(dep.scannerRan)}.</p>
      <p className="mt-1">{ai.currentStandard}: {ai.riskCount} open teaching risks.</p>
      <ul className="mt-2 list-disc pl-5">
        {ai.risks.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <Button className="mt-3" size="sm" onClick={onComplete}>Record cloud review</Button>
    </section>
  );
}

function OpsSection({ onComplete }: { onComplete: () => void }) {
  const [threshold, setThreshold] = useState(4);
  const [summary, setSummary] = useState('');
  const review = reviewSyntheticEvents(threshold);
  const priority = prioritizeAlert({ failedLogins: review.failedLogins, exported: true, privileged: false });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Security operations lab</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{review.label}</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Synthetic security events</caption>
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              <th className="py-1 pr-3">Time</th>
              <th className="py-1 pr-3">Actor</th>
              <th className="py-1 pr-3">Action</th>
              <th className="py-1">Note</th>
            </tr>
          </thead>
          <tbody>
            {SYNTHETIC_EVENTS.map((event) => (
              <tr key={event.id} className="border-b border-[var(--border-subtle)]">
                <td className="py-1 pr-3">{event.time}</td>
                <td className="py-1 pr-3">{event.actor}</td>
                <td className="py-1 pr-3">{event.action}</td>
                <td className="py-1">{event.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Field label="Failed-login threshold" htmlFor="sec-threshold">
        <Input id="sec-threshold" type="number" min={1} max={10} value={threshold} onChange={(event) => setThreshold(Number(event.target.value) || 1)} />
      </Field>
      <p className="mt-2">{review.rule}</p>
      <p className="mt-1">{review.correlation}</p>
      <p className="mt-1">Priority {priority.priority}: {priority.reason}</p>
      <Field label="Incident summary" htmlFor="sec-summary">
        <Textarea id="sec-summary" value={summary} onChange={(event) => setSummary(event.target.value)} />
      </Field>
      <Button className="mt-3" size="sm" onClick={onComplete} disabled={summary.trim().length < 24}>
        Record incident summary
      </Button>
    </section>
  );
}

function ArchitectureSection({
  onOpenPlayground,
  onComplete,
}: {
  onOpenPlayground: () => void;
  onComplete: () => void;
}) {
  const blueprint = useMemo(() => sampleUnsafeBlueprint(), []);
  const review = reviewSecurityArchitecture(blueprint);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Architecture security review</h2>
      <p className="mt-2 text-[var(--text-secondary)]">{review.label}</p>
      <p className="mt-2">Sample diagram: {blueprint.name} plus a public object-store path. The workbench remains the only editor.</p>
      <p className="mt-2">Assets: {review.assets.join(', ') || 'none recorded'}</p>
      <p className="mt-1">Trust boundaries: {review.trustBoundaries.join(', ') || 'none recorded'}</p>
      <ul className="mt-3 list-disc pl-5">
        {review.weaknesses.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <p className="mt-2">Missing controls: {review.missingControls.join(' ')}</p>
      <p className="mt-2 text-[var(--text-secondary)]">{review.remainingRisks.join(' ')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open workbench</Button>
        <Button size="sm" onClick={onComplete}>Record architecture review</Button>
      </div>
    </section>
  );
}

function PathsSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Effort estimates assume the listed prerequisites. These paths do not equal a certification and do not promise employment.
      </p>
      <div className="mt-3 grid gap-3">
        {SECURITY_PATHS.map((path) => (
          <article key={path.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{path.title}</h3>
            <p className="mt-1 text-[var(--text-secondary)]">Prerequisites: {path.prerequisites.join(', ')}</p>
            <p className="mt-1">Objectives: {path.objectives.join(' ')}</p>
            <p className="mt-1 text-[var(--text-secondary)]">Courses: {path.courses.join(', ')}. Projects: {path.projects.join(', ')}.</p>
            <p className="mt-1">{path.effort}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview preparation</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Practice the reasoning, trade-offs, and common mistakes. Question Bank answers stay hidden until you open a question.
      </p>
      <ul className="mt-3 list-disc pl-5">
        {INTERVIEW_PROMPTS.map((item) => <li key={item}>{item}</li>)}
      </ul>
      <div className="mt-3 grid gap-3">
        {INTERVIEW_GUIDES.map((item) => (
          <article key={item.prompt} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{item.prompt}</h3>
            <p className="mt-1">{item.reasoning}</p>
            <p className="mt-1 text-[var(--text-secondary)]">Trade-off: {item.tradeoff}</p>
            <p className="mt-1 text-[var(--text-secondary)]">Common mistake: {item.mistake}</p>
          </article>
        ))}
      </div>
      <Button className="mt-3" size="sm" onClick={onOpenInterviews}>Open interview practice</Button>
    </section>
  );
}

function StandardsSection() {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Standards library</h2>
      <p className="mt-2 text-[var(--text-secondary)]">
        Versions were checked on {STANDARDS_VERIFIED_ON}. External pages supplement these lessons. They do not replace them.
      </p>
      <div className="mt-3 grid gap-3">
        {STANDARDS_LIBRARY.map((item) => (
          <article key={item.name} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3">
            <h3 className="font-semibold">{item.name} ({item.version})</h3>
            <p className="mt-1 text-[var(--text-secondary)]">{item.purpose}</p>
            <a className="mt-1 inline-block text-[var(--accent)]" href={item.url} target="_blank" rel="noreferrer">{item.url}</a>
          </article>
        ))}
      </div>
    </section>
  );
}
