import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HardwareEngineeringView } from '@/components/hardware-engineering/hardware-engineering-view';

function renderView() {
  render(
    <HardwareEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenLab={() => undefined}
      onOpenOs={() => undefined}
      onOpenLanguage={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('Hardware engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Computer architecture' })).toBeInTheDocument();
    expect(screen.getByText(/do not execute real machine code/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Logic' }));
    expect(screen.getByRole('heading', { name: 'Digital logic simulator' })).toBeInTheDocument();
    expect(screen.getByText(/Truth table/)).toBeInTheDocument();
  });

  it('steps the CPU, cache, and performance laboratories', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'CPU' }));
    expect(screen.getByRole('heading', { name: 'CPU instruction execution simulator' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Step CPU' }));
    expect(screen.getByText(/FETCH:/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Cache' }));
    expect(screen.getByRole('heading', { name: 'Cache simulator' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Run cache sequence' }));
    expect(screen.getByText(/Hit rate/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Performance' }));
    await user.click(screen.getByRole('button', { name: 'Calculate CPU time' }));
    expect(screen.getByText(/Calculated educational result/)).toBeInTheDocument();
  });
});
