import type { Blueprint } from '@/domain/schema';
import {
  analyzeThreatFlow,
  auditSessionCookie,
  compareSqlBinding,
  escapeHtmlText,
  evaluateAiAppControls,
  evaluateApiAuthz,
  evaluateAuthHardening,
  evaluateFirewallRules,
  evaluateRisk,
  filterRowsWithRls,
  inspectCertificateChain,
  triageDependency,
  validateFileUpload,
  type ThreatFlow,
} from '@/domain/security-sim-engines';
import { inspectSecurity } from '@/domain/workbench/security';
import { SIMULATION_LABEL, SYNTHETIC_EVENTS } from './learning';

const SECRET_PATTERN = /(api[_-]?key|password|secret|token)\s*[:=]\s*\S+/i;

export function reviewInputValidation(input: { value: string; maxLength: number; allowPattern: string }) {
  const findings: string[] = [];
  if (input.value.length === 0) findings.push('Empty input should be rejected when a value is required.');
  if (input.value.length > input.maxLength) findings.push('Input exceeds the stated length limit.');
  try {
    const pattern = new RegExp(input.allowPattern);
    if (!pattern.test(input.value)) findings.push('Input failed the allowlist pattern.');
  } catch {
    findings.push('The allowlist pattern is invalid. Fail closed.');
  }
  return { label: SIMULATION_LABEL, accepted: findings.length === 0, findings };
}

export function reviewOutputEncoding(raw: string) {
  return {
    label: SIMULATION_LABEL,
    encoded: escapeHtmlText(raw),
    note: 'Encoding is context-specific. HTML text encoding is not a SQL or URL defense.',
  };
}

export function reviewSqlBinding(mode: 'concatenated' | 'parameterized', userValue: string) {
  const result = compareSqlBinding(mode, userValue);
  return { label: SIMULATION_LABEL, query: result.sqlTemplate, ...result };
}

export function reviewSession(flags: {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'Strict' | 'Lax' | 'None';
  rotateOnLogin: boolean;
  idleMinutes: number;
}) {
  const result = auditSessionCookie(flags);
  return { label: SIMULATION_LABEL, findings: result.issues, ...result };
}

export function reviewAuthFlow(input: {
  passwordHash: 'sha256' | 'argon2id';
  rateLimited: boolean;
  genericResetMessage: boolean;
  mfaEnabled: boolean;
  tokenSigned: boolean;
  tokenExpired: boolean;
  frontendOnlyAuthz: boolean;
}) {
  const hardening = evaluateAuthHardening(input);
  const findings = [...hardening.findings];
  if (!input.tokenSigned) findings.push('An unsigned or unverified token must be rejected.');
  if (input.tokenExpired) findings.push('An expired token must be rejected. Refresh needs rotation and revocation.');
  if (input.frontendOnlyAuthz) findings.push('Frontend checks are not authorization. The server must decide.');
  return {
    label: SIMULATION_LABEL,
    steps: [
      'Login request',
      'Credential verification',
      'Password hash check',
      'Session or token issuance',
      'Token validation',
      'Authorization decision',
      'Expiration',
      'Logout and revocation',
    ],
    findings,
    safe: findings.length === 0,
  };
}

export function reviewUpload(file: {
  extension: string;
  mimeType: string;
  magicMatches: boolean;
  sizeMb: number;
  maxMb: number;
  renamedToUuid: boolean;
}) {
  const result = validateFileUpload(file);
  return { label: SIMULATION_LABEL, findings: result.errors, ...result };
}

export function reviewHeaders(headers: Record<string, string>) {
  const findings: string[] = [];
  if (!headers['strict-transport-security']) findings.push('Missing HSTS.');
  if (!headers['content-security-policy']) findings.push('Missing Content-Security-Policy.');
  if (headers['x-content-type-options'] !== 'nosniff') findings.push('Missing nosniff.');
  if ((headers['access-control-allow-origin'] ?? '') === '*') findings.push('Wildcard CORS is too broad for credentialed APIs.');
  return { label: SIMULATION_LABEL, findings, hardened: findings.length === 0 };
}

