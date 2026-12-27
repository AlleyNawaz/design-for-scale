import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

describe('SRE operations journeys', () => {
  it('opens the SRE operations area with labeled synthetic telemetry', async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    await user.click(within(nav).getByRole('button', { name: 'Engineering' }));
    await user.click(within(nav).getByRole('menuitem', { name: 'SRE Operations' }));
    expect(await screen.findByRole('heading', { name: 'SRE operations' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/Synthetic educational telemetry/i)).toBeInTheDocument();
    expect(screen.getByText(/no account sync/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dashboard' }));
    expect(await screen.findByRole('region', { name: 'Synthetic SRE dashboard' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Incidents' }));
    expect(screen.getByText(/Record a correct finding for every evidence stage/i)).toBeInTheDocument();
  });
});
