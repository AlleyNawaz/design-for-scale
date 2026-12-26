import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CYBER_LAB_SPECS, type CyberLabSpec } from '@/data/cybersecurity/labs';
import {
  analyzeThreatFlow,
  auditSessionCookie,
  checkIrPhaseOrder,
  checkNonceReuseRisk,
  checkSsrfUrlPolicy,
  comparePasswordHashCost,
  compareSqlBinding,
  computeAttackTreeMinCost,
  escapeHtmlText,
  evaluateAbac,
  evaluateAiAppControls,
  evaluateApiAuthz,
  evaluateAuthHardening,
  evaluateCiaCoverage,
  evaluateCsrfRequest,
  evaluateFirewallRules,
  evaluateRbac,
  evaluateRisk,
  filterRowsWithRls,
  getTlsHandshakeSteps,
  inspectCertificateChain,
  IR_PHASES,
  isSafeHrefUrl,
  scoreStrideMatch,
  simulateSignatureVerification,
  simulateToyDiffieHellman,
  toyDigestHex,
  toyXorHex,
  triageDependency,
  validateFileUpload,
  verifyEvidenceIntegrity,
  verifyPasskeyAssertion,
  type SecurityControlItem,
  type StrideCategory,
} from '@/domain/security-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

const CIA_CATALOG: SecurityControlItem[] = [
  { id: 'tls', label: 'TLS 1.3 Encryption', pillar: 'Confidentiality', functionType: 'Preventive', layer: 'Technical' },
  { id: 'rbac', label: 'Least-Privilege RBAC', pillar: 'Confidentiality', functionType: 'Preventive', layer: 'Administrative' },
  { id: 'hmac', label: 'HMAC / Signatures', pillar: 'Integrity', functionType: 'Detective', layer: 'Technical' },
  { id: 'audit', label: 'Immutable Audit Logs', pillar: 'Integrity', functionType: 'Detective', layer: 'Technical' },
  { id: 'backup', label: 'Tested Multi-AZ Backups', pillar: 'Availability', functionType: 'Recovery', layer: 'Technical' },
  { id: 'rate', label: 'API Rate Limiting', pillar: 'Availability', functionType: 'Preventive', layer: 'Technical' },
];

const STRIDE_OPTIONS: StrideCategory[] = [
  'Spoofing',
  'Tampering',
  'Repudiation',
  'Information Disclosure',
  'Denial of Service',
  'Elevation of Privilege',
];

const STRIDE_ANSWER_KEY: Record<string, StrideCategory> = {
  webhook: 'Spoofing',
  price: 'Tampering',
  audit: 'Repudiation',
  stacktrace: 'Information Disclosure',
  flood: 'Denial of Service',
  role: 'Elevation of Privilege',
};

const STRIDE_PROMPTS = [
  { key: 'webhook', text: 'Unsigned webhook endpoint accepts forged caller identity' },
  { key: 'price', text: 'Client modifies unit price inside checkout POST body' },
  { key: 'audit', text: 'Admin deletes records with no append-only audit log' },
  { key: 'stacktrace', text: 'API returns stack trace with secrets on 500 error' },
  { key: 'flood', text: 'Unbounded GraphQL depth exhausts CPU memory' },
  { key: 'role', text: 'Standard user sets role=admin via mass assignment' },
];

