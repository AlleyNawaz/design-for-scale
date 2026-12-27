import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AiEngineeringView } from '@/components/ai-engineering/ai-engineering-view';

function renderView() {
  render(
    <AiEngineeringView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenSre={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('AI engineering journeys', () => {
  it('opens the learning journey and labels the tokenizer as approximate', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'AI engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not call a live model, vector database, or GPU/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tokens' }));
    expect(screen.getByRole('heading', { name: 'Tokenization and context budget' })).toBeInTheDocument();
    expect(screen.getByText(/not exact for any specific model tokenizer/i)).toBeInTheDocument();
  });

  it('runs the RAG simulator and labels retrieval as educational', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('button', { name: 'RAG' }));
    expect(screen.getByRole('heading', { name: 'RAG pipeline simulator' })).toBeInTheDocument();
    expect(screen.getByText(/No embedding model or LLM was called/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulated answer/i)).toBeInTheDocument();
  });

  it('keeps the agent simulator on allowlisted tools and stops without approval', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('button', { name: 'Agents' }));
    expect(screen.getByRole('heading', { name: 'Safe agent workflow simulator' })).toBeInTheDocument();
    await user.click(screen.getByLabelText('Require human approval'));
    expect(screen.getByText(/Stopped: approval/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Attempt blocked send_email tool' }));
    expect(screen.getByText(/not on the allowlist/i)).toBeInTheDocument();
  });
});
