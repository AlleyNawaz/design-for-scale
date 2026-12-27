import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DistributedEngineeringView } from '@/components/distributed-engineering/distributed-engineering-view';

function renderView() {
  render(
    <DistributedEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenLab={() => undefined}
      onOpenDatabase={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenSre={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
      onOpenPlayground={() => undefined}
    />,
  );
}

describe('Distributed engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Distributed systems engineering' })).toBeInTheDocument();
    expect(screen.getAllByText(/not a real multi-node cluster/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Raft' }));
    expect(screen.getByRole('heading', { name: 'Raft consensus simulator' })).toBeInTheDocument();
  });

  it('steps Raft, CAP, and Paxos laboratories', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Raft' }));
    await user.click(screen.getByRole('button', { name: 'Start election on n1' }));
    await user.click(screen.getByRole('button', { name: 'Deliver queued messages' }));
    expect(screen.getByText(/n1 leader/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'CAP' }));
    expect(screen.getByText(/not a menu/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Paxos' }));
    expect(screen.getByText(/single-decree Basic Paxos/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Prepare n=1' }));
    await user.click(screen.getByRole('button', { name: 'Accept pay-10' }));
    expect(screen.getByText(/Chosen value: pay-10/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Failures' }));
    await user.click(screen.getByRole('button', { name: 'partition' }));
    expect(screen.getByText(/duplicate retries still need request ids/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Transactions' }));
    await user.click(screen.getByRole('button', { name: 'Run saga with payment failure' }));
    expect(screen.getByText(/Compensated: inventory, order/)).toBeInTheDocument();
  });
});
