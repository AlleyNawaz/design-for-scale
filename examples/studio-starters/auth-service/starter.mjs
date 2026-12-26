import crypto from 'node:crypto';

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, hash) {
  const actual = crypto.scryptSync(password, salt, 32);
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}

export function createAuthService() {
  return {
    users: new Map(),
    register() {
      throw new Error('NOT_IMPLEMENTED: register');
    },
    login() {
      throw new Error('NOT_IMPLEMENTED: login');
    },
    rotateRefresh() {
      throw new Error('NOT_IMPLEMENTED: rotateRefresh');
    },
  };
}
