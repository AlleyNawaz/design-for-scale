// Project 12: SBOM & Supply Chain Release Gate
export function checkSupplyChain(sbom, blockedPackages) {
  const hits = sbom.filter((pkg) => blockedPackages.includes(`${pkg.name}@${pkg.version}`));
  return { pass: hits.length === 0, blocked: hits.map((h) => `${h.name}@${h.version}`) };
}
