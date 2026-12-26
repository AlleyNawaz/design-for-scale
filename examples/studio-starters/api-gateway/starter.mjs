import crypto from 'node:crypto';

export function hashKey(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function createApiGateway({ limit = 2 } = {}) {
  const keys = new Map();
  const routes = new Map();
  return {
    limit,
    keys,
    routes,
    issueKey(name) {
      const raw = `key_${name}_${crypto.randomBytes(4).toString('hex')}`;
      keys.set(hashKey(raw), { name });
      return raw;
    },
    addRoute(path, upstream) {
      routes.set(path, upstream);
    },
    handle() {
      throw new Error('NOT_IMPLEMENTED: handle');
    },
  };
}