export function reviewApiRequest(req: {
  callerUserId: string;
  resourceOwnerId: string;
  callerRole: 'user' | 'admin';
  adminEndpoint: boolean;
  bodyKeys: string[];
  allowedKeys: string[];
  authenticated: boolean;
  requestsInWindow: number;
  rateLimit: number;
  responseFields: string[];
  allowedResponseFields: string[];
}) {
  const authz = evaluateApiAuthz(req);
  const issues = [...authz.issues];
  if (!req.authenticated) issues.push('Unauthenticated callers cannot reach a protected object.');
  if (req.requestsInWindow > req.rateLimit) issues.push('Rate limit exceeded.');
  const leaked = req.responseFields.filter((field) => !req.allowedResponseFields.includes(field));
  if (leaked.length > 0) issues.push(`Response includes fields that should be filtered: ${leaked.join(', ')}.`);
  return { label: SIMULATION_LABEL, allowed: issues.length === 0, issues };
}

export function reviewWebhook(input: { signatureValid: boolean; timestampSkewSeconds: number; replayed: boolean }) {
  const issues: string[] = [];
  if (!input.signatureValid) issues.push('Reject a webhook with an invalid signature.');
  if (input.timestampSkewSeconds > 300) issues.push('Reject a stale webhook timestamp.');
  if (input.replayed) issues.push('Reject a replayed event id.');
  return { label: SIMULATION_LABEL, accepted: issues.length === 0, issues };
}

export function reviewThreatFlow(flow: ThreatFlow) {
  const analysis = analyzeThreatFlow(flow);
  const risk = evaluateRisk(analysis.findings.length >= 3 ? 4 : 3, analysis.findings.length >= 1 ? 4 : 2, analysis.findings.length === 0);
  return {
    label: SIMULATION_LABEL,
    ...analysis,
    risk,
    report: [
      `Assets: ${flow.source} to ${flow.target}`,
      `Trust boundary crossed: ${String(flow.crossesTrustBoundary)}`,
      `Risk: ${analysis.riskLevel}`,
      `Findings: ${analysis.findings.map((item) => item.category).join(', ') || 'none'}`,
    ],
  };
}

export function reviewCryptoChoice(choice: 'hash' | 'encrypt' | 'password-hash' | 'sign') {
  const notes = {
    hash: 'A hash checks integrity. It is not encryption and it is not a password store.',
    encrypt: 'Encryption protects confidentiality with a key. Use an established library. Do not invent an algorithm.',
    'password-hash': 'Password storage needs a slow salted password hash such as Argon2id, scrypt, or bcrypt.',
    sign: 'A signature proves origin and integrity. It does not hide the message.',
  };
  return { label: SIMULATION_LABEL, choice, note: notes[choice], productionCrypto: false };
}

export function reviewCertificate(cert: { hostnameMatches: boolean; expired: boolean; chainTrusted: boolean; revoked: boolean }) {
  return {
    label: SIMULATION_LABEL,
    ...inspectCertificateChain({
      hostname: 'app.example',
      sanList: cert.hostnameMatches ? ['app.example'] : ['other.example'],
      daysRemaining: cert.expired ? 0 : 30,
      chainTrusted: cert.chainTrusted,
      revoked: cert.revoked,
    }),
  };
}

export function reviewCloudConfig(input: {
  publicBucket: boolean;
  wildcardIam: boolean;
  secretInRepo: boolean;
  defaultNetworkOpen: boolean;
  rbacWildcard: boolean;
}) {
  const findings: string[] = [];
  if (input.publicBucket) findings.push('A public object store can expose data.');
  if (input.wildcardIam) findings.push('Wildcard IAM violates least privilege.');
  if (input.secretInRepo) findings.push('A secret in Git or an image is already leaked.');
  if (input.defaultNetworkOpen) findings.push('A flat network lets a compromised workload reach neighbors.');
  if (input.rbacWildcard) findings.push('Wildcard Kubernetes RBAC is broader than least privilege.');
  if (SECRET_PATTERN.test(JSON.stringify(input))) findings.push('A secret-like value is present in the teaching record.');
  return { label: SIMULATION_LABEL, findings, certified: false };
}

export function reviewNetworkPath(fromZone: string, toZone: string, port: number) {
  const rules = [
    { id: 'allow-edge-app', action: 'ALLOW' as const, fromZone: 'edge', toZone: 'app', port: 443 },
    { id: 'deny-edge-db', action: 'DENY' as const, fromZone: 'edge', toZone: 'data', port: '*' as const },
  ];
  const result = evaluateFirewallRules(rules, fromZone, toZone, port);
  return { label: SIMULATION_LABEL, allowed: result.action === 'ALLOW', ...result };
}

