export function predictPrice(sqft, w = 220, b = 50000) { return w * sqft + b; }
export function rmse(preds, actuals) { return Number(Math.sqrt(preds.reduce((s, p, i) => s + (p - actuals[i]) ** 2, 0) / preds.length).toFixed(2)); }
