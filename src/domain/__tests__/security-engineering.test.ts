import { describe, expect, it } from 'vitest';
import { PRESET_BLUEPRINTS } from '../presets';
import {
  INTERVIEW_GUIDES,
  SECURITY_DOMAINS,
  SECURITY_PATHS,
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
  reviewInputValidation,
  reviewOutputEncoding,
  reviewSecurityArchitecture,
  reviewSession,
  reviewSqlBinding,
  reviewSyntheticEvents,
  reviewThreatFlow,
  reviewUpload,
  reviewWebhook,
  saveSecurityEngineeringProgress,
} from '../security-engineering';
import { inspectSecurity } from '../workbench/security';

describe('Step 43 security engineering engines', () => {
  it('reviews allowlists, encoding, SQL binding, sessions, uploads, and headers without attacking a host', () => {
    expect(reviewInputValidation({ value: 'user_17', maxLength: 12, allowPattern: '^[a-z0-9_]+$' }).accepted).toBe(true);
    expect(reviewInputValidation({ value: 'bad value', maxLength: 12, allowPattern: '^[a-z0-9_]+$' }).accepted).toBe(false);
    expect(reviewOutputEncoding('<script>').encoded).toBe('&lt;script&gt;');
    expect(reviewSqlBinding('parameterized', "' OR 1=1").safe).toBe(true);
    expect(reviewSqlBinding('concatenated', "' OR 1=1").safe).toBe(false);
    expect(reviewSession({ httpOnly: true, secure: true, sameSite: 'Lax', rotateOnLogin: true, idleMinutes: 30 }).hardened).toBe(true);
    expect(reviewSession({ httpOnly: false, secure: false, sameSite: 'None', rotateOnLogin: false, idleMinutes: 240 }).findings.length).toBeGreaterThan(0);
    expect(reviewUpload({ extension: '.png', mimeType: 'image/png', magicMatches: true, sizeMb: 1, maxMb: 2, renamedToUuid: true }).accepted).toBe(true);
    expect(reviewUpload({ extension: '.exe', mimeType: 'application/octet-stream', magicMatches: false, sizeMb: 9, maxMb: 2, renamedToUuid: false }).accepted).toBe(false);
  });

  it('rejects insecure authentication, API, webhook, and certificate configurations', () => {
    const unsafeAuth = reviewAuthFlow({
      passwordHash: 'sha256',
      rateLimited: false,
      genericResetMessage: true,
      mfaEnabled: false,
      tokenSigned: false,
      tokenExpired: true,
      frontendOnlyAuthz: true,
    });
    expect(unsafeAuth.safe).toBe(false);
    expect(unsafeAuth.findings.some((item) => /unsigned|unverified token/i.test(item))).toBe(true);
    expect(unsafeAuth.findings.some((item) => /Frontend checks/i.test(item))).toBe(true);
    expect(reviewAuthFlow({
      passwordHash: 'argon2id',
      rateLimited: true,
      genericResetMessage: true,
      mfaEnabled: true,
      tokenSigned: true,
      tokenExpired: false,
      frontendOnlyAuthz: false,
    }).safe).toBe(true);

    expect(reviewApiRequest({
      callerUserId: 'user-1',
      resourceOwnerId: 'user-2',
      callerRole: 'user',
      adminEndpoint: false,
      bodyKeys: ['title'],
      allowedKeys: ['title'],
      authenticated: true,
      requestsInWindow: 3,
      rateLimit: 10,
      responseFields: ['id', 'title'],
      allowedResponseFields: ['id', 'title'],
    }).allowed).toBe(false);
    expect(reviewWebhook({ signatureValid: false, timestampSkewSeconds: 20, replayed: false }).accepted).toBe(false);
    expect(reviewCertificate({ hostnameMatches: true, expired: false, chainTrusted: true, revoked: false }).valid).toBe(true);
    expect(reviewCertificate({ hostnameMatches: false, expired: true, chainTrusted: false, revoked: true }).valid).toBe(false);
  });

  it('builds a threat model report, crypto notes, cloud findings, and synthetic operations evidence', () => {
    const threat = reviewThreatFlow({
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
    expect(threat.riskLevel).toBe('High');
    expect(threat.report.some((line) => line.startsWith('Assets:'))).toBe(true);
    expect(reviewCryptoChoice('password-hash').productionCrypto).toBe(false);
    expect(reviewCryptoChoice('hash').note).toMatch(/not encryption/i);

    const cloud = reviewCloudConfig({
      publicBucket: true,
      wildcardIam: true,
      secretInRepo: true,
      defaultNetworkOpen: true,
      rbacWildcard: true,
    });
    expect(cloud.certified).toBe(false);
    expect(cloud.findings.length).toBeGreaterThanOrEqual(5);

    const events = reviewSyntheticEvents(4);
    expect(events.label).toMatch(/Synthetic security events/);
    expect(events.events.every((event) => event.note.startsWith('Synthetic'))).toBe(true);
    expect(SYNTHETIC_EVENTS).toHaveLength(7);
    expect(events.alert).toBe(true);
    expect(prioritizeAlert({ failedLogins: 4, exported: true, privileged: true }).priority).toBe('high');

    const ai = reviewAiControls({
      separatesUntrustedData: true,
      validatesOutputs: false,
      toolAllowlistEnforced: false,
      ragTenantAclFiltered: true,
      tokenBudgetCapped: true,
    });
    expect(ai.currentStandard).toBe('OWASP Top 10 for LLM Applications 2026');
    expect(ai.riskCount).toBe(2);
  });

  it('writes an explainable architecture review and persists local lab evidence', () => {
    const preset = PRESET_BLUEPRINTS.find((item) => item.id === 'url-shortener')!;
    const blueprint = {
      ...preset,
      nodes: [
        ...preset.nodes,
        {
          id: 'n-store',
          kind: 'object_store' as const,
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
          protocol: 'S3' as const,
          trafficShare: 0.1,
          sync: true,
        },
      ],
    };
    expect(inspectSecurity(blueprint).some((item) => item.id.startsWith('public-store'))).toBe(true);
    const review = reviewSecurityArchitecture(blueprint);
    expect(review.label).toMatch(/not a professional security audit/i);
    expect(review.findingCount).toBeGreaterThan(0);
    expect(review.remainingRisks.length).toBeGreaterThan(0);

    localStorage.clear();
    saveSecurityEngineeringProgress({
      completedLabIds: ['appsec', 'auth', 'threat', 'ops'],
      threatModelWritten: true,
      authReviewed: true,
      incidentSummarized: true,
      architectureReviewed: true,
    });
    const loaded = loadSecurityEngineeringProgress();
    expect(loaded.completedLabIds).toHaveLength(4);
    expect(masteryFromSecurityEngineering(loaded).score).toBe(4);
    expect(SECURITY_DOMAINS).toHaveLength(14);
    expect(SECURITY_PATHS).toHaveLength(11);
    expect(INTERVIEW_GUIDES).toHaveLength(8);
    expect(STANDARDS_VERIFIED_ON).toBe('2026-12-27');
    expect(STANDARDS_LIBRARY.some((item) => item.name.includes('LLM') && item.version === '2026')).toBe(true);
  });
});