export function reviewTenantRows(sessionTenantId: string, hasDbReadPerm: boolean) {
  const rows = [
    { id: 'ord-1', tenantId: 't1', owner: 'a' },
    { id: 'ord-2', tenantId: 't2', owner: 'b' },
  ];
  return { label: SIMULATION_LABEL, ...filterRowsWithRls(rows, sessionTenantId, hasDbReadPerm) };
}

export function reviewDependency(dep: { cvss: number; reachable: boolean; internetExposed: boolean; fixAvailable: boolean }) {
  return { label: SIMULATION_LABEL, ...triageDependency(dep), scannerRan: false };
}

export function reviewAiControls(cfg: {
  separatesUntrustedData: boolean;
  validatesOutputs: boolean;
  toolAllowlistEnforced: boolean;
  ragTenantAclFiltered: boolean;
  tokenBudgetCapped: boolean;
}) {
  const legacy = evaluateAiAppControls(cfg);
  const risks: string[] = [];
  if (!cfg.separatesUntrustedData) risks.push('LLM01:2026 Prompt Injection from untrusted content.');
  if (!cfg.ragTenantAclFiltered) {
    risks.push('LLM02:2026 Sensitive Information Disclosure and LLM09:2026 Vector and Embedding Weaknesses can leak retrieval context.');
  }
  if (!cfg.toolAllowlistEnforced) risks.push('LLM03:2026 Excessive Agency from unrestricted tools.');
  if (!cfg.validatesOutputs) risks.push('LLM10:2026 Improper Output Handling before render or tool use.');
  if (!cfg.tokenBudgetCapped) risks.push('LLM06:2026 Unbounded Consumption.');
  return {
    label: SIMULATION_LABEL,
    currentStandard: 'OWASP Top 10 for LLM Applications 2026',
    previousStandard: 'OWASP Top 10 for LLM Applications 2025',
    risks,
    riskCount: risks.length,
    legacyEngineRiskCount: legacy.riskCount,
  };
}

export function reviewSyntheticEvents(threshold: number) {
  const failed = SYNTHETIC_EVENTS.filter((event) => event.action === 'login_failed' && event.actor === 'user-17');
  const suspicious = failed.length >= threshold;
  return {
    label: 'Synthetic security events. These are not production logs.',
    events: SYNTHETIC_EVENTS,
    failedLogins: failed.length,
    alert: suspicious,
    rule: `Alert when one actor has at least ${threshold} failed logins in this sample window.`,
    correlation: suspicious
      ? 'The same synthetic actor later succeeded and exported records. Investigate the sequence. Do not treat one event as proof.'
      : 'The sample does not meet the threshold.',
  };
}

export function prioritizeAlert(input: { failedLogins: number; exported: boolean; privileged: boolean }) {
  if (input.privileged && input.exported) return { label: SIMULATION_LABEL, priority: 'high', reason: 'Privileged export after suspicious login needs immediate triage.' };
  if (input.failedLogins >= 4) return { label: SIMULATION_LABEL, priority: 'medium', reason: 'Repeated failures can be stuffing or a forgotten password. Correlate before escalating.' };
  return { label: SIMULATION_LABEL, priority: 'low', reason: 'No strong synthetic signal yet.' };
}

export function reviewSecurityArchitecture(blueprint: Blueprint) {
  const findings = inspectSecurity(blueprint);
  const assets = blueprint.nodes
    .filter((node) => node.kind === 'database' || node.kind === 'object_store' || node.kind === 'service')
    .map((node) => node.label);
  const trustBoundaries = blueprint.nodes
    .filter((node) => node.kind === 'client' || node.kind === 'api_gateway' || node.kind === 'cdn')
    .map((node) => `${node.label} (${node.kind})`);
  return {
    label: 'Educational security review. This is not a professional security audit.',
    assets,
    trustBoundaries,
    weaknesses: findings.map((item) => item.title),
    missingControls: findings.map((item) => item.suggestion),
    riskReasoning: findings.map((item) => item.explanation),
    mitigations: findings.map((item) => item.suggestion),
    remainingRisks: [
      'A simplified diagram cannot prove runtime configuration, patch level, or operator practice.',
      findings.length === 0
        ? 'No diagram-level finding was raised. Runtime review, tests, and monitoring are still required.'
        : 'Fixing the listed findings reduces diagram-level risk. Residual operational risk remains.',
    ],
    findingCount: findings.length,
  };
}
