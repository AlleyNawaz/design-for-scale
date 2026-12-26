export function rankFindings(items) {
  return [...items].sort((a, b) =>
    Number(b.reachable && b.exposed) - Number(a.reachable && a.exposed) ||
    Number(b.reachable) - Number(a.reachable) ||
    b.cvss - a.cvss,
  );
}
