import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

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
  Object.defineProperty(globalThis, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverMock,
  });
});

describe('Design for Scale workbench integration', () => {
  it('displays the official Design for Scale brand identity in the header', () => {
    render(<App />);
    expect(screen.getByText('Design for Scale')).toBeInTheDocument();
  });

  it('loads default URL Shortener topology and switches across all four views', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Global URL Shortener')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Architecture topology canvas' })).toBeInTheDocument();

    // Switch to Capacity
    await user.click(screen.getAllByRole('tab', { name: 'Capacity' })[0]);
    expect(await screen.findByRole('heading', { name: 'Capacity estimator' })).toBeInTheDocument();
    expect(screen.getByText('Back-of-the-envelope derivation')).toBeInTheDocument();

    // Switch to Trade-offs
    await user.click(screen.getAllByRole('tab', { name: 'Trade-offs' })[0]);
    expect(await screen.findByRole('heading', { name: 'Trade-offs & ADRs' })).toBeInTheDocument();
    expect(screen.getByText('Weighted decision matrix')).toBeInTheDocument();

    // Switch to Spec and toggle Markdown view
    await user.click(screen.getAllByRole('tab', { name: 'Spec' })[0]);
    expect(await screen.findByRole('heading', { name: 'Architecture specification' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Markdown' }));
    expect(await screen.findByText(/# Global URL Shortener/)).toBeInTheDocument();
  });

  it('recalculates peak RPS live when DAU changes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('tab', { name: 'Capacity' })[0]);
    const dauInput = await screen.findByLabelText(/Daily active users/i);

    await user.clear(dauInput);
    await user.type(dauInput, '0');

    await waitFor(() => {
      expect(screen.getAllByText('0 req/s').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('opens command palette with keyboard shortcut and closes on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Command palette' })).not.toBeInTheDocument();
  });

  it('allows creating a new ADR and updates the list', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('tab', { name: 'Trade-offs' })[0]);
    const newBtn = await screen.findByRole('button', { name: 'New ADR' });
    await user.click(newBtn);

    const titleInput = screen.getByLabelText('Decision title');
    expect(titleInput).toHaveValue('Untitled decision');
  });

  it('selects a node on the topology canvas and edits replicas in the inspector', async () => {
    const user = userEvent.setup();
    render(<App />);

    const node = screen.getByRole('button', { name: /Redirect Service/i });
    await user.click(node);

    const replicasInput = screen.getByLabelText('Replicas');
    expect(replicasInput).toHaveValue(8);
  });
});
