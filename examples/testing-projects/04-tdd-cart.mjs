export function cartTotalCents(items, discountPct = 0) { const sum = items.reduce((s, x) => s + x.price * x.qty, 0); return Math.round(sum * (1 - discountPct / 100)); }
