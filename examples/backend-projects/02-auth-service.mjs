import crypto from 'node:crypto';

export function createAuthService() {
  const users = new Map();
  const refreshFamilies = new Map(); // token -> { familyId, userId, used }
  const revokedFamilies = new Set();

  return {
    register(email, password, role = 'user') {
      if (users.has(email)) return { ok: false, error: 'email_exists' };
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.scryptSync(password, salt, 32).toString('hex');
      users.set(email, { id: `u_${users.size + 1}`, email, salt, hash, role });
      return { ok: true };
    },
    login(email, password) {
      const u = users.get(email);
      if (!u) return { ok: false, error: 'invalid_credentials' };
      const actual = crypto.scryptSync(password, u.salt, 32);
      const expected = Buffer.from(u.hash, 'hex');
      if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
        return { ok: false, error: 'invalid_credentials' };
      }
      const familyId = crypto.randomUUID();
      const refresh = crypto.randomBytes(16).toString('hex');
      refreshFamilies.set(refresh, { familyId, userId: u.id, role: u.role, used: false });
      return { ok: true, userId: u.id, role: u.role, refresh };
    },
    rotateRefresh(token) {
      const rec = refreshFamilies.get(token);
      if (!rec || revokedFamilies.has(rec.familyId)) return { ok: false, error: 'invalid_refresh' };
      if (rec.used) {
        revokedFamilies.add(rec.familyId); // reuse detected!
        return { ok: false, error: 'reuse_detected_family_revoked' };
      }
      rec.used = true;
      const next = crypto.randomBytes(16).toString('hex');
      refreshFamilies.set(next, { familyId: rec.familyId, userId: rec.userId, role: rec.role, used: false });
      return { ok: true, refresh: next, userId: rec.userId };
    },
  };
}
