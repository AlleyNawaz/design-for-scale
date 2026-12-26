export function convRelu(patch, kernel) { const s = patch.reduce((sum, v, i) => sum + v * kernel[i], 0); return Math.max(0, s); }
