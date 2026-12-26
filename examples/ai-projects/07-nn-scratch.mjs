export function trainStep(x, y, w, lr = 0.1) { const err = w * x - y; return Number((w - lr * err * x).toFixed(4)); }
