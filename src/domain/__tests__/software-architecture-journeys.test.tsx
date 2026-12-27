import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SoftwareArchitectureView } from '@/components/software-architecture/software-architecture-view';

function renderView() {
  render(
    <SoftwareArchitectureView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenPlayground={() => undefined}
      onOpenDistributed={() => undefined}
      onOpenTesting={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('software architecture journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Software architecture' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not execute learner code/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'SOLID' }));
    expect(screen.getByRole('heading', { name: 'SOLID principles workbench' })).toBeInTheDocument();
  });

  it('runs pattern, dependency, clean, CQRS, and ADR laboratories', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Patterns' }));
    await user.click(screen.getByRole('button', { name: 'Adapter' }));
    expect(screen.getByRole('status')).toHaveTextContent('Adapter');
    await user.click(screen.getByRole('tab', { name: 'Dependencies' }));
    await user.click(screen.getByRole('button', { name: 'Add billing to API' }));
    expect(screen.getByRole('status')).toHaveTextContent('Cycle:');
    await user.click(screen.getByRole('tab', { name: 'Clean' }));
    await user.click(screen.getByRole('button', { name: 'From Domain' }));
    await user.click(screen.getByRole('button', { name: 'To Infrastructure' }));
    expect(screen.getByRole('status')).toHaveTextContent('Rejected');
    await user.click(screen.getByRole('tab', { name: 'UML' }));
    await user.click(screen.getByRole('button', { name: 'Broken reference' }));
    expect(screen.getByRole('status')).toHaveTextContent('missing element');
    await user.click(screen.getByRole('tab', { name: 'DDD' }));
    await user.click(screen.getByRole('button', { name: 'Cross context leak' }));
    expect(screen.getByRole('status')).toHaveTextContent('crosses a context boundary');
    await user.click(screen.getByRole('button', { name: 'Reset model' }));
    expect(screen.getByRole('status')).toHaveTextContent('keeps aggregate and context boundaries');
    await user.click(screen.getByRole('tab', { name: 'CQRS' }));
    await user.click(screen.getByRole('button', { name: 'Place order' }));
    expect(screen.getByRole('status')).toHaveTextContent('Placed');
    await user.click(screen.getByRole('button', { name: 'Clear projection' }));
    await user.click(screen.getByRole('button', { name: 'Rebuild projection' }));
    expect(screen.getByRole('status')).toHaveTextContent('rebuilt');
    await user.click(screen.getByRole('tab', { name: 'ADR' }));
    expect(screen.getByRole('status')).toHaveTextContent('Title is too short');
  });
});
