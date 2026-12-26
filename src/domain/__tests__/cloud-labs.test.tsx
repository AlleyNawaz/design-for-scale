import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CloudAzAutoscaleLab } from '@/components/labs/cloud-az-autoscale-lab';
import { CloudDrMulticloudLab } from '@/components/labs/cloud-dr-multicloud-lab';
import { CloudIamSecurityLab } from '@/components/labs/cloud-iam-security-lab';
import { CloudIacFinopsLab } from '@/components/labs/cloud-iac-finops-lab';
import { CloudStorageDbLab } from '@/components/labs/cloud-storage-db-lab';
import { CloudVpcRoutingLab } from '@/components/labs/cloud-vpc-routing-lab';

describe('Step 12 cloud computing interactive labs', () => {
  it('detects CIDR overlap and open SSH warning', () => {
    render(<CloudVpcRoutingLab />);
    fireEvent.change(screen.getByLabelText('Subnet B CIDR'), { target: { value: '10.0.1.128/25' } });
    expect(screen.getByText('OVERLAP DETECTED')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /SSH 0\.0\.0\.0\/0/i }));
    expect(screen.getByText(/exposes sensitive port 22/i)).toBeInTheDocument();
  });

  it('enforces Explicit Deny over Allow wildcard IAM policy', () => {
    render(<CloudIamSecurityLab />);
    fireEvent.click(screen.getByRole('button', { name: /Explicit Deny DeleteBucket/i }));
    expect(screen.getByText('EXPLICIT_DENY')).toBeInTheDocument();
  });

  it('shows AZ outage when all deployed zones fail', () => {
    render(<CloudAzAutoscaleLab />);
    const fail = screen.getByRole('button', { name: /Fail AZ/i });
    fireEvent.click(fail);
    fireEvent.click(fail);
    fireEvent.click(fail);
    expect(screen.getByText(/OUTAGE \(0 healthy AZs\)/i)).toBeInTheDocument();
  });

  it('matches object, block, and file storage plus managed databases', () => {
    render(<CloudStorageDbLab />);
    fireEvent.click(screen.getByRole('button', { name: /Primary DB Volume/i }));
    expect(screen.getByText(/Block Storage/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Executive Analytics/i }));
    expect(screen.getByText(/Data Warehouse/i)).toBeInTheDocument();
  });

  it('reconciles IaC drift and shows sample FinOps pricing disclaimer', () => {
    render(<CloudIacFinopsLab />);
    expect(screen.getByText(/SAMPLE rates only/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Apply plan to reconcile drift/i }));
    expect(screen.getByText(/No changes\. Infrastructure matches desired state/i)).toBeInTheDocument();
  });

  it('flags public database risk in architecture check and compares multi-cloud', () => {
    render(<CloudDrMulticloudLab />);
    fireEvent.click(screen.getByRole('button', { name: /DB in Private Subnet/i }));
    expect(screen.getByText(/Fix Architecture Gaps/i)).toBeInTheDocument();
    expect(screen.getByText('Cloud Run')).toBeInTheDocument();
  });
});
