export function createRestApi() {
  const products = [
    { id: 'p3', ts: 100, name: 'Keyboard', priceCents: 9000 },
    { id: 'p2', ts: 100, name: 'Mouse', priceCents: 4000 },
    { id: 'p1', ts: 90, name: 'Cable', priceCents: 1500 },
  ];
  return {
    listProducts({ limit = 2, cursor = null } = {}) {
      const cap = Math.min(Math.max(1, Number(limit) || 2), 50);
      const after = cursor ? JSON.parse(Buffer.from(cursor, 'base64url').toString()) : null;
      const rows = products.filter((p) => !after || p.ts < after.ts || (p.ts === after.ts && p.id < after.id));
      const slice = rows.slice(0, cap);
      const last = slice[slice.length - 1];
      return {
        status: 200,
        body: {
          data: slice,
          nextCursor: rows.length > cap && last ? Buffer.from(JSON.stringify({ ts: last.ts, id: last.id })).toString('base64url') : null,
        },
      };
    },
    getProduct(id) {
      const found = products.find((p) => p.id === id);
      return found
        ? { status: 200, body: found }
        : { status: 404, body: { type: 'not_found', status: 404, detail: `Product ${id} not found` } };
    },
  };
}
