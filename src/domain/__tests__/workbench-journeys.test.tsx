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

function getNavButton(name: string) {
  return within(screen.getByRole('navigation', { name: 'Primary navigation' })).getByRole('button', { name });
}

describe('workbench journeys', () => {
  it('opens the Simulate tab on the existing Playground', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(getNavButton('Playground'));
    expect(await screen.findByRole('region', { name: 'Architecture topology canvas' }, { timeout: 5000 })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Simulate' }));
    expect(await screen.findByRole('heading', { name: 'Architecture simulation' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/not production measurements/i)).toBeInTheDocument();
    expect(screen.getByText(/no account sync/i)).toBeInTheDocument();
  });

  it('keeps topology editing available from the list view', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(getNavButton('Playground'));
    await screen.findByRole('region', { name: 'Architecture topology canvas' }, { timeout: 5000 });
    await user.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getByRole('heading', { name: 'Architecture list' })).toBeInTheDocument();
  });
});
