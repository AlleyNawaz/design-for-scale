import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TestingEngineeringView } from '@/components/testing-engineering/testing-engineering-view';

function renderView() {
  render(
    <TestingEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenTestingLabs={() => undefined}
      onOpenDatabase={() => undefined}
      onOpenDistributed={() => undefined}
      onOpenSre={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('testing engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Software testing engineering' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not execute learner code/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Unit' }));
    expect(screen.getByRole('heading', { name: 'Unit testing playground' })).toBeInTheDocument();
  });

  it('runs design, API, mutation, and distributed laboratories', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Design' }));
    expect(screen.getByRole('status')).toHaveTextContent('Registration class:');
    await user.click(screen.getByRole('tab', { name: 'API' }));
    await user.click(screen.getByRole('button', { name: 'Blocked external URL' }));
    expect(screen.getByRole('status')).toHaveTextContent('400');
    await user.click(screen.getByRole('tab', { name: 'Mutation' }));
    await user.click(screen.getByRole('button', { name: 'Boundary suite' }));
    expect(screen.getByRole('status')).toHaveTextContent('Mutation score');
    await user.click(screen.getByRole('tab', { name: 'Distributed' }));
    await user.click(screen.getByRole('button', { name: 'Process msg-1' }));
    await user.click(screen.getByRole('button', { name: 'Process msg-1' }));
    expect(screen.getByRole('status')).toHaveTextContent('Duplicate msg-1 ignored');
  });
});
