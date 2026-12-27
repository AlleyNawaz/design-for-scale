import type { CyberProject } from './types';

function makeProject(
  number: number,
  title: string,
  courseId: string,
  difficulty: CyberProject['difficulty'],
  problemStatement: string,
  architecture: string,
  codeExample: string,
  testedExampleFile: string,
): CyberProject {
  return {
    id: `cyb-proj-${String(number).padStart(2, '0')}`,
    number,
    title,
    courseId,
    difficulty,
    problemStatement,
    learningOutcomes: [
      'Translate threat-model findings into testable deterministic security controls.',
      'Write negative unit tests verifying denied, tampered, and malformed inputs fail closed.',
    ],
    prerequisites: [courseId, 'Node.js 26 basics'],
    architecture,
    threatModel: [
      'Boundary crossing: untrusted input enters validation/policy function.',
      'Fail-closed rule: unexpected types, missing scopes, or tampered tags always deny.',
    ],
    requirements: ['Zero external network calls', 'Deterministic output', 'Strict allowlisting', 'Fail-closed defaults'],
    stages: ['1. Define threat model & trust boundaries', '2. Implement minimal secure control core', '3. Write positive + negative unit tests', '4. Document residual risks'],
    directoryStructure: [`examples/security-projects/${testedExampleFile}`, 'examples/security-projects/security-projects.test.mjs'],
    implementationGuidance: 'Keep policy decisions pure and separate from I/O so every security invariant can be exhaustively unit tested.',
    codeExample,
    testingPlan: ['Run npm run test:examples covering allow, deny, edge-case, and tamper cases.'],
    securityValidation: ['Verify zero hardcoded secrets, zero shell strings, zero eval/Function calls.'],
    failureScenarios: ['Missing auth header', 'Tampered payload byte', 'Cross-tenant identifier'],
    troubleshooting: ['If legitimate requests deny, inspect allowlist normalization (case, trailing slash, port) instead of relaxing fail-closed checks.'],
    completionChecklist: ['Threat model written', 'Core module implemented', 'Negative tests green', 'Residual limits documented'],
    extensions: ['Add structured audit log events with sensitive fields redacted.'],
    testedExampleFile,
  };
}

