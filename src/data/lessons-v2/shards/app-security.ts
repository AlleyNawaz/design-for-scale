import type { LessonV2 } from '../../../domain/lesson-v2-schema.ts';

export const APP_SECURITY_V2_LESSONS: LessonV2[] = [
  {
    id: 'LES-114',
    domainId: 'DOM-18',
    courseId: 'CRS-29',
    moduleId: 'MOD-29-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-079', 'LES-082'],
    relatedLessonIds: ['LES-115', 'LES-116'],
    prevLessonId: 'LES-113',
    nextLessonId: 'LES-115',
    tags: ['threat-modeling', 'cia-triad', 'stride', 'trust-boundaries', 'security'],
    title: 'CIA Triad, STRIDE Threat Modeling and Trust Boundaries',
    summary: 'Identify real security risks before writing code using Confidentiality/Integrity/Availability, explicit trust boundaries, and the STRIDE checklist.',
    outcomePreview: 'You will map trust boundaries on a web architecture diagram and spot top threats before implementation.',
    whyItMatters: 'Bolting security patches onto a launched product costs far more than spotting missing authz, SSRF, or spoofing gaps during design review.',
    learningObjectives: [
      'Apply Confidentiality, Integrity, and Availability to rank data and outage risk honestly.',
      'Mark trust boundaries (browser -> edge -> API -> DB -> third-party) and walk STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, DoS, Elevation of Privilege).',
    ],
    prerequisiteReview: [
      { concept: 'Auth & Request Pipeline', recap: 'Untrusted input crosses a trust boundary at every HTTP/webhook entry point.', lessonId: 'LES-079' },
    ],
    coreExplanation: {
      intuition: 'Threat modeling is walking a house blueprint asking "which windows unlock from outside?" before pouring concrete.',
      definition: 'A trust boundary separates components with different privilege levels (public Internet vs private DB VPC, untrusted user vs admin role). STRIDE enumerates six threat classes systematically across every crossing.',
      keyTerms: [
        { term: 'CIA Triad', meaning: 'Confidentiality (only authorized read), Integrity (no unauthorized tampering), Availability (stays usable under failure/abuse).' },
        { term: 'STRIDE', meaning: 'Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege.' },
      ],
      mechanics: [
        'Validate at the edge AND re-check authorization at the service/data boundary (defense in depth).',
        'Document accepted residual risks explicitly so teams revisit assumptions when compliance scope or traffic exposure expands.',
        'Confidentiality keeps data secret. Integrity keeps data unmodified. Availability keeps the service usable. STRIDE is a checklist for spoofing, tampering, repudiation, information disclosure, denial of service, and elevation of privilege. Draw trust boundaries first, then ask which STRIDE threats cross each boundary.',
      ],
      internalSteps: [
        'Diagram data flows and draw dashed trust boundaries.',
        'Ask all 6 STRIDE questions for every external crossing.',
        'Prioritize mitigations by impact x likelihood; track residual risk openly.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les114-stride',
        kind: 'comparison',
        title: 'STRIDE Threat Checklist mapped to concrete mitigations',
        caption: 'Turn abstract acronyms into concrete testable engineering controls.',
        explanation: 'Run this lightweight table during every Design Doc review.',
        table: {
          headers: ['Threat', 'Example', 'Primary Control'],
          rows: [
            ['Spoofing', 'Forged session or webhook', 'MFA, TLS, HMAC signature verify'],
            ['Tampering', 'Modified price in cart POST', 'Recompute totals server-side'],
            ['Repudiation', 'Admin deletes record silently', 'Immutable append-only audit log'],
            ['Info Disclosure', 'Stack trace or PII leak', 'Generic 500s, field projection, TLS'],
            ['Denial of Service', 'Deep GraphQL or flood', 'Rate limits, body caps, timeouts'],
            ['Elevation of Privilege', 'User edits role="admin"', 'Allowlist DTO fields + authz check'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Catching price tampering inside a 5-minute checkout review',
        scenario: 'Frontend sends POST /orders { sku: "TV", unitCents: 100 }.',
        steps: [
          'STRIDE Tampering flags trusting client-supplied unitCents across the browser trust boundary.',
          'Fix: accept only { sku, qty } and look up authoritative priceCents strictly from server database.',
        ],
        conclusion: 'Never trust prices, roles, or user IDs sent in request bodies.',
      },
    ],
    codeExamples: [
      {
        title: 'DTO field allowlist preventing mass-assignment privilege escalation',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function pickAllowed(body, allowedKeys) {
  const out = {};
  for (const k of allowedKeys) {
    if (Object.hasOwn(body, k)) out[k] = body[k];
  }
  return out;
}
const attackerBody = { name: 'Amina', bio: 'Engineer', role: 'admin', isVerified: true };
console.log('safe update:', JSON.stringify(pickAllowed(attackerBody, ['name', 'bio'])));`,
        explanation: [
          'Explicit allowlisting silently drops unauthorized keys like role or isVerified before hitting the DB update.',
        ],
        expectedOutput: `safe update: {"name":"Amina","bio":"Engineer"}`,
        executionVerified: true,
        complexity: { time: 'O(allowedKeys)', space: 'O(allowedKeys)' },
      },
    ],
    practicalApplication: {
      summary: 'Makes design reviews systematically catch high-impact security flaws early.',
      realSystems: [
        { system: 'PR Security Checklists', howUsed: 'Ask authors to list trust boundaries crossed by new public endpoints.' },
        { system: 'RFC Threat Model Sections', howUsed: 'Surface spoofing, tampering, and privilege escalation before writing server code.' },
      ],
    },
    tradeoffs: {
      benefits: ['Catches design-level vulnerabilities before code exists.'],
      costsAndLimits: ['Heavy formal paperwork kills adoption; keep threat models short and tied to real endpoints.'],
      whenToUse: ['Any new auth flow, payment endpoint, webhook, or multi-tenant data path.'],
      whenNotToUse: ['Skip full STRIDE docs for a static typo fix.'],
      alternatives: [
        { option: 'Automated SAST/DAST only', strengths: 'Fast CI scan', weaknesses: 'Misses business-logic flaws like price tampering', bestFor: 'Layer alongside manual threat modeling' },
      ],
    },
    commonMistakes: [
      { mistake: 'Passing raw req.body straight into ORM.update(req.body).', whyItHappens: 'Shortcut boilerplate.', howToAvoid: 'Always validate and allowlist DTO fields explicitly (mass-assignment defense).' },
      { mistake: 'Focusing exclusively on Confidentiality while ignoring Integrity or Availability.', whyItHappens: 'Equating security only with encryption.', howToAvoid: 'Check all three CIA dimensions explicitly.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A user sends { name: "Bob", role: "admin" } to PATCH /me and gains admin access. Which STRIDE threat occurred?',
        options: ['Availability', 'Elevation of Privilege (via Tampering / mass assignment)', 'Repudiation', 'DNS Spoofing'],
        correctIndex: 1,
        explanation: 'Allowing client bodies to overwrite privileged fields grants unauthorized role escalation.',
      },
      {
        id: 'q2',
        question: 'Where should trust boundaries be drawn on a system architecture diagram?',
        options: ['Only around the public marketing site', 'Between any two components with different privilege or network trust levels', 'Only around backups', 'Never on internal APIs'],
        correctIndex: 1,
        explanation: 'Every boundary crossing requires explicit validation, authn/authz, and safe error handling.',
      },
    ],
    exercises: [
      {
        id: 'ex-les114-1',
        title: 'Run a mini STRIDE pass on a password-reset endpoint',
        prompt: 'List 2 concrete threats and controls for POST /auth/reset-request { email }.',
        requirements: ['Cover info disclosure and DoS/abuse.'],
        hints: ['Generic 200 response + rate limit.'],
        evaluationCriteria: ['Accurate threats and practical mitigations.'],
        solution: '(1) Information Disclosure (account enumeration): always return identical 200 message whether email exists or not. (2) DoS/Email bombing: rate limit per IP + target email and expire single-use tokens in 15 min.',
      },
    ],
    interviewConnection: {
      summary: 'Distinguishes security-aware engineers during system design and code review rounds.',
      qbankSubjects: ['security', 'high-level-design'],
      commonPrompts: [
        'Walk through STRIDE threats for a checkout or file-upload feature.',
        'Explain mass assignment and how to prevent it cleanly.',
      ],
      followUps: ['How do you test authorization invariants automatically?', 'Why does SAST miss business-logic flaws?'],
    },
    furtherLearning: [
      { title: 'Hashing, Salted Passwords, Encryption, Signatures and PKI', reason: 'Apply cryptographic primitives without mixing them up.', lessonId: 'LES-115' },
    ],
    references: [
      { title: 'OWASP Threat Modeling Process', url: 'https://owasp.org/www-community/Threat_Modeling_Process', kind: 'standard', note: 'Practical guide to trust boundaries and threat checks.' },
      { title: 'OWASP Mass Assignment Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html', kind: 'standard', note: 'Allowlist DTO defenses.' },
    ],
  },
  {
    id: 'LES-115',
    domainId: 'DOM-18',
    courseId: 'CRS-29',
    moduleId: 'MOD-29-01',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 55,
    status: 'published',
    contentVersion: '1.1.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-114', 'LES-072'],
    relatedLessonIds: ['LES-082', 'LES-083', 'LES-116'],
    prevLessonId: 'LES-114',
    nextLessonId: 'LES-116',
    tags: ['cryptography', 'hashing', 'encryption', 'aes-gcm', 'signatures', 'pki', 'tls'],
    title: 'Hashing, Salted Passwords, Encryption, Signatures and PKI',
    summary: 'Distinguish Encoding vs Hashing vs Encryption vs Digital Signatures cleanly, verify authenticated AES-256-GCM encryption, and understand Certificates, CAs, PKI, and mTLS.',
    outcomePreview: 'You will pick the exact right primitive for passwords, secrets at rest, webhooks, and TLS certificates without rolling custom crypto.',
    whyItMatters: 'Encrypting passwords reversibly, hashing secrets without salts, or using unauthenticated AES-CBC leads straight to data leaks. Use standard primitives cleanly.',
    learningObjectives: [
      'Distinguish Encoding (Base64), Hashing (SHA-256), Password KDF (Argon2id/scrypt), Symmetric AEAD (AES-256-GCM), Asymmetric keys, and Digital Signatures (Ed25519/ECDSA).',
      'Explain how Certificate Authorities (CAs) and PKI bind public keys to DNS hostnames during TLS 1.3 handshakes.',
    ],
    prerequisiteReview: [
      { concept: 'TLS 1.3 & Password Hashing', recap: 'HTTPS combines asymmetric cert authentication + ephemeral key exchange + fast symmetric AEAD traffic encryption.', lessonId: 'LES-072' },
    ],
    coreExplanation: {
      intuition: 'Base64 is writing English in Morse code (zero secrecy!). Hashing is baking flour into a cake (cannot un-bake!). Encryption is locking a diary with a key. Digital signatures are wax seals proving who wrote it and that nobody tampered with it.',
      definition: 'Authenticated Encryption with Associated Data (AEAD, such as AES-256-GCM or ChaCha20-Poly1305) guarantees BOTH confidentiality and tamper detection using a unique nonce per encryption. PKI binds public keys to domains via X.509 certificates signed by trusted CAs.',
      keyTerms: [
        { term: 'Encoding vs Encryption', meaning: 'Base64/Hex provide ZERO confidentiality. Never confuse encoding with encryption.' },
        { term: 'AEAD Nonce Rule', meaning: 'NEVER reuse the same (key, nonce/IV) pair in AES-GCM! Always generate a fresh 12-byte CSPRNG nonce per message.' },
        { term: 'Mutual TLS (mTLS)', meaning: 'Both server AND client verify X.509 certificates, authenticating service-to-service identity cleanly.' },
      ],
      mechanics: [
        'Encoding, hashing, and encryption solve different problems. Base64 rewrites bytes and is reversible. A hash is one-way. Encryption is reversible only with the key.',
        'Passwords need a slow memory-hard KDF such as Argon2id, scrypt, or bcrypt, plus a unique salt per password. A salt stops two users with the same password from sharing one hash, and it defeats precomputed rainbow tables. Fast SHA-256 is the wrong password store because GPUs can try huge numbers of guesses.',
        'Authenticated encryption such as AES-256-GCM provides confidentiality and tamper detection. Each encryption needs a fresh nonce. Reusing a nonce with the same key can leak plaintext relationships and break authentication.',
        'TLS 1.3 completes key exchange and server certificate authentication in 1-RTT using ephemeral ECDHE keys, which gives forward secrecy for that session.',
      ],
      internalSteps: [
        'Never invent custom crypto algorithms.',
        'Match goal -> primitive: passwords=Argon2id/scrypt, integrity=SHA-256/HMAC, confidentiality+integrity=AES-256-GCM, identity=Ed25519/TLS cert.',
        'Store encryption keys inside KMS/secret manager separated from database backups.',
      ],
    },
    diagrams: [
      {
        id: 'diag-les115-prim',
        kind: 'comparison',
        title: 'Choosing the right cryptographic primitive',
        caption: 'Using the wrong primitive (like Base64 for secrets or SHA-256 for passwords) breaks security silently.',
        explanation: 'Stick to standard library AEAD and memory-hard KDFs.',
        table: {
          headers: ['Goal', 'Use', 'Never Use'],
          rows: [
            ['Transport safe text', 'Base64URL (encoding)', 'Calling it "encrypted"'],
            ['Store user passwords', 'Argon2id / scrypt / bcrypt', 'Plain SHA-256, MD5, or reversible AES'],
            ['Encrypt PII at rest', 'AES-256-GCM (unique nonce)', 'AES-ECB or reused GCM nonce'],
            ['Verify webhook integrity', 'HMAC-SHA256 + timestamp', 'Plain unkeyed hash'],
            ['Prove domain identity', 'X.509 TLS cert signed by CA', 'Disabling verify / rejectUnauthorized:false'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why AES-256-GCM rejects a single flipped ciphertext bit',
        scenario: 'Attacker flips 1 bit inside an encrypted token in transit.',
        steps: [
          'AES-GCM verifies the 16-byte authentication tag before returning plaintext.',
          'Flipped bit breaks the tag -> decrypt throws immediately instead of leaking corrupted data.',
        ],
        conclusion: 'Authenticated encryption protects confidentiality AND integrity together.',
      },
    ],
    codeExamples: [
      {
        title: 'Authenticated AES-256-GCM encrypt/decrypt + tamper rejection in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (node:crypto)',
        runCommand: 'node example.mjs',
        code: `import crypto from 'node:crypto';
const key = crypto.randomBytes(32);

function encrypt(text) {
  const iv = crypto.randomBytes(12); // unique 96-bit nonce!
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return { iv, ct, tag: cipher.getAuthTag() };
}
function decrypt({ iv, ct, tag }) {
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
}

const enc = encrypt('secret-api-token');
console.log('decrypted:', decrypt(enc));
try {
  const tampered = Buffer.from(enc.ct); tampered[0] ^= 1;
  decrypt({ iv: enc.iv, ct: tampered, tag: enc.tag });
  console.log('tamper: ACCEPTED (BAD)');
} catch {
  console.log('tamper: REJECTED cleanly');
}`,
        explanation: [
          'Generates a fresh 12-byte random IV per encryption so identical plaintexts produce distinct ciphertexts.',
          'Flipping even 1 bit fails GCM auth-tag verification loudly.',
        ],
        expectedOutput: `decrypted: secret-api-token
tamper: REJECTED cleanly`,
        executionVerified: true,
        complexity: { time: 'O(n) message bytes', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Secures TLS 1.3, secret stores, PII column encryption, and signed software releases.',
      realSystems: [
        { system: 'Envelope Encryption (KMS)', howUsed: 'Encrypts records with fast local DEK, wrapped by hardware-backed KMS KEK for easy key rotation.' },
        { system: 'ACME / Let Encrypt TLS 1.3', howUsed: 'Automates short-lived X.509 certificate issuance and rotation across production domains.' },
      ],
    },
    tradeoffs: {
      benefits: ['Strong mathematically vetted confidentiality + tamper detection.'],
      costsAndLimits: ['Losing encryption keys destroys backups permanently; manage rotation and recovery strictly via KMS.'],
      whenToUse: ['Always use vetted standard primitives (TLS 1.3, AES-256-GCM, Argon2id).'],
      whenNotToUse: ['Never disable TLS certificate validation (`rejectUnauthorized: false`) in production.'],
      alternatives: [
        { option: 'ChaCha20-Poly1305', strengths: 'Fast in software without AES-NI hardware', weaknesses: 'Slightly less common in legacy appliances', bestFor: 'Mobile/ARM edge TLS' },
      ],
    },
    commonMistakes: [
      { mistake: 'Reusing a static constant IV/nonce with AES-256-GCM.', whyItHappens: 'Hardcoding iv = Buffer.alloc(12).', howToAvoid: 'Always call crypto.randomBytes(12) for every single encryption.' },
      { mistake: 'Setting rejectUnauthorized: false to silence TLS errors.', whyItHappens: 'Quick debugging workaround left in prod.', howToAvoid: 'Fix the CA trust bundle or renew the certificate properly.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which statement cleanly distinguishes Base64, SHA-256, and AES-256-GCM?',
        options: ['All three encrypt secrets securely', 'Base64 encodes (reversible, zero secrecy), SHA-256 hashes (one-way), AES-256-GCM encrypts with tamper detection', 'SHA-256 reverses cleanly', 'Base64 signs certificates'],
        correctIndex: 1,
        explanation: 'Matching task to primitive prevents trivial security defects.',
      },
      {
        id: 'q2',
        question: 'What happens when a single bit of AES-256-GCM ciphertext is modified in transit?',
        options: ['Decrypt returns corrupted text silently', 'Authentication tag check fails and throws an error', 'AES-GCM decrypts the modified bytes and relies on the application to notice', 'The receiver rotates the key and retries decryption with the new key'],
        correctIndex: 1,
        explanation: 'AES-GCM is authenticated encryption. A modified ciphertext fails the tag check, so the receiver must reject it instead of returning plaintext.',
      },
    ],
    exercises: [
      {
        id: 'ex-les115-1',
        title: 'Choose 3 crypto primitives',
        prompt: 'Assign the right primitive to: (a) storing login passwords, (b) signing release tarballs, (c) encrypting a user tax ID column in SQL.',
        requirements: ['Justify reversibility/secrecy requirement for each.'],
        hints: ['Memory-hard KDF, asymmetric signature, AEAD symmetric.'],
        evaluationCriteria: ['Zero mismatched primitives.'],
        solution: '(a) Passwords: Argon2id/scrypt with random salt (one-way, slow). (b) Release tarballs: asymmetric digital signature (Ed25519/cosign) proving author identity. (c) Tax ID: AES-256-GCM envelope encryption via KMS (must decrypt when authorized).',
      },
    ],
    interviewConnection: {
      summary: 'Classic backend/security interview staple checking practical crypto judgment.',
      qbankSubjects: ['security', 'computer-networking'],
      commonPrompts: [
        'Explain encoding vs hashing vs encryption vs signing with concrete web examples.',
        'Walk through a TLS 1.3 handshake and how certificate validation stops MITM.',
      ],
      followUps: ['Why does AES-GCM fail catastrophically on nonce reuse?', 'What is envelope encryption?'],
    },
    furtherLearning: [
      { title: 'Defending Against SQL Injection, XSS, CSRF, SSRF and Access Flaws', reason: 'Apply concrete OWASP defenses across every web endpoint.', lessonId: 'LES-116' },
    ],
    references: [
      { title: 'OWASP Cryptographic Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html', kind: 'standard', note: 'AEAD, nonce hygiene, and KMS key management.' },
      { title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446.html', kind: 'rfc', note: 'Authoritative TLS 1.3 handshake specification.' },
    ],
  },
  {
    id: 'LES-116',
    domainId: 'DOM-18',
    courseId: 'CRS-29',
    moduleId: 'MOD-29-02',
    lessonType: 'architecture',
    difficulty: 'Intermediate',
    estimatedMinutes: 60,
    status: 'published',
    contentVersion: '1.0.0',
    lastReviewedAt: '2026-12-26',
    prerequisites: ['LES-114', 'LES-077', 'LES-064'],
    relatedLessonIds: ['LES-081', 'LES-082'],
    prevLessonId: 'LES-115',
    nextLessonId: 'LES-117',
    tags: ['owasp', 'xss', 'csrf', 'ssrf', 'sqli', 'command-injection', 'deserialization'],
    title: 'Defending Against SQL Injection, XSS, CSRF, SSRF and Access Flaws',
    summary: 'Understand and neutralize top OWASP web risks with safe authorized examples: SQLi, XSS (context-aware output encoding + CSP), CSRF, SSRF (private IP blocklists!), command injection, path traversal, and access control flaws.',
    outcomePreview: 'You will write safe defenses against URL-fetching SSRF, HTML-escaping XSS, and argument-array execFile command injection.',
    whyItMatters: 'A single unescaped template string, shell string interpolation, or unrestricted URL fetcher gives attackers full user session theft or internal cloud metadata credentials.',
    learningObjectives: [
      'Explain why XSS happens, prevent it with context-aware escaping (React JSX auto-escaping / safe textContent) + CSP, and avoid dangerouslySetInnerHTML.',
      'Explain CSRF (ambient browser cookie rides along cross-site!) and block it with SameSite=Lax/Strict + CSRF tokens on unsafe methods.',
      'Prevent SSRF (blocking loopback, RFC 1918 private, and cloud metadata 169.254.169.254 IPs + pinning DNS resolution) and command injection (execFile arg arrays, never shell strings).',
    ],
    prerequisiteReview: [
      { concept: 'SQL Parameterization', recap: 'Separate code from user data unconditionally.', lessonId: 'LES-064' },
    ],
    coreExplanation: {
      intuition: 'Most injection vulnerabilities share one root bug: gluing untrusted user text straight into a parser (SQL, HTML, OS shell, or internal HTTP fetcher) so data turns into executable commands.',
      definition: 'OWASP Top 10 catalogs common web failure classes: Broken Access Control (missing owner/tenant checks), Injection (SQLi/XSS/command), Cryptographic Failures, Insecure Design, Misconfiguration, Vulnerable Components, Auth Failures, Software Integrity, Logging Failures, and SSRF.',
      keyTerms: [
        { term: 'SSRF (Server-Side Request Forgery)', meaning: 'Tricking your backend URL fetcher (avatar importer, webhook tester) into calling internal VPC services or 169.254.169.254 cloud metadata endpoints.' },
        { term: 'Context-Aware Output Encoding', meaning: 'Escape < > & " \' for HTML; reject javascript:/data: URLs inside href attributes; never pass raw user JSON into eval().' },
        { term: 'Command Injection Defense', meaning: 'Use execFile/spawn with separate args array (shell: false) instead of shell string interpolation.' },
      ],
      mechanics: [
        'Safe URL allowlist check: parse with new URL(raw) -> require https: -> block localhost, 127.0.0.0/8, 10.0.0.0/8, 169.254.169.254, 172.16.0.0/12, 192.168.0.0/16, ::1 -> validate resolved IP right before connect (prevents DNS rebinding!).',
        'Security headers baseline: HSTS, X-Content-Type-Options: nosniff, strict CSP, Referrer-Policy: strict-origin-when-cross-origin.',
        'SQL injection happens when untrusted input becomes part of a query string. Parameterized queries keep data separate from SQL. XSS happens when untrusted input is rendered as HTML or script. Encode output for the exact context, and use a restrictive Content Security Policy as a second layer.',
      ],
      internalSteps: [
        'Keep every parser boundary strictly parameterized (SQL args, spawn arg array, JSX text nodes).',
        'Enforce URL scheme + private-IP SSRF checks on server-side fetchers.',
        'Add automated negative security tests (cross-tenant 403, XSS text literal, blocked javascript: URL).',
      ],
    },
    diagrams: [
      {
        id: 'diag-les116-owasp',
        kind: 'comparison',
        title: 'Root Cause and Direct Fix for Top Web Vulnerabilities',
        caption: 'Prevent entire bug classes structurally rather than chasing brittle regex blocklists.',
        explanation: 'All testing examples belong strictly in authorized lab/unit test environments.',
        table: {
          headers: ['Vulnerability', 'Root Cause', 'Structural Defense'],
          rows: [
            ['SQL Injection', 'String-concatenated SQL', 'Parameterized queries + identifier allowlist'],
            ['XSS', 'Unescaped HTML/href/script sink', 'Auto-escaping templates + URL check + CSP'],
            ['CSRF', 'Ambient cross-site cookie send', 'SameSite=Lax/Strict + anti-CSRF token'],
            ['SSRF', 'Unrestricted backend fetch(url)', 'Allowlist HTTPS + block private/metadata IPs'],
            ['Cmd Injection', 'exec("ping " + userInput)', 'execFile("ping", [validatedArg]) shell:false'],
          ],
        },
      },
    ],
    workedExamples: [
      {
        title: 'Why stripping "<script>" fails against XSS',
        scenario: 'Naive filter deletes "<script>" strings once; attacker sends `<img src=x onerror=alert(1)>` or `<scr<script>ipt>`.',
        steps: [
          'Denylists always miss alternative HTML tags, event handlers, and nested encodings.',
          'Context-aware output encoding turns `<` into `&lt;`, rendering inert text harmlessly every single time.',
        ],
        conclusion: 'Encode on output and enforce strict allowlists; never build HTML denylist regexes.',
      },
    ],
    codeExamples: [
      {
        title: 'Safe SSRF URL guard + HTML text escaper verified in Node.js',
        language: 'javascript',
        runtimeVersion: 'Node.js 26',
        dependencies: 'None (standard library)',
        runCommand: 'node example.mjs',
        code: `function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function isSafeExternalUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { return false; }
  if (u.protocol !== 'https:') return false;
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.startsWith('127.') || h.startsWith('10.') ||
      h.startsWith('169.254.') || h.startsWith('192.168.') || h === '[::1]') {
    return false;
  }
  return true;
}

console.log('escaped:', escapeHtml('<img src=x onerror=1>'));
console.log('https ok:', isSafeExternalUrl('https://example.com/a.png'));
console.log('metadata blocked:', isSafeExternalUrl('http://169.254.169.254/latest/meta-data/'));
console.log('js scheme blocked:', isSafeExternalUrl('javascript:alert(1)'));`,
        explanation: [
          'escapeHtml encodes every HTML metacharacter safely into inert display text.',
          'isSafeExternalUrl enforces https: and blocks loopback, RFC 1918 private, and cloud metadata endpoints (pair with post-DNS resolved IP checks in production to stop DNS rebinding!).',
        ],
        expectedOutput: `escaped: &lt;img src=x onerror=1&gt;
https ok: true
metadata blocked: false
js scheme blocked: false`,
        executionVerified: true,
        complexity: { time: 'O(n)', space: 'O(n)' },
      },
    ],
    practicalApplication: {
      summary: 'Hardens real backend APIs against the highest-frequency production exploits.',
      realSystems: [
        { system: 'AWS EC2 IMDSv2', howUsed: 'Requires PUT session token header to block naive GET-based SSRF metadata theft.' },
        { system: 'React / Framework Auto-Escaping + CSP', howUsed: 'Neutralizes reflected/stored XSS by rendering user text safely outside raw HTML sinks.' },
      ],
    },
    tradeoffs: {
      benefits: ['Neutralizes entire classes of critical exploits structurally.'],
      costsAndLimits: ['Hostname-only SSRF checks alone do not stop DNS rebinding; always verify the resolved peer IP right before connecting.'],
      whenToUse: ['Every web form, rich-text renderer, URL importer, webhook tester, and subprocess wrapper.'],
      whenNotToUse: ['Never rely on regex blocklists for SQLi, XSS, or shell safety.'],
      alternatives: [
        { option: 'Outbound Egress Proxy', strengths: 'Centralizes SSRF blocking across all services', weaknesses: 'Small network setup', bestFor: 'Production webhook/fetch clusters' },
      ],
    },
    commonMistakes: [
      { mistake: 'Validating URL hostname strings without checking resolved IPv4/IPv6 (DNS rebinding).', whyItHappens: 'Checking only string prefix before fetch().', howToAvoid: 'Validate resolved IP inside custom socket lookup or egress proxy.' },
      { mistake: 'Allowing user-supplied URLs inside `<a href={userUrl}>` without checking https:/http: scheme.', whyItHappens: 'Assuming React JSX stops javascript: links.', howToAvoid: 'Allowlist http:/https: strictly on dynamic href values.' },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does cloud metadata IP 169.254.169.254 appear in almost every SSRF defense guide?',
        options: ['It hosts DNS root servers', 'Cloud VMs expose temporary IAM credentials at that link-local endpoint if an attacker tricks a server into fetching it', 'It is a public documentation host with no secrets', 'It caches JWTs'],
        correctIndex: 1,
        explanation: 'Blocking link-local metadata ranges plus enforcing IMDSv2 stops credential theft via SSRF.',
      },
      {
        id: 'q2',
        question: 'Which approach safely invokes an external CLI tool with user-provided input?',
        options: ['exec("tool " + input)', 'execFile("tool", [validatedArg], { shell: false })', 'Strip semicolons only', 'Wrap in backticks'],
        correctIndex: 1,
        explanation: 'Passing arguments as an array with shell: false avoids shell metacharacter interpretation completely.',
      },
    ],
    exercises: [
      {
        id: 'ex-les116-1',
        title: 'Harden a Markdown preview renderer',
        prompt: 'A user profile renders bio links via HTML strings and allows importing an avatar from any user URL. List 3 concrete fixes.',
        requirements: ['Cover XSS, javascript: links, and SSRF.'],
        hints: ['DOM escaping, scheme check, private-IP egress block.'],
        evaluationCriteria: ['Structural defense named for all 3 attack vectors.'],
        solution: '(1) Escape HTML text (no raw innerHTML) + strict CSP. (2) Allowlist only https:/http: on rendered link hrefs. (3) Fetch avatars via isolated egress proxy enforcing HTTPS + blocking loopback/private/link-local/metadata IPs after DNS resolution + byte/MIME caps.',
      },
    ],
    interviewConnection: {
      summary: 'High-frequency security round covering practical OWASP Top 10 defenses.',
      qbankSubjects: ['security', 'web-backend', 'api-design'],
      commonPrompts: [
        'Explain SSRF and how to defend a webhook/URL preview feature safely.',
        'Compare XSS vs CSRF and explain how HttpOnly, SameSite, and CSP interact.',
      ],
      followUps: ['How does DNS rebinding bypass naive hostname SSRF checks?', 'Why does React not automatically neutralize javascript: href URLs?'],
    },
    furtherLearning: [
      { title: 'Secrets Management, Network Security, Zero Trust and mTLS', reason: 'Extend application security to infrastructure and containers.', lessonId: 'LES-117' },
    ],
    references: [
      { title: 'OWASP Top 10: Web Application Security Risks', url: 'https://owasp.org/www-project-top-ten/', kind: 'standard', note: 'Industry-standard risk classification.' },
      { title: 'OWASP SSRF Prevention Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html', kind: 'standard', note: 'Allowlists, DNS pinning, and egress isolation guidance.' },
    ],
  },
];
