/**
 * Pure deterministic simulation engines for Step 14 Cybersecurity Engineering labs.
 * All 30 lab models operate strictly on synthetic educational data in memory.
 * Zero network calls, zero shell execution, zero real credentials, zero exploit payloads.
 * Cryptographic visualizers are explicitly educational models and must NEVER be used in production.
 */

/* -------------------------------------------------------------------------- */
/* 1. CIA Triad & Security Control Classifier                                 */
/* -------------------------------------------------------------------------- */

export interface SecurityControlItem {
  id: string;
  label: string;
  pillar: 'Confidentiality' | 'Integrity' | 'Availability';
  functionType: 'Preventive' | 'Detective' | 'Corrective' | 'Recovery';
  layer: 'Administrative' | 'Technical' | 'Physical';
}

export function evaluateCiaCoverage(enabledIds: string[], catalog: SecurityControlItem[]) {
  const active = catalog.filter((c) => enabledIds.includes(c.id));
  const counts = {
    Confidentiality: active.filter((c) => c.pillar === 'Confidentiality').length,
    Integrity: active.filter((c) => c.pillar === 'Integrity').length,
    Availability: active.filter((c) => c.pillar === 'Availability').length,
  };
  const gaps: string[] = [];
  if (counts.Confidentiality === 0) gaps.push('Missing Confidentiality controls');
  if (counts.Integrity === 0) gaps.push('Missing Integrity controls');
  if (counts.Availability === 0) gaps.push('Missing Availability controls');
  const pct = catalog.length ? Math.round((active.length / catalog.length) * 100) : 0;
  return { activeCount: active.length, totalCount: catalog.length, counts, gaps, coveragePct: pct };
}

/* -------------------------------------------------------------------------- */
/* 2. Threat Modelling Workspace & 3. STRIDE Mapper                           */
/* -------------------------------------------------------------------------- */

export type StrideCategory =
  | 'Spoofing'
  | 'Tampering'
  | 'Repudiation'
  | 'Information Disclosure'
  | 'Denial of Service'
  | 'Elevation of Privilege';

export interface ThreatFlow {
  id: string;
  source: string;
  target: string;
  crossesTrustBoundary: boolean;
  dataClass: 'public' | 'internal' | 'pii' | 'secret';
  hasAuth: boolean;
  hasTls: boolean;
  hasValidation: boolean;
  hasAuditLog: boolean;
  hasRateLimit: boolean;
}

export function analyzeThreatFlow(flow: ThreatFlow): { riskLevel: 'Low' | 'Medium' | 'High'; findings: Array<{ category: StrideCategory; note: string }> } {
  const findings: Array<{ category: StrideCategory; note: string }> = [];
  if (flow.crossesTrustBoundary && !flow.hasAuth) {
    findings.push({ category: 'Spoofing', note: 'Missing caller authentication across trust boundary.' });
    findings.push({ category: 'Elevation of Privilege', note: 'Unverified identity prevents scoped authorization.' });
  }
  if (flow.crossesTrustBoundary && !flow.hasValidation) {
    findings.push({ category: 'Tampering', note: 'Input lacks schema and integrity validation.' });
  }
  if (!flow.hasAuditLog && (flow.dataClass === 'pii' || flow.dataClass === 'secret')) {
    findings.push({ category: 'Repudiation', note: 'Sensitive access has no immutable audit trail.' });
  }
  if (!flow.hasTls && (flow.dataClass === 'pii' || flow.dataClass === 'secret')) {
    findings.push({ category: 'Information Disclosure', note: 'Sensitive data traverses channel without TLS encryption.' });
  }
  if (flow.crossesTrustBoundary && !flow.hasRateLimit) {
    findings.push({ category: 'Denial of Service', note: 'Boundary lacks request rate and payload limits.' });
  }
  const riskLevel = findings.length >= 3 ? 'High' : findings.length >= 1 ? 'Medium' : 'Low';
  return { riskLevel, findings };
}

export function scoreStrideMatch(selections: Record<string, StrideCategory>, answerKey: Record<string, StrideCategory>) {
  const keys = Object.keys(answerKey);
  let correct = 0;
  for (const k of keys) {
    if (selections[k] === answerKey[k]) correct += 1;
  }
  return { correct, total: keys.length, passed: correct === keys.length };
}

