import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MathematicsEngineeringView } from '@/components/mathematics-engineering/mathematics-engineering-view';

function renderView() {
  render(
    <MathematicsEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenAlgorithms={() => undefined}
      onOpenLanguage={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

function expectStatus(pattern: RegExp) {
  expect(screen.getAllByRole('status').some((node) => pattern.test(node.textContent ?? ''))).toBe(true);
}

describe('mathematics engineering journeys', () => {
  it('opens the learning journey and labels laboratories as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Mathematics and theoretical computer science' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not run a computer-algebra system/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Set theory and relations' }));
    expect(screen.getByRole('heading', { name: 'Set theory and relations' })).toBeInTheDocument();
    expect(screen.getByText(/A set is an unordered collection of distinct items/i)).toBeInTheDocument();
  });

  it('runs set, combinatorics, RSA, float, and reset laboratories', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Sets' }));
    await user.click(screen.getByRole('button', { name: 'Union' }));
    expectStatus(/\{a, b, c, d\}/);
    await user.click(screen.getByRole('button', { name: 'Reset Set theory visualizer' }));

    await user.click(screen.getByRole('tab', { name: 'Counting' }));
    await user.click(screen.getByRole('button', { name: 'C(10,3)' }));
    expectStatus(/^120/);

    await user.click(screen.getByRole('tab', { name: 'Crypto' }));
    await user.click(screen.getByRole('button', { name: 'Encrypt 65' }));
    expectStatus(/cipher 2790, recovered 65/);
    await user.click(screen.getByRole('button', { name: 'Reset RSA mathematics workbench' }));

    await user.click(screen.getByRole('tab', { name: 'Numerics' }));
    await user.click(screen.getByRole('button', { name: 'Add 0.1 and 0.2' }));
    expectStatus(/0\.30000000000000004/);
    await user.click(screen.getByRole('button', { name: 'Reject division by zero' }));
    expectStatus(/Division by zero is rejected/);
  });
});
