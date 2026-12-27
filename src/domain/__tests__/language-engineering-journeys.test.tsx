import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LanguageEngineeringView } from '@/components/language-engineering/language-engineering-view';

function renderView() {
  render(
    <LanguageEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenOs={() => undefined}
      onOpenDatabase={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
      onOpenPlayground={() => undefined}
    />,
  );
}

describe('Language engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Language and compiler engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not run JavaScript, Python, or host commands/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Lex' }));
    expect(screen.getByRole('heading', { name: 'Lexer explorer' })).toBeInTheDocument();
    expect(screen.getByText(/No lexical errors/)).toBeInTheDocument();
  });

  it('parses a sample, runs the interpreter, and steps bytecode', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Parse' }));
    expect(screen.getByText(/Parse succeeded/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Interpret' }));
    await user.click(screen.getByRole('button', { name: 'Run educational interpreter' }));
    expect(screen.getByText(/Output: 1, 2/)).toBeInTheDocument();
    expect(screen.getAllByText(/Environment /).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('tab', { name: 'Bytecode' }));
    await user.click(screen.getByRole('button', { name: 'Load VM' }));
    await user.click(screen.getByRole('button', { name: 'Step instruction' }));
    expect(screen.getByText(/Last /)).toBeInTheDocument();
  });
});
