import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DsClocksLab } from '@/components/labs/ds-clocks-lab';
import { DsLockFencingLab } from '@/components/labs/ds-lock-fencing-lab';
import { DsPartitionReplicationLab } from '@/components/labs/ds-partition-replication-lab';
import { DsRaftElectionLab } from '@/components/labs/ds-raft-election-lab';
import { DsRetryDeliveryLogLab } from '@/components/labs/ds-retry-delivery-log-lab';
import { DsTwoPcSagaLab } from '@/components/labs/ds-2pc-saga-lab';

describe('Step 10 distributed systems interactive labs', () => {
  it('injects partitions and tracks replication lag', () => {
    render(<DsPartitionReplicationLab />);
    fireEvent.click(screen.getByRole('button', { name: /Inject 2 vs 2 partition/i }));
    expect(screen.getByText(/2 component\(s\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Replication & Lag/i }));
    fireEvent.click(screen.getByRole('button', { name: /Write order-v1/i }));
    expect(screen.getAllByText(/lag queue: 1/i).length).toBe(3);
  });

  it('tracks Lamport and Vector clock concurrency', () => {
    render(<DsClocksLab />);
    fireEvent.click(screen.getByRole('button', { name: /\+ Local event on A/i }));
    fireEvent.click(screen.getByRole('button', { name: /\+ Local event on B/i }));
    expect(screen.getByText(/A vs B: concurrent/i)).toBeInTheDocument();
  });

  it('runs Raft election, command commit, and safety invariant badge', () => {
    render(<DsRaftElectionLab />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Elect' })[0]);
    expect(screen.getByText(/elected leader/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Append command/i }));
    expect(screen.getByText(/Safety invariant: PASS/i)).toBeInTheDocument();
  });

  it('rejects stale Client A write after Client B acquires fenced lease', () => {
    render(<DsLockFencingLab />);
    const acquires = screen.getAllByRole('button', { name: /Acquire lease/i });
    fireEvent.click(acquires[0]);
    fireEvent.click(screen.getByRole('button', { name: /Advance clock \+15s/i }));
    fireEvent.click(acquires[1]);
    fireEvent.click(screen.getByRole('button', { name: /Write B-balance=\$500/i }));
    fireEvent.click(screen.getByRole('button', { name: /Write A-balance=\$100/i }));
    expect(screen.getByText(/REJECTED stale write/i)).toBeInTheDocument();
    expect(screen.getByText('B-balance=$500')).toBeInTheDocument();
  });

  it('shows 2PC coordinator crash blocking and Saga compensation', () => {
    render(<DsTwoPcSagaLab />);
    fireEvent.click(screen.getByRole('button', { name: /Coordinator crash after PREPARE/i }));
    expect(screen.getByText('blocked_in_doubt')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Saga Workflow/i }));
    expect(screen.getByText(/Compensated \(reverse\): inventory -> order/i)).toBeInTheDocument();
  });

  it('compares retry strategies and delivery semantics', () => {
    render(<DsRetryDeliveryLogLab />);
    fireEvent.click(screen.getByRole('button', { name: 'full_jitter' }));
    expect(screen.getByText(/Full jitter spreads retries/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Delivery Semantics/i }));
    fireEvent.click(screen.getByRole('button', { name: 'at_least_once_idempotent' }));
    expect(screen.getByText(/Business effects: 1/i)).toBeInTheDocument();
  });
});
