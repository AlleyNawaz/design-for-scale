import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SecurityEngineeringView } from '@/components/security-engineering/security-engineering-view';

function renderView() {
  render(
    <SecurityEngineeringView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenSre={() => undefined}
      onOpenPlayground={() => undefined}
      onOpenCloud={() => undefined}
      onOpenAi={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('Security engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Security engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not scan hosts, exploit systems, or run a live security operations center/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Curriculum domains' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'AppSec' }));
    expect(screen.getByRole('heading', { name: 'Application security lab' })).toBeInTheDocument();
    expect(screen.getByText(/does not scan hosts, exploit systems, or run a live security operations center/i)).toBeInTheDocument();
  });

  it('lets a learner inspect an insecure authentication flow and a threat model', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Auth' }));
    expect(screen.getByRole('heading', { name: 'Authentication lab' })).toBeInTheDocument();
    expect(screen.getByText(/unsigned or unverified token must be rejected/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Threat model' }));
    expect(screen.getByRole('heading', { name: 'Threat modeling lab' })).toBeInTheDocument();
    expect(screen.getAllByText(/Risk: High/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/not a professional audit/i)).toBeInTheDocument();
  });

  it('labels synthetic operations events and keeps architecture review educational', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Operations' }));
    expect(screen.getByRole('heading', { name: 'Security operations lab' })).toBeInTheDocument();
    expect(screen.getByText(/These are not production logs/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Record incident summary' })).toBeDisabled();
    await user.click(screen.getByRole('tab', { name: 'Architecture' }));
    expect(screen.getByRole('heading', { name: 'Architecture security review' })).toBeInTheDocument();
    expect(screen.getByText(/not a professional security audit/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Standards' }));
    expect(screen.getByText(/OWASP Top 10 for LLM Applications \(2026\)/)).toBeInTheDocument();
  });
});