export const CYBER_PROJECTS_15: CyberProject[] = [
  makeProject(1, 'Threat Model Engine for a Multi-Tenant SaaS Platform', 'CYB-02', 'Intermediate', 'Automate STRIDE completeness checks across multi-tenant SaaS data flows.', 'Pure flow analyzer requiring auth, TLS, validation, and audit logs across tenant boundaries.', 'export function checkSaasFlow(f) { return f.tenantScoped && f.hasAuth && f.hasTls && f.hasAudit; }', '01-saas-threat-model.mjs'),
  makeProject(2, 'Secure Authentication System with MFA Verification', 'CYB-05', 'Intermediate', 'Build password hashing (scrypt via node:crypto) + TOTP/MFA requirement gate + constant-time verify.', 'Salted scrypt storage + login rate-limit check + generic failure messaging.', 'import crypto from "node:crypto";\nexport function hashPw(pw, salt = crypto.randomBytes(16).toString("hex")) { ... }', '02-secure-auth-mfa.mjs'),
  makeProject(3, 'RBAC and ABAC Authorisation Engine', 'CYB-06', 'Intermediate', 'Combine role grants with tenant, department, and step-up MFA attribute predicates.', 'Default-deny PDP combining coarse RBAC with contextual ABAC rules.', 'export function authorize(ctx) { /* RBAC + ABAC default-deny */ }', '03-rbac-abac-engine.mjs'),
  makeProject(4, 'Secure REST API Object-Level Access Control Guard', 'CYB-08', 'Intermediate', 'Prevent BOLA/IDOR, BFLA, and BOPLA/mass assignment via explicit DTO projection.', 'Middleware checking resource ownership, role, input allowlist, and output projection.', 'export function guardObjectAccess(req, obj) { /* owner + allowlist */ }', '04-api-bola-guard.mjs'),
  makeProject(5, 'Web Security Defence Kit (XSS, CSRF, SQLi Guards)', 'CYB-07', 'Beginner', 'Implement safe HTML escaping, safe URL protocol checks, CSRF token timing-safe verify, and parameterized query builder.', 'Parser-boundary helper suite with zero raw HTML or string SQL interpolation.', 'export function escapeHtml(s) { /* context-aware entity encoding */ }', '05-web-defenses.mjs'),
  makeProject(6, 'Secure File Upload and Storage Validator', 'CYB-07', 'Intermediate', 'Validate extension allowlist, PNG/PDF magic bytes, size cap, and UUID rename.', 'Rejects mismatched headers and traversal filenames prior to persistence.', 'export function validateUpload(meta) { /* ext + magic bytes + size + UUID */ }', '06-secure-upload.mjs'),
  makeProject(7, 'Cryptographic File Integrity and Digital Signature Tool', 'CYB-04', 'Intermediate', 'Sign and verify payloads using Ed25519 keys from node:crypto and detect single-byte tampering.', 'Asymmetric Ed25519 sign/verify + SHA-256 digest generation.', 'import crypto from "node:crypto";\nexport function signAndVerifyEd25519(msg) { ... }', '07-crypto-signature-tool.mjs'),
  makeProject(8, 'TLS Certificate Expiry and SAN Validation Tool', 'CYB-04', 'Intermediate', 'Validate certificate expiry windows, hostname SAN matching, and chain trust status.', 'Offline X.509 policy checker flagging approaching expiry and mismatch.', 'export function validateCertMeta(cert) { /* SAN + expiry + chain */ }', '08-tls-cert-checker.mjs'),
  makeProject(9, 'Security Headers and Configuration Auditor', 'CYB-07', 'Beginner', 'Audit HTTP response headers for HSTS, CSP, nosniff, Referrer-Policy, and CORS safety.', 'Deterministic config linter emitting actionable missing-header findings.', 'export function auditHeaders(headers) { /* checks HSTS, CSP, nosniff */ }', '09-security-headers-audit.mjs'),
  makeProject(10, 'Database Security and RLS Policy Evaluator', 'CYB-11', 'Intermediate', 'Enforce least-privilege grant checks and simulated PostgreSQL tenant RLS filters.', 'Prevents superuser usage and cross-tenant row visibility.', 'export function runRlsQuery(role, tenant, rows) { /* least priv + tenant filter */ }', '10-db-rls-guard.mjs'),
  makeProject(11, 'Secure Microservices mTLS and Header Sanitizer', 'CYB-15', 'Advanced', 'Strip untrusted client identity headers at ingress and enforce allowlisted SPIFFE peer calls.', 'Ingress sanitizer + east-west mutual identity allowlist.', 'export function sanitizeGatewayCall(peer, headers) { /* strip spoofed headers */ }', '11-microservices-mtls.mjs'),
  makeProject(12, 'Defensive Vulnerability Triage Dashboard Core', 'CYB-14', 'Intermediate', 'Rank local SCA/SBOM findings by reachability, internet exposure, and CVSS severity.', 'Deterministic risk-adjusted backlog sorter avoiding raw-CVSS noise.', 'export function rankFindings(items) { /* reachable + exposed first */ }', '12-vuln-triage-engine.mjs'),
  makeProject(13, 'Security Incident Response and Log Analysis Toolkit', 'CYB-16', 'Intermediate', 'Correlate synthetic auth logs to detect brute-force bursts and trigger containment actions.', 'Time-window aggregator grouping failed login bursts safely without leaking secrets.', 'export function detectAuthBurst(events, threshold) { /* group by IP/account */ }', '13-ir-log-analyzer.mjs'),
  makeProject(14, 'Privacy-Aware Data Processing Pipeline', 'CYB-18', 'Intermediate', 'Redact PII fields before logging and enforce data-minimization allowlists + retention TTL pruning.', 'Field allowlist projector + TTL expiry filter.', 'export function minimizeRecord(raw, allow, ttlMs, now) { /* redact + expire */ }', '14-privacy-processor.mjs'),
  makeProject(15, 'Secure AI Application Guardrail Engine', 'CYB-19', 'Advanced', 'Enforce ACL-filtered RAG retrieval, typed tool allowlists, and token/cost budget caps.', 'Deterministic pre-RAG and pre-tool policy gate implementing OWASP LLM Top 10:2026 controls. The 2025 list is previous.', 'export function enforceAiGuards(req) { /* tenant RAG filter + tool allowlist + token cap */ }', '15-ai-guardrails.mjs'),
];
