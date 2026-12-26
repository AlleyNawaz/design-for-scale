import crypto from 'node:crypto';

export function hashPasswordScrypt(password, saltHex = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, saltHex, 32).toString('hex');
  return `${saltHex}:${derived}`;
}

export function verifyPasswordScrypt(password, stored, mfaVerified) {
  const [saltHex, expectedHex] = String(stored).split(':');
  if (!saltHex || !expectedHex) return { authenticated: false, reason: 'invalid_record' };
  const derived = crypto.scryptSync(password, saltHex, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length || !crypto.timingSafeEqual(derived, expected)) {
    return { authenticated: false, reason: 'invalid_credentials' };
  }
  if (!mfaVerified) return { authenticated: false, reason: 'mfa_required' };
  return { authenticated: true, reason: 'ok' };
}
