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

async function openPlayground(user: ReturnType<typeof userEvent.setup>) {
  const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
  await user.click(within(nav).getByRole('button', { name: 'Studio' }));
  await user.click(within(nav).getByRole('menuitem', { name: /Architecture Workbench/i }));
}

describe('workbench journeys', () => {
  it('opens the Simulate tab on the existing Playground', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPlayground(user);
    expect(await screen.findByRole('region', { name: 'Architecture topology canvas' }, { timeout: 5000 })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Simulate' }));
    expect(await screen.findByRole('heading', { name: 'Architecture simulation' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/not production measurements/i)).toBeInTheDocument();
    expect(screen.getByText(/no account sync/i)).toBeInTheDocument();
  });

  it('keeps topology editing available from the list view', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPlayground(user);
    await screen.findByRole('region', { name: 'Architecture topology canvas' }, { timeout: 5000 });
    await user.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getByRole('heading', { name: 'Architecture list' })).toBeInTheDocument();
  });
});
