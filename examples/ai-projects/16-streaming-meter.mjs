export function streamCost(inTok, outTok, inPerM, outPerM) { return Number(((inTok / 1e6) * inPerM + (outTok / 1e6) * outPerM).toFixed(5)); }
