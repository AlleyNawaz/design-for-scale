export function loraParams(dIn, dOut, r) { return { full: dIn * dOut, lora: r * (dIn + dOut), ratio: Number(((dIn * dOut) / (r * (dIn + dOut))).toFixed(2)) }; }
