export function joinSlow(users, orders) {
  return orders.map((o) => ({ id: o.id, userName: users.find((u) => u.id === o.userId)?.name ?? null }));
}

export function joinFast(users, orders) {
  const byId = new Map(users.map((u) => [u.id, u.name]));
  return orders.map((o) => ({ id: o.id, userName: byId.get(o.userId) ?? null }));
}
