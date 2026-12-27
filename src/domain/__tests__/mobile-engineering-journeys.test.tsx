import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MobileEngineeringView } from '@/components/mobile-engineering/mobile-engineering-view';

function renderView() {
  render(
    <MobileEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenTesting={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('mobile engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Mobile engineering' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not run a real device/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Offline' }));
    expect(screen.getByRole('heading', { name: 'Offline-first sync' })).toBeInTheDocument();
  });

  it('runs lifecycle, offline, storage, and release laboratories and resets them', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Lifecycle' }));
    await user.click(screen.getByRole('button', { name: 'launch' }));
    expect(screen.getByRole('status')).toHaveTextContent('foreground');
    await user.click(screen.getByRole('button', { name: 'Reset Lifecycle simulator' }));
    expect(screen.getByRole('status')).toHaveTextContent('not_running');

    await user.click(screen.getByRole('tab', { name: 'Offline' }));
    await user.click(screen.getByRole('button', { name: 'Go offline' }));
    await user.click(screen.getByRole('button', { name: 'Edit note' }));
    await user.click(screen.getByRole('button', { name: 'Sync' }));
    expect(screen.getByText(/device is offline/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remote edit' }));
    await user.click(screen.getByRole('button', { name: 'Reconnect' }));
    await user.click(screen.getByRole('button', { name: 'Sync' }));
    expect(screen.getByText(/edits diverged/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset Offline-first sync' }));
    expect(screen.getByText(/Local and remote notes match/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Security' }));
    expect(screen.getByRole('status')).toHaveTextContent(/token in preferences/i);
    await user.click(screen.getByRole('button', { name: 'keychain' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Keychain or Android Keystore/);

    await user.click(screen.getByRole('tab', { name: 'Release' }));
    await user.click(screen.getByRole('button', { name: 'Advance stage' }));
    expect(screen.getByRole('status')).toHaveTextContent('built');
    await user.click(screen.getByRole('button', { name: 'Reset Release pipeline' }));
    expect(screen.getByRole('status')).toHaveTextContent('source');
  });
});
