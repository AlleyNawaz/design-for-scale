import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSaasFlow } from './01-saas-threat-model.mjs';
import { hashPasswordScrypt, verifyPasswordScrypt } from './02-secure-auth-mfa.mjs';
import { authorize } from './03-rbac-abac-engine.mjs';
import { guardObjectAccess } from './04-api-bola-guard.mjs';
import { buildParamQuery, escapeHtml, verifyCsrfToken } from './05-web-defenses.mjs';
import { validateUpload } from './06-secure-upload.mjs';
import { signAndVerifyEd25519 } from './07-crypto-signature-tool.mjs';
import { validateCertMeta } from './08-tls-cert-checker.mjs';
import { auditHeaders } from './09-security-headers-audit.mjs';
import { runRlsQuery } from './10-db-rls-guard.mjs';
import { sanitizeGatewayCall } from './11-microservices-mtls.mjs';
import { rankFindings } from './12-vuln-triage-engine.mjs';
import { detectAuthBurst } from './13-ir-log-analyzer.mjs';
import { minimizeRecord } from './14-privacy-processor.mjs';
import { enforceAiGuards } from './15-ai-guardrails.mjs';

test('Security 01 SaaS threat flow detects missing controls', () => {
  assert.equal(checkSaasFlow({ tenantScoped: true, hasAuth: true, hasTls: true, hasAudit: false }).gaps[0], 'missing_audit');
});

test('Security 02 scrypt password hashing + MFA gate', () => {
  const rec = hashPasswordScrypt('synthetic-test-phrase');
  assert.equal(verifyPasswordScrypt('synthetic-test-phrase', rec, false).reason, 'mfa_required');
  assert.equal(verifyPasswordScrypt('synthetic-test-phrase', rec, true).authenticated, true);
  assert.equal(verifyPasswordScrypt('wrong', rec, true).authenticated, false);
});

test('Security 03 RBAC+ABAC engine denies cross-tenant and missing step-up MFA', () => {
  const base = { rolePerms: { editor: ['write:inv'] }, role: 'editor', action: 'write:inv', tenantId: 'a', resourceTenantId: 'b', sensitiveWrite: true, mfaVerified: false };
  assert.equal(authorize(base).allow, false);
  assert.equal(authorize({ ...base, resourceTenantId: 'a', mfaVerified: true }).allow, true);
});

test('Security 04 API BOLA & mass-assignment guard', () => {
  assert.equal(guardObjectAccess({ callerId: 'u1', callerRole: 'user', ownerId: 'u2', body: { bio: 'hi' }, allowedKeys: ['bio'] }).status, 403);
  assert.deepEqual(guardObjectAccess({ callerId: 'u1', callerRole: 'user', ownerId: 'u1', body: { bio: 'hi', role: 'admin' }, allowedKeys: ['bio'] }).dto, { bio: 'hi' });
});

test('Security 05 Web defense helpers (HTML escape, CSRF timing-safe, param SQL)', () => {
  assert.equal(escapeHtml('<script>'), '&lt;script&gt;');
  assert.equal(verifyCsrfToken('abc123', 'abc123'), true);
  assert.equal(verifyCsrfToken('abc123', 'xyz123'), false);
  assert.deepEqual(buildParamQuery("a'b").params, ["a'b"]);
});

test('Security 06 Secure upload checks extension and magic bytes', () => {
  assert.equal(validateUpload({ originalExt: '.png', headerHex: '25504446', sizeBytes: 100, maxBytes: 500 }).ok, false);
  assert.equal(validateUpload({ originalExt: '.png', headerHex: '89504e470d0a', sizeBytes: 100, maxBytes: 500 }).ok, true);
});

test('Security 07 Ed25519 signature detects single-character tamper', () => {
  assert.equal(signAndVerifyEd25519('release-v1', 'release-v1').verified, true);
  assert.equal(signAndVerifyEd25519('release-v1', 'release-v2').verified, false);
});

test('Security 08 TLS certificate metadata check', () => {
  assert.equal(validateCertMeta({ host: 'api.example.com', sanList: ['*.example.com'], daysRemaining: 40, trustedChain: true }).ok, true);
  assert.equal(validateCertMeta({ host: 'bad.test', sanList: ['api.example.com'], daysRemaining: 0, trustedChain: false }).issues.length, 3);
});

test('Security 09 Security headers auditor flags missing CSP/HSTS', () => {
  assert.equal(auditHeaders({ 'x-content-type-options': 'nosniff' }).missing.length, 2);
});

test('Security 10 Database RLS denies superuser and isolates tenants', () => {
  assert.equal(runRlsQuery({ isSuperuser: true }, 'a', []).ok, false);
  assert.equal(runRlsQuery({ isSuperuser: false }, 'a', [{ tenantId: 'a' }, { tenantId: 'b' }]).rows.length, 1);
});

test('Security 11 Microservices mTLS strips spoofed identity headers', () => {
  const res = sanitizeGatewayCall('svc-orders', ['svc-orders'], { 'x-user-id': 'spoof' });
  assert.equal(res.allowed, true);
  assert.equal(res.headers['x-user-id'], undefined);
  assert.equal(res.headers['x-verified-peer'], 'svc-orders');
});

test('Security 12 Vulnerability triage ranks reachable exposed issues ahead of higher unreachable CVSS', () => {
  const sorted = rankFindings([
    { id: 'u', cvss: 9.8, reachable: false, exposed: false },
    { id: 'e', cvss: 7.5, reachable: true, exposed: true },
  ]);
  assert.equal(sorted[0].id, 'e');
});

test('Security 13 IR log analyzer flags brute-force bursts', () => {
  const events = Array.from({ length: 5 }, () => ({ account: 'alice', status: 'fail' }));
  assert.equal(detectAuthBurst(events, 5)[0].account, 'alice');
});

test('Security 14 Privacy processor drops expired records and minimizes fields', () => {
  assert.equal(minimizeRecord({ createdAtMs: 0, email: 'a@b', metric: 1 }, ['metric'], 100, 200), null);
  assert.deepEqual(minimizeRecord({ createdAtMs: 150, email: 'a@b', metric: 1 }, ['metric'], 100, 200), { metric: 1 });
});

test('Security 15 AI guardrail engine filters RAG by tenant and caps tokens', () => {
  const res = enforceAiGuards({
    tenantId: 't1',
    docs: [{ tenantId: 't1', text: 'ok' }, { tenantId: 't2', text: 'secret' }],
    toolName: 'search',
    allowedTools: ['search'],
    requestedTokens: 500,
    maxTokens: 1000,
  });
  assert.equal(res.ok, true);
  assert.equal(res.scopedDocs.length, 1);
  assert.equal(enforceAiGuards({ tenantId: 't1', docs: [], toolName: 'delete_all', allowedTools: ['search'], requestedTokens: 10, maxTokens: 100 }).reason, 'tool_denied');
});
