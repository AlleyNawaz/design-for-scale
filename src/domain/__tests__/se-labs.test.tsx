import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GitRefactoringLab } from '@/components/labs/git-refactoring-lab';
import { SolidPatternsLab } from '@/components/labs/solid-patterns-lab';

describe('Step 06 Interactive SE Labs', () => {
  it('validates SOLID evaluation, pattern filtering, and Clean/Hexagonal dependency checks', async () => {
    const user = userEvent.setup();
    render(<SolidPatternsLab />);

    // SOLID tab check
    await user.click(screen.getAllByRole('button', { name: 'SRP & DIP' })[0]);
    expect(screen.getByText(/Correct\./i)).toBeInTheDocument();

    // Design pattern filter tab
    await user.click(screen.getByRole('tab', { name: 'Design Pattern Explorer' }));
    await user.click(screen.getByRole('button', { name: 'Application' }));
    expect(screen.getByText('CQRS')).toBeInTheDocument();
    expect(screen.queryByText('Builder')).not.toBeInTheDocument();

    // Dependency checker tab
    await user.click(screen.getByRole('tab', { name: 'Dependency Rule Checker' }));
    const blockBtns = screen.getAllByRole('button', { name: 'Block' });
    await user.click(blockBtns[1]); // OrderEntity -> ExpressRequest (should block)
    expect(screen.getByText(/Correct\./i)).toBeInTheDocument();
  });

  it('runs Git merge/rebase simulation and code smell drills', async () => {
    const user = userEvent.setup();
    render(<GitRefactoringLab />);

    await user.click(screen.getByRole('button', { name: /branch \+ commit feature/i }));
    expect(screen.getByText(/Added commit c3 on feature/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /rebase feature onto main/i }));
    expect(screen.getByText(/Replayed feature commits onto main head/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Code Smell & Refactoring Drill/i }));
    await user.click(screen.getByRole('button', { name: 'Shotgun Surgery' }));
    expect(screen.getByText(/Correct\./i)).toBeInTheDocument();
  });
});
