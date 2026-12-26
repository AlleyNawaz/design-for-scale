import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DockerLayersCgroupsLab } from '@/components/labs/docker-layers-cgroups-lab';
import { GitHistoryCicdLab } from '@/components/labs/git-history-cicd-lab';
import { IacAnsibleGitopsLab } from '@/components/labs/iac-ansible-gitops-lab';
import { K8sOpsRbacLab } from '@/components/labs/k8s-ops-rbac-lab';
import { LinuxPermsSystemdLab } from '@/components/labs/linux-perms-systemd-lab';
import { SupplyChainDoraLab } from '@/components/labs/supply-chain-dora-lab';

describe('Step 13 DevOps, Linux, K8s & Platform interactive labs', () => {
  it('flags 777 chmod risk and transitions systemd state', () => {
    render(<LinuxPermsSystemdLab />);
    fireEvent.click(screen.getByRole('button', { name: '777' }));
    expect(screen.getByText(/rwxrwxrwx/)).toBeInTheDocument();
    expect(screen.getByText(/Mode 777 grants full/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'systemctl crash' }));
    expect(screen.getByText('failed')).toBeInTheDocument();
  });

  it('blocks CI promotion gate when security scan fails', () => {
    render(<GitHistoryCicdLab />);
    fireEvent.click(screen.getByRole('button', { name: /Secret\/SCA Scan/i }));
    expect(screen.getByText('BLOCKED BY GATE')).toBeInTheDocument();
  });

  it('rebuilds downstream Docker layers on lockfile change', () => {
    render(<DockerLayersCgroupsLab />);
    fireEvent.click(screen.getByRole('button', { name: /Lockfile changed/i }));
    expect(screen.getAllByText('REBUILD').length).toBe(3);
  });

  it('schedules pod on GPU node only with toleration and blocks delete RBAC', () => {
    render(<K8sOpsRbacLab />);
    fireEvent.click(screen.getByRole('button', { name: /CPU req:/i }));
    expect(screen.getByText(/^Pending$/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Toleration gpu=true/i }));
    expect(screen.getByText(/Scheduled -> node-gpu-1/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'delete pods' }));
    expect(screen.getByText('FORBIDDEN (403)')).toBeInTheDocument();
  });

  it('proves Ansible idempotency across two runs', () => {
    render(<IacAnsibleGitopsLab />);
    const runBtn = screen.getByRole('button', { name: 'Run Playbook' });
    fireEvent.click(runBtn);
    expect(screen.getByText(/Run #1: changed=3/)).toBeInTheDocument();
    fireEvent.click(runBtn);
    expect(screen.getByText(/Run #2: changed=0/)).toBeInTheDocument();
  });

  it('blocks unsigned container admission and computes DORA metrics', () => {
    render(<SupplyChainDoraLab />);
    fireEvent.click(screen.getByRole('button', { name: /Cosign Signature/i }));
    expect(screen.getByText('BLOCKED AT ADMISSION')).toBeInTheDocument();
    expect(screen.getByText(/CFR: 10%/)).toBeInTheDocument();
  });
});