/* -------------------------------------------------------------------------- */
/* 4. Attack Tree Builder (AND / OR path cost evaluator)                      */
/* -------------------------------------------------------------------------- */

export interface AttackTreeNode {
  id: string;
  label: string;
  gate?: 'OR' | 'AND';
  cost?: number;
  children?: AttackTreeNode[];
}

export function computeAttackTreeMinCost(node: AttackTreeNode): number {
  if (!node.children || node.children.length === 0) {
    return node.cost ?? 1;
  }
  const childCosts = node.children.map(computeAttackTreeMinCost);
  if (node.gate === 'AND') {
    return childCosts.reduce((sum, c) => sum + c, 0);
  }
  return Math.min(...childCosts);
}

/* -------------------------------------------------------------------------- */
/* 5. Risk Assessment Matrix (Likelihood x Impact)                            */
/* -------------------------------------------------------------------------- */

export type RiskBand = 'Low' | 'Medium' | 'High' | 'Critical';

export function evaluateRisk(likelihood: number, impact: number, mitigated: boolean): { score: number; band: RiskBand; treatment: string } {
  const l = Math.max(1, Math.min(5, Math.round(likelihood)));
  const im = Math.max(1, Math.min(5, Math.round(impact)));
  const raw = l * im;
  const score = mitigated ? Math.max(1, Math.round(raw * 0.4)) : raw;
  const band: RiskBand = score >= 16 ? 'Critical' : score >= 10 ? 'High' : score >= 5 ? 'Medium' : 'Low';
  const treatment =
    band === 'Critical' ? 'Mitigate immediately or avoid feature' :
    band === 'High' ? 'Mitigate in current release cycle' :
    band === 'Medium' ? 'Plan remediation and monitor' :
    'Accept with periodic review or document residual risk';
  return { score, band, treatment };
}

/* -------------------------------------------------------------------------- */
/* 6. Symmetric Encryption Educational Simulator (XOR toy model, NOT crypto)  */
/* -------------------------------------------------------------------------- */

export function toyXorHex(text: string, keyByte: number): string {
  const k = keyByte & 0xff;
  return Array.from(text)
    .map((ch) => (ch.charCodeAt(0) ^ k).toString(16).padStart(2, '0'))
    .join('');
}

export function checkNonceReuseRisk(nonceA: string, nonceB: string): { safe: boolean; message: string } {
  if (!nonceA.trim() || !nonceB.trim()) {
    return { safe: false, message: 'Provide both nonces to verify uniqueness.' };
  }
  if (nonceA.trim() === nonceB.trim()) {
    return {
      safe: false,
      message: 'CRITICAL MODEL WARNING: Nonce reuse with the same key breaks AEAD confidentiality and authenticity.',
    };
  }
  return { safe: true, message: 'Unique nonces preserve per-message stream independence.' };
}

/* -------------------------------------------------------------------------- */
/* 7. Public-Key Cryptography Visualizer (Toy Diffie-Hellman small primes)    */
/* -------------------------------------------------------------------------- */

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = base % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
}

export function simulateToyDiffieHellman(p: number, g: number, alicePriv: number, bobPriv: number) {
  const alicePub = modPow(g, alicePriv, p);
  const bobPub = modPow(g, bobPriv, p);
  const aliceShared = modPow(bobPub, alicePriv, p);
  const bobShared = modPow(alicePub, bobPriv, p);
  return {
    alicePub,
    bobPub,
    aliceShared,
    bobShared,
    matched: aliceShared === bobShared,
    note: 'Educational toy primes only. Production uses ECDHE (X25519 / P-256) via standard TLS libraries.',
  };
}

/* -------------------------------------------------------------------------- */
/* 8. Hashing & Password Storage Comparison                                   */
/* -------------------------------------------------------------------------- */

