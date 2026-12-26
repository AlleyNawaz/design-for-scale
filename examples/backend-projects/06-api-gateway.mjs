export function createApiGateway({ routes, limitPerClient = 5 }) {
  const counts = new Map();
  return {
    handle({ clientId, path, headers = {} }) {
      const used = (counts.get(clientId) ?? 0) + 1;
      counts.set(clientId, used);
      if (used > limitPerClient) return { status: 429, body: { error: 'rate_limited' } };
      if (path === '/readyz') {
        const allOk = Object.values(routes).every((r) => r.healthy());
        return { status: allOk ? 200 : 503, body: { ready: allOk } };
      }
      const prefix = Object.keys(routes).find((p) => path.startsWith(p));
      if (!prefix) return { status: 404, body: { error: 'route_not_found' } };
      const target = routes[prefix];
      if (!target.healthy()) return { status: 503, body: { error: 'upstream_unhealthy' } };
      if (target.requireAuth && !headers.authorization) return { status: 401, body: { error: 'unauthorized' } };
      return target.handle(path);
    },
  };
}
