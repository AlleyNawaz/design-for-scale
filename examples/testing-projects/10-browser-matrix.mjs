export function buildMatrix(engines, viewports) { return engines.flatMap((e) => viewports.map((v) => `${e}@${v}`)); }