export function toyDigestHex(input: string): string {
  // Deterministic 32-bit FNV-1a avalanche visualizer (NOT cryptographic SHA-256!)
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function comparePasswordHashCost(algorithm: 'sha256' | 'pbkdf2' | 'bcrypt' | 'argon2id', guessesPerSecScale = 1) {
  const baseHashesPerSecGpu: Record<typeof algorithm, number> = {
    sha256: 10_000_000_000,
    pbkdf2: 20_000_000,
    bcrypt: 100_000,
    argon2id: 500,
  };
  const rate = baseHashesPerSecGpu[algorithm] * Math.max(1, guessesPerSecScale);
  const space = 1_000_000_000; // 1B candidate weak passwords (illustrative)
  const seconds = space / rate;
  const recommended = algorithm === 'argon2id' || algorithm === 'bcrypt';
  return {
    algorithm,
    illustrativeRatePerSec: rate,
    secondsForBillionGuesses: Number(seconds.toFixed(4)),
    memoryHard: algorithm === 'argon2id',
    recommended,
  };
}

/* -------------------------------------------------------------------------- */
/* 9. Digital Signature Verification Lab                                      */
/* -------------------------------------------------------------------------- */

export function simulateSignatureVerification(message: string, expectedDigest: string, signatureValid: boolean) {
  const currentDigest = toyDigestHex(message);
  const integrityOk = currentDigest === expectedDigest;
  const verified = integrityOk && signatureValid;
  return {
    currentDigest,
    integrityOk,
    signatureValid,
    verified,
    verdict: verified
      ? 'Signature valid: message integrity and sender authenticity confirmed (simulated).'
      : !integrityOk
        ? 'Verification failed: message digest changed after signing.'
        : 'Verification failed: signature does not match trusted public key.',
  };
}

/* -------------------------------------------------------------------------- */
/* 10. TLS 1.2 vs TLS 1.3 Handshake Visualizer                                */
/* -------------------------------------------------------------------------- */

export function getTlsHandshakeSteps(version: '1.2' | '1.3') {
  if (version === '1.3') {
    return {
      rtt: 1,
      forwardSecrecyDefault: true,
      steps: [
        '1. ClientHello + key_share (ECDHE) + supported cipher suites',
        '2. ServerHello + key_share + EncryptedExtensions + Certificate + CertificateVerify + Finished',
        '3. Client Finished + encrypted HTTP application data begins (1-RTT)',
      ],
    };
  }
  return {
    rtt: 2,
    forwardSecrecyDefault: false,
    steps: [
      '1. ClientHello + cipher list',
      '2. ServerHello + Certificate + ServerHelloDone',
      '3. ClientKeyExchange + ChangeCipherSpec + Finished',
      '4. Server ChangeCipherSpec + Finished; application data begins (2-RTT)',
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* 11. Certificate Chain Inspection Lab                                       */
/* -------------------------------------------------------------------------- */

export interface CertInput {
  hostname: string;
  sanList: string[];
  daysRemaining: number;
  chainTrusted: boolean;
  revoked: boolean;
}

export function inspectCertificateChain(cert: CertInput): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!cert.sanList.includes(cert.hostname) && !cert.sanList.some((s) => s.startsWith('*.') && cert.hostname.endsWith(s.slice(1)))) {
    issues.push(`Hostname "${cert.hostname}" does not match certificate SAN entries.`);
  }
  if (cert.daysRemaining <= 0) issues.push('Certificate has expired.');
  if (!cert.chainTrusted) issues.push('Intermediate or root CA is not in the trust store.');
  if (cert.revoked) issues.push('Certificate status is revoked (CRL/OCSP check failed).');
  return { valid: issues.length === 0, issues };
}

/* -------------------------------------------------------------------------- */
/* 12. Authentication Flow & 13. MFA / Passkey Simulators                     */
/* -------------------------------------------------------------------------- */

export function evaluateAuthHardening(cfg: {
  passwordHash: 'sha256' | 'argon2id';
  rateLimited: boolean;
  genericResetMessage: boolean;
  mfaEnabled: boolean;
}) {
  const findings: string[] = [];
  if (cfg.passwordHash !== 'argon2id') findings.push('Upgrade fast hash to Argon2id/scrypt/bcrypt with unique per-user salt.');
  if (!cfg.rateLimited) findings.push('Enable login and password-reset rate limiting against brute-force and credential stuffing.');
  if (!cfg.genericResetMessage) findings.push('Use identical reset responses to prevent account enumeration.');
  if (!cfg.mfaEnabled) findings.push('Add MFA (preferring phishing-resistant WebAuthn/passkeys).');
  return { score: Math.max(0, 100 - findings.length * 25), findings };
}

export function verifyPasskeyAssertion(params: {
  expectedOrigin: string;
  actualOrigin: string;
  challengeMatches: boolean;
  signatureValid: boolean;
}) {
  const reasons: string[] = [];
  if (params.expectedOrigin !== params.actualOrigin) reasons.push('Origin mismatch blocked (phishing defense triggered).');
  if (!params.challengeMatches) reasons.push('Challenge mismatch blocked (replay defense triggered).');
  if (!params.signatureValid) reasons.push('Public-key assertion signature invalid.');
  return { accepted: reasons.length === 0, reasons };
}

/* -------------------------------------------------------------------------- */
/* 14. RBAC & 15. ABAC Policy Simulators                                      */
/* -------------------------------------------------------------------------- */

export function evaluateRbac(userRoles: string[], rolePermissions: Record<string, string[]>, requiredPerm: string) {
  const grantedBy = userRoles.filter((r) => (rolePermissions[r] ?? []).includes(requiredPerm));
  return { allowed: grantedBy.length > 0, grantedBy };
}

export function evaluateAbac(input: {
  subjectDept: string;
  resourceDept: string;
  clearance: number;
  requiredClearance: number;
  mfaVerified: boolean;
  isProductionWrite: boolean;
}) {
  const reasons: string[] = [];
  if (input.subjectDept !== input.resourceDept) reasons.push('Department attribute mismatch.');
  if (input.clearance < input.requiredClearance) reasons.push('Insufficient clearance level.');
  if (input.isProductionWrite && !input.mfaVerified) reasons.push('Production write requires step-up MFA.');
  return { allowed: reasons.length === 0, reasons };
}

/* -------------------------------------------------------------------------- */
/* 16. Session Security Cookie Auditor                                        */
/* -------------------------------------------------------------------------- */

export function auditSessionCookie(flags: {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'Strict' | 'Lax' | 'None';
  rotateOnLogin: boolean;
  idleMinutes: number;
}) {
  const issues: string[] = [];
  if (!flags.httpOnly) issues.push('Missing HttpOnly allows client-side scripts to read session cookies.');
  if (!flags.secure) issues.push('Missing Secure allows transmission over plaintext HTTP.');
  if (flags.sameSite === 'None' && !flags.secure) issues.push('SameSite=None requires Secure.');
  if (flags.sameSite === 'None') issues.push('SameSite=None weakens default CSRF defense; add CSRF tokens.');
  if (!flags.rotateOnLogin) issues.push('Rotate session ID on login to prevent session fixation.');
  if (flags.idleMinutes > 120) issues.push('Long idle TTL expands stale session exposure window.');
  return { hardened: issues.length === 0, issues };
}

/* -------------------------------------------------------------------------- */
/* 17. SQL Injection Prevention Lab (Safe structural comparison)              */
/* -------------------------------------------------------------------------- */

export function compareSqlBinding(mode: 'concatenated' | 'parameterized', userValue: string) {
  if (mode === 'parameterized') {
    return {
      safe: true,
      sqlTemplate: 'SELECT id, email FROM users WHERE email = $1',
      boundParams: [userValue],
      explanation: 'Input stays inside bound parameter slot $1; SQL AST cannot be altered by input text.',
    };
  }
  const hasSyntaxChars = /['";]|--/.test(userValue);
  return {
    safe: false,
    sqlTemplate: `SELECT id, email FROM users WHERE email = '${userValue}'`,
    boundParams: [],
    explanation: hasSyntaxChars
      ? 'UNSAFE: quote or comment characters cross from data into SQL syntax.'
      : 'UNSAFE PATTERN: even benign text mixes code and data in one string.',
  };
}

/* -------------------------------------------------------------------------- */
/* 18. XSS Prevention Lab (Safe context-aware encoding visualizer)            */
/* -------------------------------------------------------------------------- */

export function escapeHtmlText(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function isSafeHrefUrl(url: string): boolean {
  try {
    const parsed = new URL(url, 'https://example.invalid');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* 19. CSRF Protection Lab                                                    */
/* -------------------------------------------------------------------------- */

export function evaluateCsrfRequest(req: {
  method: 'GET' | 'POST' | 'DELETE';
  sameSite: 'Strict' | 'Lax' | 'None';
  originTrusted: boolean;
  csrfTokenValid: boolean;
}) {
  if (req.method === 'GET') {
    return { allowed: true, note: 'Safe read-only methods must never mutate server state.' };
  }
  const checksFailed: string[] = [];
  if (!req.originTrusted) checksFailed.push('Untrusted Origin header.');
  if (!req.csrfTokenValid) checksFailed.push('Missing or invalid anti-CSRF token.');
  if (req.sameSite === 'None' && !req.csrfTokenValid) checksFailed.push('Cross-site cookie lacks token guard.');
  return {
    allowed: checksFailed.length === 0,
    note: checksFailed.length === 0 ? 'State-changing request verified.' : checksFailed.join(' '),
  };
}

/* -------------------------------------------------------------------------- */
/* 20. SSRF Defensive Detection Simulator                                     */
/* -------------------------------------------------------------------------- */

export function checkSsrfUrlPolicy(rawUrl: string): { allowed: boolean; reason: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { allowed: false, reason: 'Invalid URL format.' };
  }
  if (parsed.protocol !== 'https:') {
    return { allowed: false, reason: `Blocked scheme "${parsed.protocol}"; require https:.` };
  }
  const host = parsed.hostname.toLowerCase();
  const blockedPatterns = [
    /^localhost$/,
    /^127\./,
    /^10\./,
    /^192\.168\./,
    /^172\.(1[6-9]|2\d|3[0-1])\./,
    /^169\.254\./,
    /^\[::1\]$/,
    /^0\.0\.0\.0$/,
  ];
  if (blockedPatterns.some((re) => re.test(host))) {
    return { allowed: false, reason: `Blocked internal/metadata host "${host}". Resolve and pin IP before connecting.` };
  }
  return { allowed: true, reason: 'External HTTPS host passed static URL check (still verify DNS-resolved IP at connect time).' };
}

/* -------------------------------------------------------------------------- */
/* 21. API Authorisation Lab (BOLA/IDOR, BFLA, Mass Assignment)               */
/* -------------------------------------------------------------------------- */

export function evaluateApiAuthz(req: {
  callerUserId: string;
  resourceOwnerId: string;
  callerRole: 'user' | 'admin';
  adminEndpoint: boolean;
  bodyKeys: string[];
  allowedKeys: string[];
}) {
  const issues: string[] = [];
  if (!req.adminEndpoint && req.callerUserId !== req.resourceOwnerId && req.callerRole !== 'admin') {
    issues.push('BOLA/IDOR: caller does not own requested resource.');
  }
  if (req.adminEndpoint && req.callerRole !== 'admin') {
    issues.push('BFLA: non-admin caller attempted privileged function.');
  }
  const blockedKeys = req.bodyKeys.filter((k) => !req.allowedKeys.includes(k));
  if (blockedKeys.length > 0) {
    issues.push(`Mass assignment / BOPLA: rejected disallowed fields [${blockedKeys.join(', ')}].`);
  }
  return { allowed: issues.length === 0, issues };
}

/* -------------------------------------------------------------------------- */
/* 22. Secure File Upload Validator                                           */
/* -------------------------------------------------------------------------- */

export function validateFileUpload(file: {
  extension: string;
  mimeType: string;
  magicMatches: boolean;
  sizeMb: number;
  maxMb: number;
  renamedToUuid: boolean;
}) {
  const allowedExt = new Set(['.pdf', '.png', '.jpg', '.jpeg']);
  const errors: string[] = [];
  if (!allowedExt.has(file.extension.toLowerCase())) errors.push(`Disallowed extension: ${file.extension}`);
  if (!file.magicMatches) errors.push('File header bytes do not match declared content type.');
  if (file.sizeMb > file.maxMb) errors.push(`File exceeds ${file.maxMb} MB limit.`);
  if (!file.renamedToUuid) errors.push('Store uploads under generated UUIDs outside web root.');
  return { accepted: errors.length === 0, errors };
}

/* -------------------------------------------------------------------------- */
/* 23. Network Segmentation & 24. Firewall Rule Evaluator                     */
/* -------------------------------------------------------------------------- */

export interface FirewallRule {
  id: string;
  action: 'ALLOW' | 'DENY';
  fromZone: string;
  toZone: string;
  port: number | '*';
}

export function evaluateFirewallRules(rules: FirewallRule[], fromZone: string, toZone: string, port: number) {
  for (const r of rules) {
    const zoneMatch = (r.fromZone === '*' || r.fromZone === fromZone) && (r.toZone === '*' || r.toZone === toZone);
    const portMatch = r.port === '*' || r.port === port;
    if (zoneMatch && portMatch) {
      return { action: r.action, matchedRule: r.id };
    }
  }
  return { action: 'DENY' as const, matchedRule: 'implicit-default-deny' };
}

/* -------------------------------------------------------------------------- */
/* 25. Database Access Control & RLS Evaluator                                */
/* -------------------------------------------------------------------------- */

export function filterRowsWithRls(
  rows: Array<{ id: string; tenantId: string; owner: string }>,
  sessionTenantId: string,
  hasDbReadPerm: boolean,
) {
  if (!hasDbReadPerm) return { allowed: false, rows: [] };
  return { allowed: true, rows: rows.filter((r) => r.tenantId === sessionTenantId) };
}

/* -------------------------------------------------------------------------- */
/* 26. Secure Coding Review & 27. Dependency Triage                           */
/* -------------------------------------------------------------------------- */

export function triageDependency(dep: { cvss: number; reachable: boolean; internetExposed: boolean; fixAvailable: boolean }) {
  if (dep.reachable && dep.internetExposed && dep.cvss >= 7.0) {
    return { priority: 'P1 - Urgent patch', fixAvailable: dep.fixAvailable };
  }
  if (dep.reachable && dep.cvss >= 4.0) {
    return { priority: 'P2 - Planned sprint fix', fixAvailable: dep.fixAvailable };
  }
  return { priority: 'P3 - Track / verify not bundled', fixAvailable: dep.fixAvailable };
}

/* -------------------------------------------------------------------------- */
/* 28. Incident Response Phase Ordering                                       */
/* -------------------------------------------------------------------------- */

export const IR_PHASES = [
  'Preparation',
  'Detection and Analysis',
  'Containment',
  'Eradication',
  'Recovery',
  'Post-Incident Review',
] as const;

export function checkIrPhaseOrder(order: string[]) {
  const correct = IR_PHASES.every((phase, idx) => order[idx] === phase);
  return { correct, expected: [...IR_PHASES] };
}

/* -------------------------------------------------------------------------- */
/* 29. Digital Forensic Evidence Integrity                                    */
/* -------------------------------------------------------------------------- */

export function verifyEvidenceIntegrity(originalHash: string, currentContent: string, custodyLogComplete: boolean) {
  const computedHash = toyDigestHex(currentContent);
  const hashMatches = computedHash === originalHash;
  return {
    computedHash,
    hashMatches,
    custodyLogComplete,
    admissibleModel: hashMatches && custodyLogComplete,
    note: 'Educational 32-bit digest model. Real forensics requires SHA-256 or SHA-512 with write blockers.',
  };
}

/* -------------------------------------------------------------------------- */
/* 30. AI Application Threat Modelling Lab (OWASP LLM Top 10:2026)            */
/* -------------------------------------------------------------------------- */

export function evaluateAiAppControls(cfg: {
  separatesUntrustedData: boolean;
  validatesOutputs: boolean;
  toolAllowlistEnforced: boolean;
  ragTenantAclFiltered: boolean;
  tokenBudgetCapped: boolean;
}) {
  const risks: string[] = [];
  if (!cfg.separatesUntrustedData) risks.push('LLM01:2026 Prompt Injection exposure from unseparated external content.');
  if (!cfg.validatesOutputs) risks.push('LLM10:2026 Improper Output Handling risk before rendering or executing tool output.');
  if (!cfg.toolAllowlistEnforced) risks.push('LLM03:2026 Excessive Agency risk from unrestricted tool permissions.');
  if (!cfg.ragTenantAclFiltered) risks.push('LLM02:2026 and LLM09:2026 sensitive data leakage across RAG vector retrieval.');
  if (!cfg.tokenBudgetCapped) risks.push('LLM06:2026 Unbounded Consumption cost and availability risk.');
  return { riskCount: risks.length, risks };
}
