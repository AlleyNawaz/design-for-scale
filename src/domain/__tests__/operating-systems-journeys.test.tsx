import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { OperatingSystemsView } from '@/components/operating-systems/operating-systems-view';

function renderView() {
  render(
    <OperatingSystemsView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenSre={() => undefined}
      onOpenPlayground={() => undefined}
      onOpenCloud={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('Operating systems journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Operating systems engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not inspect or control the host operating system/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Schedule' }));
    expect(screen.getByRole('heading', { name: 'CPU scheduling laboratory' })).toBeInTheDocument();
    expect(screen.getByText(/Average waiting 2.67/)).toBeInTheDocument();
  });

  it('lets a learner create a process, translate an address, and read a sample diagnostic', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Process' }));
    await user.click(screen.getByRole('button', { name: 'Create process' }));
    expect(screen.getByText(/P1 parent none state ready/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Memory' }));
    expect(screen.getByText(/Physical address = 7 \* 4096 \+ 2687 = 31359/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Lookup VPN 3' }));
    expect(screen.getByText(/TLB miss for VPN 3/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Diagnose' }));
    expect(screen.getByText(/does not run shell commands or read the host machine/i)).toBeInTheDocument();
    expect(screen.getByText(/PID 812 worker/)).toBeInTheDocument();
  });

  it('shows concurrency, files, paths, and interview sections', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Concurrency' }));
    expect(screen.getByRole('heading', { name: 'Concurrency and deadlock laboratory' })).toBeInTheDocument();
    expect(screen.getByText(/not real parallel execution/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Files' }));
    expect(screen.getAllByText(/rw-r--r--/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('tab', { name: 'Paths' }));
    expect(screen.getByText('Operating Systems Fundamentals')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Interview' }));
    expect(screen.getByText('What happens when a program starts?')).toBeInTheDocument();
  });
});
