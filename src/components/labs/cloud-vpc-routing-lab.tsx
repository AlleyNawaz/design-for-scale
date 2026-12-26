import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cidrOverlaps, evaluateSg, matchRoute, parseCidr } from '@/domain/cloud-sim-engines';
import { DsLabGuide } from './ds-lab-guide';

export function CloudVpcRoutingLab() {
  const [subnetA, setSubnetA] = useState('10.0.1.0/24');
  const [subnetB, setSubnetB] = useState('10.0.2.0/24');
  const [destIp, setDestIp] = useState('8.8.8.8');
  const [isPrivateSubnet, setIsPrivateSubnet] = useState(false);
  const [sshOpen, setSshOpen] = useState(false);

  const pA = parseCidr(subnetA);
  const pB = parseCidr(subnetB);
  const overlap = pA && pB ? cidrOverlaps(pA, pB) : false;

  const routes = isPrivateSubnet
    ? [{ destination: '10.0.0.0/16', target: 'local' }, { destination: '0.0.0.0/0', target: 'nat-gw-1' }]
    : [{ destination: '10.0.0.0/16', target: 'local' }, { destination: '0.0.0.0/0', target: 'igw-1' }];
  const routeHit = matchRoute(routes, destIp);

  const sgRules = [
    { port: 443, sourceCidr: '0.0.0.0/0', label: 'https' },
    ...(sshOpen ? [{ port: 22, sourceCidr: '0.0.0.0/0', label: 'ssh-world' }] : [{ port: 22, sourceCidr: '10.0.0.0/16', label: 'ssh-bastion' }]),
  ];
  const sgRes = evaluateSg(sgRules, '203.0.113.5', 22);

  return (
    <div className="flex flex-col gap-4 text-xs">
      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">VPC Subnet CIDR Overlap Checker</div>
        <div className="flex flex-wrap gap-2 items-center">
          <input aria-label="Subnet A CIDR" value={subnetA} onChange={(e) => setSubnetA(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tabular w-36" />
          <input aria-label="Subnet B CIDR" value={subnetB} onChange={(e) => setSubnetB(e.target.value)} className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono-tabular w-36" />
          <Badge tone={!pA || !pB ? 'danger' : overlap ? 'danger' : 'ok'}>
            {!pA || !pB ? 'Invalid CIDR' : overlap ? 'OVERLAP DETECTED' : `OK (${pA.usableCloudIps} / ${pB.usableCloudIps} usable)`}
          </Badge>
        </div>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
        <div className="font-semibold">Route Table Tracer &amp; Security Group</div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button size="sm" variant="secondary" onClick={() => setIsPrivateSubnet((v) => !v)}>
            Subnet: {isPrivateSubnet ? 'Private (NAT)' : 'Public (IGW)'}
          </Button>
          {['10.0.5.12', '8.8.8.8'].map((ip) => (
            <Button key={ip} size="sm" variant={destIp === ip ? 'primary' : 'ghost'} onClick={() => setDestIp(ip)}>Dest {ip}</Button>
          ))}
          <Button size="sm" variant={sshOpen ? 'danger' : 'secondary'} onClick={() => setSshOpen((v) => !v)}>
            SSH 0.0.0.0/0: {sshOpen ? 'OPEN (Risk)' : 'Restricted'}
          </Button>
        </div>
        <div role="status" aria-live="polite" className="font-mono-tabular text-[var(--text-secondary)]">
          Route match for {destIp}: <strong>{routeHit?.target ?? 'dropped'}</strong> | External SSH port 22: <strong>{sgRes.allowed ? 'ALLOWED' : 'BLOCKED'}</strong>
          {sgRes.warnings.length > 0 ? <span className="text-[var(--status-danger)]"> | {sgRes.warnings[0]}</span> : null}
        </div>
      </div>

      <DsLabGuide
        objective="Design non-overlapping VPC subnets, trace longest-prefix route selection, and catch overly permissive security group rules."
        caveat="Local deterministic networking model; reserves 5 typical cloud IPs per subnet (AWS convention; Azure reserves 5, GCP reserves 4)."
        experiments={[
          'Set Subnet B to 10.0.1.128/25 to trigger OVERLAP DETECTED against 10.0.1.0/24.',
          'Toggle Public vs Private subnet with dest 8.8.8.8 to compare IGW vs NAT Gateway.',
          'Open SSH 0.0.0.0/0 and inspect the security warning banner.',
        ]}
        exercises={[
          { q: 'Why does NAT Gateway not replace a firewall?', solution: 'NAT rewrites outbound private IPs; security groups/NACLs/firewalls enforce packet rules.' },
          { q: 'Difference between Security Group and Network ACL?', solution: 'SGs are stateful per instance/ENI; NACLs are stateless ordered rules per subnet.' },
          { q: 'Why do databases belong in private subnets?', solution: 'Removing direct public routes blocks internet scans from reaching port 5432/3306.' },
        ]}
      />
    </div>
  );
}
