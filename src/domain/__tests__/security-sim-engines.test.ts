import { describe, expect, it } from 'vitest';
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
} from '../security-sim-engines';

describe('Step 14 Cybersecurity Engineering simulation engines', () => {
  it('evaluates CIA coverage, threat flows, STRIDE, attack trees, and risk bands', () => {
    const cia = evaluateCiaCoverage(['c1'], [
      { id: 'c1', label: 'TLS', pillar: 'Confidentiality', functionType: 'Preventive', layer: 'Technical' },
      { id: 'c2', label: 'HMAC', pillar: 'Integrity', functionType: 'Detective', layer: 'Technical' },
    ]);
    expect(cia.gaps).toContain('Missing Integrity controls');
    expect(cia.gaps).toContain('Missing Availability controls');

    const flow = analyzeThreatFlow({
      id: 'f1', source: 'Browser', target: 'API', crossesTrustBoundary: true,
      dataClass: 'pii', hasAuth: false, hasTls: false, hasValidation: false, hasAuditLog: false, hasRateLimit: false,
    });
    expect(flow.riskLevel).toBe('High');
    expect(flow.findings.length).toBeGreaterThanOrEqual(5);

    expect(scoreStrideMatch({ a: 'Spoofing' }, { a: 'Spoofing' }).passed).toBe(true);
    expect(computeAttackTreeMinCost({
      id: 'root', label: 'Access', gate: 'OR',
      children: [
        { id: 'c1', label: 'A', gate: 'AND', children: [{ id: 'a1', label: '1', cost: 2 }, { id: 'a2', label: '2', cost: 3 }] },
        { id: 'c2', label: 'B', cost: 4 },
      ],
    })).toBe(4);
    expect(evaluateRisk(5, 4, false).band).toBe('Critical');
    expect(evaluateRisk(5, 4, true).score).toBeLessThan(20);
  });

  it('models crypto primitives, nonce reuse, toy DH, passwords, signatures, TLS, and certs', () => {
    expect(toyXorHex('AB', 0x20)).toBe('6162');
    expect(checkNonceReuseRisk('n1', 'n1').safe).toBe(false);
    expect(checkNonceReuseRisk('n1', 'n2').safe).toBe(true);

    const dh = simulateToyDiffieHellman(23, 5, 6, 15);
    expect(dh.matched).toBe(true);
    expect(comparePasswordHashCost('argon2id').memoryHard).toBe(true);
    expect(comparePasswordHashCost('sha256').recommended).toBe(false);

    const dig = toyDigestHex('contract-v1');
    expect(simulateSignatureVerification('contract-v1', dig, true).verified).toBe(true);
    expect(simulateSignatureVerification('contract-v2', dig, true).verified).toBe(false);

    expect(getTlsHandshakeSteps('1.3').rtt).toBe(1);
    expect(getTlsHandshakeSteps('1.2').rtt).toBe(2);
    expect(inspectCertificateChain({ hostname: 'api.example.com', sanList: ['*.example.com'], daysRemaining: 30, chainTrusted: true, revoked: false }).valid).toBe(true);
    expect(inspectCertificateChain({ hostname: 'evil.test', sanList: ['api.example.com'], daysRemaining: -1, chainTrusted: false, revoked: true }).issues.length).toBe(4);
  });

  it('evaluates auth, passkeys, RBAC, ABAC, cookies, SQLi, XSS, CSRF, SSRF, and API authz', () => {
    expect(evaluateAuthHardening({ passwordHash: 'argon2id', rateLimited: true, genericResetMessage: true, mfaEnabled: true }).score).toBe(100);
    expect(verifyPasskeyAssertion({ expectedOrigin: 'https://app.test', actualOrigin: 'https://phish.test', challengeMatches: true, signatureValid: true }).accepted).toBe(false);

    expect(evaluateRbac(['reader'], { reader: ['read'] }, 'write').allowed).toBe(false);
    expect(evaluateAbac({ subjectDept: 'fin', resourceDept: 'fin', clearance: 3, requiredClearance: 2, mfaVerified: false, isProductionWrite: true }).allowed).toBe(false);
    expect(auditSessionCookie({ httpOnly: true, secure: true, sameSite: 'Lax', rotateOnLogin: true, idleMinutes: 30 }).hardened).toBe(true);

    expect(compareSqlBinding('parameterized', "' OR '1'='1").safe).toBe(true);
    expect(compareSqlBinding('concatenated', "' OR '1'='1").safe).toBe(false);
    expect(escapeHtmlText('<script>')).toBe('&lt;script&gt;');
    expect(isSafeHrefUrl('javascript:alert(1)')).toBe(false);
    expect(evaluateCsrfRequest({ method: 'POST', sameSite: 'Lax', originTrusted: false, csrfTokenValid: false }).allowed).toBe(false);
    expect(checkSsrfUrlPolicy('http://169.254.169.254/latest/meta-data/').allowed).toBe(false);
    expect(checkSsrfUrlPolicy('https://api.example.org/data').allowed).toBe(true);
    expect(evaluateApiAuthz({ callerUserId: 'u1', resourceOwnerId: 'u2', callerRole: 'user', adminEndpoint: false, bodyKeys: ['role'], allowedKeys: ['bio'] }).issues.length).toBe(2);
  });

  it('evaluates uploads, firewalls, RLS, triage, IR order, forensics, and OWASP LLM Top 10:2025', () => {
    expect(validateFileUpload({ extension: '.png', mimeType: 'image/png', magicMatches: true, sizeMb: 2, maxMb: 5, renamedToUuid: true }).accepted).toBe(true);
    expect(validateFileUpload({ extension: '.exe', mimeType: 'application/octet-stream', magicMatches: false, sizeMb: 10, maxMb: 5, renamedToUuid: false }).errors.length).toBe(4);

    const fw = evaluateFirewallRules([{ id: 'r1', action: 'ALLOW', fromZone: 'dmz', toZone: 'app', port: 443 }], 'dmz', 'db', 5432);
    expect(fw.action).toBe('DENY');
    expect(filterRowsWithRls([{ id: '1', tenantId: 'a', owner: 'u1' }, { id: '2', tenantId: 'b', owner: 'u2' }], 'a', true).rows).toHaveLength(1);
    expect(triageDependency({ cvss: 9.1, reachable: true, internetExposed: true, fixAvailable: true }).priority).toContain('P1');
    expect(checkIrPhaseOrder([...IR_PHASES]).correct).toBe(true);

    const h = toyDigestHex('evidence-image-chunk');
    expect(verifyEvidenceIntegrity(h, 'evidence-image-chunk', true).admissibleModel).toBe(true);
    expect(verifyEvidenceIntegrity(h, 'modified-chunk', true).admissibleModel).toBe(false);

    expect(evaluateAiAppControls({
      separatesUntrustedData: false,
      validatesOutputs: false,
      toolAllowlistEnforced: false,
      ragTenantAclFiltered: false,
      tokenBudgetCapped: false,
    }).riskCount).toBe(5);
  });
});