function InteractiveBody({ spec }: { spec: CyberLabSpec }) {
  const [ciaIds, setCiaIds] = useState<string[]>(['tls']);
  const [flow, setFlow] = useState({ crossesTrustBoundary: true, dataClass: 'pii' as 'public' | 'pii', hasAuth: false, hasTls: true, hasValidation: false, hasAuditLog: false, hasRateLimit: false });
  const [strideAns, setStrideAns] = useState<Record<string, StrideCategory>>({});
  const [hasMfa, setHasMfa] = useState(false);
  const [hasPatch, setHasPatch] = useState(false);
  const [likelihood, setLikelihood] = useState(4);
  const [impact, setImpact] = useState(5);
  const [mitigated, setMitigated] = useState(false);
  const [xorInput, setXorInput] = useState('HELLO');
  const [xorKey, setXorKey] = useState(42);
  const [nonceB, setNonceB] = useState('nonce-001');
  const [alicePriv, setAlicePriv] = useState(6);
  const [bobPriv, setBobPriv] = useState(15);
  const [hashInput, setHashInput] = useState('sample-passphrase-1');
  const [hashAlgo, setHashAlgo] = useState<'sha256' | 'pbkdf2' | 'bcrypt' | 'argon2id'>('sha256');
  const [sigDoc, setSigDoc] = useState('release-manifest-v1.0');
  const [sigValid, setSigValid] = useState(true);
  const [tlsVer, setTlsVer] = useState<'1.2' | '1.3'>('1.3');
  const [cert, setCert] = useState({ hostname: 'api.example.com', daysRemaining: 45, chainTrusted: true, revoked: false });
  const [authCfg, setAuthCfg] = useState({ passwordHash: 'sha256' as 'sha256' | 'argon2id', rateLimited: false, genericResetMessage: false, mfaEnabled: false });
  const [passkeyOrigin, setPasskeyOrigin] = useState('https://app.example.test');
  const [passkeyChallenge, setPasskeyChallenge] = useState(true);
  const [passkeySig, setPasskeySig] = useState(true);
  const [roles, setRoles] = useState<string[]>(['viewer']);
  const [rbacPerm, setRbacPerm] = useState('delete:users');
  const [abac, setAbac] = useState({ subjectDept: 'finance', resourceDept: 'finance', clearance: 2, requiredClearance: 2, mfaVerified: false, isProductionWrite: true });
  const [cookie, setCookie] = useState({ httpOnly: true, secure: true, sameSite: 'Lax' as 'Strict' | 'Lax' | 'None', rotateOnLogin: false, idleMinutes: 30 });
  const [sqlMode, setSqlMode] = useState<'concatenated' | 'parameterized'>('concatenated');
  const [sqlVal, setSqlVal] = useState("alice' OR '1'='1");
  const [xssText, setXssText] = useState('<img src=x alt="demo">');
  const [hrefVal, setHrefVal] = useState('javascript:example()');
  const [csrf, setCsrf] = useState({ method: 'POST' as 'GET' | 'POST' | 'DELETE', sameSite: 'Lax' as 'Strict' | 'Lax' | 'None', originTrusted: false, csrfTokenValid: false });
  const [ssrfUrl, setSsrfUrl] = useState('http://169.254.169.254/latest/meta-data/');
  const [apiReq, setApiReq] = useState({ callerUserId: 'u1', resourceOwnerId: 'u2', callerRole: 'user' as 'user' | 'admin', adminEndpoint: false, includeRoleKey: true });
  const [upload, setUpload] = useState({ extension: '.exe', mimeType: 'application/octet-stream', magicMatches: false, sizeMb: 8, maxMb: 5, renamedToUuid: false });
  const [segPair, setSegPair] = useState<{ from: string; to: string; port: number }>({ from: 'dmz', to: 'db', port: 5432 });
  const [tenantId, setTenantId] = useState('tenant-a');
  const [dbPerm, setDbPerm] = useState(true);
  const [codingIdx, setCodingIdx] = useState(0);
  const [dep, setDep] = useState({ cvss: 8.6, reachable: true, internetExposed: true, fixAvailable: true });
  const [irIdx, setIrIdx] = useState(0);
  const [evidenceText, setEvidenceText] = useState('disk-image-header-v1');
  const [custodyOk, setCustodyOk] = useState(true);
  const [aiCfg, setAiCfg] = useState({ separatesUntrustedData: false, validatesOutputs: false, toolAllowlistEnforced: false, ragTenantAclFiltered: false, tokenBudgetCapped: false });

  if (spec.id === 'cyb-lab-01') {
    const res = evaluateCiaCoverage(ciaIds, CIA_CATALOG);
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {CIA_CATALOG.map((c) => {
            const on = ciaIds.includes(c.id);
            return (
              <Button key={c.id} size="sm" variant={on ? 'primary' : 'secondary'} onClick={() => setCiaIds((prev) => on ? prev.filter((x) => x !== c.id) : [...prev, c.id])}>
                {c.label} ({c.pillar[0]})
              </Button>
            );
          })}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">
          Coverage: {res.coveragePct}% | C:{res.counts.Confidentiality} I:{res.counts.Integrity} A:{res.counts.Availability}
          {res.gaps.length ? ` | Gaps: ${res.gaps.join(', ')}` : ' | Balanced baseline achieved'}
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-02') {
    const res = analyzeThreatFlow({ id: 'f1', source: 'Browser', target: 'API', ...flow });
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(['hasAuth', 'hasTls', 'hasValidation', 'hasAuditLog', 'hasRateLimit'] as const).map((k) => (
            <Button key={k} size="sm" variant={flow[k] ? 'primary' : 'secondary'} onClick={() => setFlow((f) => ({ ...f, [k]: !f[k] }))}>
              {k.replace('has', '')}: {flow[k] ? 'ON' : 'OFF'}
            </Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="space-y-1">
          <Badge tone={res.riskLevel === 'Low' ? 'ok' : res.riskLevel === 'Medium' ? 'warn' : 'danger'}>Risk: {res.riskLevel}</Badge>
          {res.findings.map((f) => <p key={f.category + f.note} className="text-[var(--text-secondary)]"><strong>{f.category}:</strong> {f.note}</p>)}
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-03') {
    const score = scoreStrideMatch(strideAns, STRIDE_ANSWER_KEY);
    return (
      <div className="space-y-2">
        {STRIDE_PROMPTS.map((p) => (
          <div key={p.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded border border-[var(--border-subtle)] p-2">
            <span>{p.text}</span>
            <select
              aria-label={p.text}
              value={strideAns[p.key] ?? ''}
              onChange={(e) => setStrideAns((s) => ({ ...s, [p.key]: e.target.value as StrideCategory }))}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs"
            >
              <option value="">Select threat...</option>
              {STRIDE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        ))}
        <div role="status" aria-live="polite" className="font-mono-tabular">Score: {score.correct} / {score.total}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-04') {
    const minCost = computeAttackTreeMinCost({
      id: 'root', label: 'Admin Access', gate: 'OR',
      children: [
        { id: 'pw', label: 'Credential Path', gate: 'AND', children: [{ id: 'guess', label: 'Password', cost: 2 }, ...(hasMfa ? [{ id: 'mfa', label: 'Phishing-Resistant MFA', cost: 9 }] : [])] },
        { id: 'vuln', label: 'Unpatched App', cost: hasPatch ? 10 : 3 },
      ],
    });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={hasMfa ? 'primary' : 'secondary'} onClick={() => setHasMfa((v) => !v)}>MFA Gate (AND): {hasMfa ? 'ON (+9)' : 'OFF'}</Button>
          <Button size="sm" variant={hasPatch ? 'primary' : 'secondary'} onClick={() => setHasPatch((v) => !v)}>Patched App: {hasPatch ? 'ON (cost 10)' : 'OFF (cost 3)'}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Weakest path cost: {minCost} (higher = stronger defense in depth)</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-05') {
    const res = evaluateRisk(likelihood, impact, mitigated);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" variant="secondary" onClick={() => setLikelihood((v) => v >= 5 ? 1 : v + 1)}>Likelihood: {likelihood}/5</Button>
          <Button size="sm" variant="secondary" onClick={() => setImpact((v) => v >= 5 ? 1 : v + 1)}>Impact: {impact}/5</Button>
          <Button size="sm" variant={mitigated ? 'primary' : 'secondary'} onClick={() => setMitigated((v) => !v)}>Controls Applied: {mitigated ? 'YES' : 'NO'}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.band === 'Low' ? 'ok' : res.band === 'Medium' ? 'warn' : 'danger'}>{res.band} (score {res.score})</Badge> {res.treatment}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-06') {
    const nonce = checkNonceReuseRisk('nonce-001', nonceB);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input aria-label="Synthetic plaintext" value={xorInput} onChange={(e) => setXorInput(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
          <Button size="sm" variant="secondary" onClick={() => setXorKey((k) => (k + 13) % 256)}>Key byte: {xorKey}</Button>
          <Button size="sm" variant={nonce.safe ? 'primary' : 'danger'} onClick={() => setNonceB((n) => n === 'nonce-001' ? 'nonce-002' : 'nonce-001')}>Second nonce: {nonceB}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Toy XOR Hex: {toyXorHex(xorInput, xorKey)} | {nonce.message}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-07') {
    const dh = simulateToyDiffieHellman(23, 5, alicePriv, bobPriv);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => setAlicePriv((v) => (v % 19) + 2)}>Alice private: {alicePriv}</Button>
          <Button size="sm" variant="secondary" onClick={() => setBobPriv((v) => (v % 19) + 2)}>Bob private: {bobPriv}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">
          Alice Pub: {dh.alicePub} | Bob Pub: {dh.bobPub} | Shared: {dh.aliceShared} === {dh.bobShared} ({dh.matched ? 'MATCH' : 'MISMATCH'})
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-08') {
    const cost = comparePasswordHashCost(hashAlgo);
    return (
      <div className="space-y-2">
        <input aria-label="Test string for avalanche" value={hashInput} onChange={(e) => setHashInput(e.target.value)} className="w-full max-w-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
        <div className="flex flex-wrap gap-1.5">
          {(['sha256', 'pbkdf2', 'bcrypt', 'argon2id'] as const).map((a) => (
            <Button key={a} size="sm" variant={hashAlgo === a ? 'primary' : 'secondary'} onClick={() => setHashAlgo(a)}>{a}</Button>
          ))}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">
          Toy digest: {toyDigestHex(hashInput)} | 1B guesses: {cost.secondsForBillionGuesses}s | Memory-hard: {String(cost.memoryHard)} | Recommended: {String(cost.recommended)}
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-09') {
    const baseDigest = toyDigestHex('release-manifest-v1.0');
    const res = simulateSignatureVerification(sigDoc, baseDigest, sigValid);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input aria-label="Manifest payload" value={sigDoc} onChange={(e) => setSigDoc(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
          <Button size="sm" variant={sigValid ? 'primary' : 'danger'} onClick={() => setSigValid((v) => !v)}>Key Signature: {sigValid ? 'VALID' : 'INVALID'}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.verified ? 'ok' : 'danger'}>{res.verified ? 'VERIFIED' : 'REJECTED'}</Badge> {res.verdict}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-10') {
    const tls = getTlsHandshakeSteps(tlsVer);
    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <Button size="sm" variant={tlsVer === '1.2' ? 'primary' : 'secondary'} onClick={() => setTlsVer('1.2')}>TLS 1.2</Button>
          <Button size="sm" variant={tlsVer === '1.3' ? 'primary' : 'secondary'} onClick={() => setTlsVer('1.3')}>TLS 1.3</Button>
        </div>
        <div role="status" aria-live="polite" className="space-y-1 font-mono-tabular">
          <div>RTT: {tls.rtt} | Forward Secrecy default: {String(tls.forwardSecrecyDefault)}</div>
          {tls.steps.map((s) => <div key={s}>{s}</div>)}
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-11') {
    const res = inspectCertificateChain({ ...cert, sanList: ['api.example.com', '*.example.com'] });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setCert((c) => ({ ...c, hostname: c.hostname === 'api.example.com' ? 'evil.invalid' : 'api.example.com' }))}>Host: {cert.hostname}</Button>
          <Button size="sm" variant="secondary" onClick={() => setCert((c) => ({ ...c, daysRemaining: c.daysRemaining > 0 ? -5 : 45 }))}>Expiry: {cert.daysRemaining}d</Button>
          <Button size="sm" variant="secondary" onClick={() => setCert((c) => ({ ...c, chainTrusted: !c.chainTrusted }))}>CA Trust: {String(cert.chainTrusted)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setCert((c) => ({ ...c, revoked: !c.revoked }))}>Revoked: {String(cert.revoked)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.valid ? 'ok' : 'danger'}>{res.valid ? 'VALID CHAIN' : 'FAILED'}</Badge> {res.issues.join(' ')}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-12') {
    const res = evaluateAuthHardening(authCfg);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={authCfg.passwordHash === 'argon2id' ? 'primary' : 'danger'} onClick={() => setAuthCfg((c) => ({ ...c, passwordHash: c.passwordHash === 'argon2id' ? 'sha256' : 'argon2id' }))}>Hash: {authCfg.passwordHash}</Button>
          <Button size="sm" variant={authCfg.rateLimited ? 'primary' : 'secondary'} onClick={() => setAuthCfg((c) => ({ ...c, rateLimited: !c.rateLimited }))}>Rate limit: {String(authCfg.rateLimited)}</Button>
          <Button size="sm" variant={authCfg.genericResetMessage ? 'primary' : 'secondary'} onClick={() => setAuthCfg((c) => ({ ...c, genericResetMessage: !c.genericResetMessage }))}>Generic reset: {String(authCfg.genericResetMessage)}</Button>
          <Button size="sm" variant={authCfg.mfaEnabled ? 'primary' : 'secondary'} onClick={() => setAuthCfg((c) => ({ ...c, mfaEnabled: !c.mfaEnabled }))}>MFA: {String(authCfg.mfaEnabled)}</Button>
        </div>
        <div role="status" aria-live="polite">Score: {res.score}/100 {res.findings.length ? `| ${res.findings.join(' ')}` : '| Strong authentication baseline'}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-13') {
    const res = verifyPasskeyAssertion({ expectedOrigin: 'https://app.example.test', actualOrigin: passkeyOrigin, challengeMatches: passkeyChallenge, signatureValid: passkeySig });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={passkeyOrigin === 'https://app.example.test' ? 'primary' : 'danger'} onClick={() => setPasskeyOrigin((o) => o === 'https://app.example.test' ? 'https://fake-login.test' : 'https://app.example.test')}>Origin: {passkeyOrigin}</Button>
          <Button size="sm" variant={passkeyChallenge ? 'primary' : 'danger'} onClick={() => setPasskeyChallenge((v) => !v)}>Challenge match: {String(passkeyChallenge)}</Button>
          <Button size="sm" variant={passkeySig ? 'primary' : 'danger'} onClick={() => setPasskeySig((v) => !v)}>Signature valid: {String(passkeySig)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.accepted ? 'ok' : 'danger'}>{res.accepted ? 'ACCEPTED' : 'BLOCKED'}</Badge> {res.reasons.join(' ')}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-14') {
    const map = { viewer: ['read:docs'], editor: ['read:docs', 'write:docs'], admin: ['read:docs', 'write:docs', 'delete:users'] };
    const res = evaluateRbac(roles, map, rbacPerm);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {(['viewer', 'editor', 'admin'] as const).map((r) => (
            <Button key={r} size="sm" variant={roles.includes(r) ? 'primary' : 'secondary'} onClick={() => setRoles((prev) => prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r])}>Role: {r}</Button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => setRbacPerm((p) => p === 'delete:users' ? 'write:docs' : 'delete:users')}>Check: {rbacPerm}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.allowed ? 'ok' : 'danger'}>{res.allowed ? 'ALLOW' : 'DENY'}</Badge> {res.allowed ? `Granted by: ${res.grantedBy.join(', ')}` : 'Default deny'}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-15') {
    const res = evaluateAbac(abac);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setAbac((a) => ({ ...a, subjectDept: a.subjectDept === 'finance' ? 'sales' : 'finance' }))}>Dept: {abac.subjectDept}</Button>
          <Button size="sm" variant="secondary" onClick={() => setAbac((a) => ({ ...a, clearance: a.clearance === 2 ? 1 : 2 }))}>Clearance: {abac.clearance}</Button>
          <Button size="sm" variant={abac.mfaVerified ? 'primary' : 'danger'} onClick={() => setAbac((a) => ({ ...a, mfaVerified: !a.mfaVerified }))}>Step-up MFA: {String(abac.mfaVerified)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.allowed ? 'ok' : 'danger'}>{res.allowed ? 'ALLOW' : 'DENY'}</Badge> {res.reasons.join(' ')}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-16') {
    const res = auditSessionCookie(cookie);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={cookie.httpOnly ? 'primary' : 'danger'} onClick={() => setCookie((c) => ({ ...c, httpOnly: !c.httpOnly }))}>HttpOnly: {String(cookie.httpOnly)}</Button>
          <Button size="sm" variant={cookie.secure ? 'primary' : 'danger'} onClick={() => setCookie((c) => ({ ...c, secure: !c.secure }))}>Secure: {String(cookie.secure)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setCookie((c) => ({ ...c, sameSite: c.sameSite === 'Lax' ? 'None' : 'Lax' }))}>SameSite: {cookie.sameSite}</Button>
          <Button size="sm" variant={cookie.rotateOnLogin ? 'primary' : 'danger'} onClick={() => setCookie((c) => ({ ...c, rotateOnLogin: !c.rotateOnLogin }))}>Rotate on login: {String(cookie.rotateOnLogin)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.hardened ? 'ok' : 'warn'}>{res.hardened ? 'HARDENED' : 'NEEDS FIXES'}</Badge> {res.issues.join(' ')}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-17') {
    const res = compareSqlBinding(sqlMode, sqlVal);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={sqlMode === 'concatenated' ? 'danger' : 'secondary'} onClick={() => setSqlMode('concatenated')}>Concatenated</Button>
          <Button size="sm" variant={sqlMode === 'parameterized' ? 'primary' : 'secondary'} onClick={() => setSqlMode('parameterized')}>Parameterized</Button>
          <input aria-label="Synthetic SQL input" value={sqlVal} onChange={(e) => setSqlVal(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">
          <div>{res.sqlTemplate}</div>
          <div>Params: {JSON.stringify(res.boundParams)} | {res.explanation}</div>
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-18') {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input aria-label="HTML text sample" value={xssText} onChange={(e) => setXssText(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
          <input aria-label="URL href sample" value={hrefVal} onChange={(e) => setHrefVal(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">
          Escaped text: {escapeHtmlText(xssText)} | href allowed: {String(isSafeHrefUrl(hrefVal))}
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-19') {
    const res = evaluateCsrfRequest(csrf);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={csrf.originTrusted ? 'primary' : 'danger'} onClick={() => setCsrf((c) => ({ ...c, originTrusted: !c.originTrusted }))}>Trusted Origin: {String(csrf.originTrusted)}</Button>
          <Button size="sm" variant={csrf.csrfTokenValid ? 'primary' : 'danger'} onClick={() => setCsrf((c) => ({ ...c, csrfTokenValid: !c.csrfTokenValid }))}>CSRF Token: {String(csrf.csrfTokenValid)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setCsrf((c) => ({ ...c, method: c.method === 'POST' ? 'GET' : 'POST' }))}>Method: {csrf.method}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.allowed ? 'ok' : 'danger'}>{res.allowed ? 'ALLOWED' : 'BLOCKED'}</Badge> {res.note}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-20') {
    const res = checkSsrfUrlPolicy(ssrfUrl);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {['http://169.254.169.254/latest/meta-data/', 'https://127.0.0.1/admin', 'https://api.example.org/hook'].map((u) => (
            <Button key={u} size="sm" variant="secondary" onClick={() => setSsrfUrl(u)}>{u.replace('https://', '').replace('http://', '')}</Button>
          ))}
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.allowed ? 'ok' : 'danger'}>{res.allowed ? 'PASS STATIC CHECK' : 'BLOCKED'}</Badge> {res.reason}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-21') {
    const res = evaluateApiAuthz({
      ...apiReq,
      bodyKeys: apiReq.includeRoleKey ? ['bio', 'role'] : ['bio'],
      allowedKeys: ['bio'],
    });
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setApiReq((r) => ({ ...r, resourceOwnerId: r.resourceOwnerId === 'u2' ? 'u1' : 'u2' }))}>Owner: {apiReq.resourceOwnerId} (caller u1)</Button>
          <Button size="sm" variant="secondary" onClick={() => setApiReq((r) => ({ ...r, adminEndpoint: !r.adminEndpoint }))}>Admin route: {String(apiReq.adminEndpoint)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setApiReq((r) => ({ ...r, includeRoleKey: !r.includeRoleKey }))}>Send role field: {String(apiReq.includeRoleKey)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.allowed ? 'ok' : 'danger'}>{res.allowed ? 'ALLOW' : 'DENY'}</Badge> {res.issues.join(' ')}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-22') {
    const res = validateFileUpload(upload);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setUpload((u) => ({ ...u, extension: u.extension === '.exe' ? '.pdf' : '.exe' }))}>Ext: {upload.extension}</Button>
          <Button size="sm" variant="secondary" onClick={() => setUpload((u) => ({ ...u, magicMatches: !u.magicMatches }))}>Magic bytes ok: {String(upload.magicMatches)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setUpload((u) => ({ ...u, sizeMb: u.sizeMb === 8 ? 2 : 8 }))}>Size: {upload.sizeMb} MB</Button>
          <Button size="sm" variant="secondary" onClick={() => setUpload((u) => ({ ...u, renamedToUuid: !u.renamedToUuid }))}>UUID rename: {String(upload.renamedToUuid)}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.accepted ? 'ok' : 'danger'}>{res.accepted ? 'ACCEPTED' : 'REJECTED'}</Badge> {res.errors.join(' ')}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-23' || spec.id === 'cyb-lab-24') {
    const res = evaluateFirewallRules([
      { id: 'r1-ingress', action: 'ALLOW', fromZone: 'internet', toZone: 'dmz', port: 443 },
      { id: 'r2-app', action: 'ALLOW', fromZone: 'dmz', toZone: 'app', port: 8443 },
      { id: 'r3-db', action: 'ALLOW', fromZone: 'app', toZone: 'db', port: 5432 },
    ], segPair.from, segPair.to, segPair.port);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setSegPair({ from: 'internet', to: 'dmz', port: 443 })}>internet -&gt; dmz:443</Button>
          <Button size="sm" variant="secondary" onClick={() => setSegPair({ from: 'dmz', to: 'db', port: 5432 })}>dmz -&gt; db:5432</Button>
          <Button size="sm" variant="secondary" onClick={() => setSegPair({ from: 'app', to: 'db', port: 5432 })}>app -&gt; db:5432</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.action === 'ALLOW' ? 'ok' : 'danger'}>{res.action}</Badge> Matched rule: {res.matchedRule}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-25') {
    const rows = [
      { id: 'inv-1', tenantId: 'tenant-a', owner: 'alice' },
      { id: 'inv-2', tenantId: 'tenant-b', owner: 'bob' },
    ];
    const res = filterRowsWithRls(rows, tenantId, dbPerm);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="secondary" onClick={() => setTenantId((t) => t === 'tenant-a' ? 'tenant-b' : 'tenant-a')}>Session tenant: {tenantId}</Button>
          <Button size="sm" variant={dbPerm ? 'primary' : 'danger'} onClick={() => setDbPerm((p) => !p)}>SELECT granted: {String(dbPerm)}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">Visible rows: {res.allowed ? res.rows.map((r) => r.id).join(', ') : 'PERMISSION DENIED'}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-26') {
    const items = [
      { lang: 'JavaScript', bad: 'child_process.exec("ls " + input)', good: 'execFile("ls", [input], { shell: false })' },
      { lang: 'Python', bad: 'cursor.execute(f"SELECT * FROM u WHERE id={uid}")', good: 'cursor.execute("SELECT * FROM u WHERE id = %s", (uid,))' },
      { lang: 'C', bad: 'strcpy(buf, untrusted);', good: 'snprintf(buf, sizeof(buf), "%s", untrusted);' },
    ];
    const cur = items[codingIdx];
    return (
      <div className="space-y-2">
        <div className="flex gap-1.5">
          {items.map((it, i) => <Button key={it.lang} size="sm" variant={i === codingIdx ? 'primary' : 'secondary'} onClick={() => setCodingIdx(i)}>{it.lang}</Button>)}
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular space-y-1">
          <div className="text-[var(--status-danger)]">Unsafe: {cur.bad}</div>
          <div className="text-[var(--status-ok)]">Safe: {cur.good}</div>
        </div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-27') {
    const res = triageDependency(dep);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant={dep.reachable ? 'danger' : 'secondary'} onClick={() => setDep((d) => ({ ...d, reachable: !d.reachable }))}>Reachable: {String(dep.reachable)}</Button>
          <Button size="sm" variant={dep.internetExposed ? 'danger' : 'secondary'} onClick={() => setDep((d) => ({ ...d, internetExposed: !d.internetExposed }))}>Exposed: {String(dep.internetExposed)}</Button>
          <Button size="sm" variant="secondary" onClick={() => setDep((d) => ({ ...d, cvss: d.cvss === 8.6 ? 3.5 : 8.6 }))}>CVSS: {dep.cvss}</Button>
        </div>
        <div role="status" aria-live="polite"><Badge tone={res.priority.startsWith('P1') ? 'danger' : res.priority.startsWith('P2') ? 'warn' : 'ok'}>{res.priority}</Badge></div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-28') {
    const check = checkIrPhaseOrder([...IR_PHASES]);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {IR_PHASES.map((p, i) => <Button key={p} size="sm" variant={i === irIdx ? 'primary' : 'secondary'} onClick={() => setIrIdx(i)}>{i + 1}. {p}</Button>)}
        </div>
        <div role="status" aria-live="polite">Active phase: <strong>{IR_PHASES[irIdx]}</strong> | Lifecycle check: {check.correct ? 'Valid NIST sequence' : 'Invalid'}</div>
      </div>
    );
  }

  if (spec.id === 'cyb-lab-29') {
    const orig = toyDigestHex('disk-image-header-v1');
    const res = verifyEvidenceIntegrity(orig, evidenceText, custodyOk);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input aria-label="Evidence content" value={evidenceText} onChange={(e) => setEvidenceText(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1" />
          <Button size="sm" variant={custodyOk ? 'primary' : 'danger'} onClick={() => setCustodyOk((v) => !v)}>Custody log intact: {String(custodyOk)}</Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular">
          Expected: {orig} | Computed: {res.computedHash} | Valid: {String(res.admissibleModel)}
        </div>
      </div>
    );
  }

  // cyb-lab-30: AI Application Threat Modelling Lab
  const ai = evaluateAiAppControls(aiCfg);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {([
          ['separatesUntrustedData', 'Separate Data/Prompt'],
          ['validatesOutputs', 'Validate Output'],
          ['toolAllowlistEnforced', 'Tool Allowlist'],
          ['ragTenantAclFiltered', 'RAG Tenant ACL'],
          ['tokenBudgetCapped', 'Token Budget Cap'],
        ] as const).map(([key, label]) => (
          <Button key={key} size="sm" variant={aiCfg[key] ? 'primary' : 'secondary'} onClick={() => setAiCfg((c) => ({ ...c, [key]: !c[key] }))}>
            {label}: {aiCfg[key] ? 'ON' : 'OFF'}
          </Button>
        ))}
      </div>
      <div role="status" aria-live="polite">
        <Badge tone={ai.riskCount === 0 ? 'ok' : ai.riskCount <= 2 ? 'warn' : 'danger'}>Open LLM:2025 Risks: {ai.riskCount}</Badge>
        {ai.risks.map((r) => <p key={r} className="mt-1 text-[var(--text-secondary)]">{r}</p>)}
      </div>
    </div>
  );
}

export function CyberLabsSuite({ onOpenLesson }: { onOpenLesson?: (lessonId: string) => void }) {
  const [selectedId, setSelectedId] = useState<string>(CYBER_LAB_SPECS[0].id);
  const spec = CYBER_LAB_SPECS.find((l) => l.id === selectedId) ?? CYBER_LAB_SPECS[0];

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Cybersecurity interactive labs">
        {CYBER_LAB_SPECS.map((lab) => (
          <button
            key={lab.id}
            type="button"
            role="tab"
            aria-selected={lab.id === spec.id}
            onClick={() => setSelectedId(lab.id)}
            className={`rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
              lab.id === spec.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {lab.number}. {lab.title.replace(' Laboratory', '').replace(' Simulator', '')}
          </button>
        ))}
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{spec.number}. {spec.title}</h3>
            <p className="mt-0.5 text-[var(--text-secondary)]">{spec.scenario}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Badge tone="neutral">{spec.courseId}</Badge>
            <Badge tone="accent" className="capitalize">{spec.difficulty}</Badge>
          </div>
        </div>
        <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <InteractiveBody spec={spec} />
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          <strong>Expected outcome:</strong> {spec.expectedOutcome} | <strong>Independent challenge:</strong> {spec.independentChallenge}
        </p>
        {onOpenLesson ? (
          <div className="pt-1">
            <Button size="sm" variant="secondary" onClick={() => onOpenLesson('LES-114')}>Open paired core lesson</Button>
          </div>
        ) : null}
      </div>

      <DsLabGuide
        objective={spec.objective}
        caveat={`${spec.safeNote} Technical note: ${spec.technicalExplanation}`}
        experiments={spec.instructions}
        exercises={[
          ...spec.guidedExercises,
          { q: 'Assessment criteria & common mistakes', solution: `Criteria: ${spec.assessmentCriteria.join('; ')}. Mistakes to avoid: ${spec.commonMistakes.join('; ')}` },
        ]}
      />
    </div>
  );
}
