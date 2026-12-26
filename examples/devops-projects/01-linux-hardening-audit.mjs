// Project 01: Linux Server Hardening Baseline Auditor
export function auditLinuxHost(cfg) {
  const findings = [];
  if (cfg.sshRootLogin) findings.push('Disable PermitRootLogin in sshd_config');
  if (cfg.sshPasswordAuth) findings.push('Disable password auth; enforce SSH keys');
  if (!cfg.firewallEnabled) findings.push('Enable nftables/ufw default-deny inbound');
  if (cfg.worldWritableConfig) findings.push('Fix world-writable permissions on /etc configs');
  return { hardened: findings.length === 0, findings };
}
