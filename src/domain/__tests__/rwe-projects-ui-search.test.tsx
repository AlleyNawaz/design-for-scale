import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RealWorldProjectsView } from '@/components/curriculum/real-world-projects-view';
import {
  loadAllRweProjects,
  RWE_FLAGSHIP_STAGES_10,
  RWE_IMPLEMENTATION_LABS_24,
  RWE_QUESTIONS_96,
  RWE_RUBRIC_15,
  RWE_SCENARIOS_12,
} from '@/data/real-world-projects';
import { searchPlatform } from '@/domain/search';

describe('Step 22 Real-World Projects, Portfolio Builder & Assessment Engine', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('exposes exact asset counts with zero duplicate IDs', async () => {
    const projects = await loadAllRweProjects();
    expect(projects).toHaveLength(24);
    expect(new Set(projects.map((p) => p.id)).size).toBe(24);
    expect(RWE_IMPLEMENTATION_LABS_24).toHaveLength(24);
    expect(RWE_SCENARIOS_12).toHaveLength(12);
    expect(RWE_FLAGSHIP_STAGES_10).toHaveLength(10);
    expect(RWE_RUBRIC_15).toHaveLength(15);
    expect(RWE_QUESTIONS_96).toHaveLength(96);
  });

  it('indexes Step 22 projects, labs, and scenarios in searchPlatform', () => {
    expect(searchPlatform('E-Commerce Platform', 25).some((r) => r.id.startsWith('rwe'))).toBe(true);
    expect(searchPlatform('Duplicate Financial Transactions', 25).some((r) => r.id.startsWith('rwe'))).toBe(true);
  });

  it('supports scenario hidden hints, private-by-default portfolio creation, and URL validation', async () => {
    const user = userEvent.setup();
    render(<RealWorldProjectsView onOpenLesson={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Full-Stack E-Commerce Platform' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /Scenarios \(12\)/i }));
    expect(screen.queryByText(/Did cache keys expire together/i)).not.toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Show hints' })[0]);
    expect(screen.getByText(/Did cache keys expire together/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Portfolio Builder/i }));
    await user.type(screen.getByLabelText('Portfolio project title'), 'Local Ledger Demo');
    await user.type(screen.getByLabelText('Project summary'), 'Simulated double-entry accounting project.');
    await user.type(screen.getByLabelText('Repository URL'), 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: 'Save private draft' }));
    expect(screen.getByText(/must start with http/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Repository URL'));
    await user.type(screen.getByLabelText('Repository URL'), 'https://github.com/example/ledger');
    await user.click(screen.getByRole('button', { name: 'Save private draft' }));
    expect(screen.getByText('Local Ledger Demo')).toBeInTheDocument();
    expect(screen.getByText('private')).toBeInTheDocument();
    expect(screen.getByText(/Outcome metric omitted/i)).toBeInTheDocument();
  });
});
