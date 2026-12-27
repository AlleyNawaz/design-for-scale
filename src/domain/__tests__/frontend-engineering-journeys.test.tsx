import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { FrontendEngineeringView } from '@/components/frontend-engineering/frontend-engineering-view';

function renderView() {
  render(
    <FrontendEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenTesting={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('frontend engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Frontend engineering' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not run a real browser engine/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Browser internals and the rendering pipeline' }));
    expect(screen.getByRole('heading', { name: 'Browser internals and the rendering pipeline' })).toBeInTheDocument();
    expect(screen.getByText(/rasterized into bitmaps/i)).toBeInTheDocument();
  });

  it('runs parse, cascade, pipeline, CORS, and worker laboratories and resets them', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Documents' }));
    await user.click(screen.getByRole('button', { name: 'Use stray close tag' }));
    expect(screen.getByText(/Ignored stray close tag span/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset HTML parsing explorer' }));
    expect(screen.getByText(/Closed remaining p at end of input/i)).toBeInTheDocument();
    expect(screen.getByText(/#hero h1 wins/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Browser' }));
    await user.click(screen.getByRole('button', { name: 'Use broken markup' }));
    expect(screen.getByText(/Closed remaining/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset DOM construction explorer' }));
    expect(screen.getByText(/#text: Fresh/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Drop stylesheet' }));
    expect(screen.getByText(/Default style remains/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset CSSOM construction explorer' }));
    expect(screen.getByText(/\.note color:navy/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Advance pipeline' }));
    expect(screen.getByText(/Current stage: dom/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset Browser rendering pipeline' }));
    expect(screen.getByText(/Current stage: bytes/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Network' }));
    await user.click(screen.getByRole('button', { name: 'Use wildcard' }));
    expect(screen.getByText(/cannot use Access-Control-Allow-Origin/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset CORS decision simulator' }));
    expect(screen.getByText(/cross-origin read is allowed/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Quality' }));
    await user.click(screen.getByRole('button', { name: 'LCP 4200' }));
    await user.click(screen.getByRole('button', { name: 'INP 420' }));
    await user.click(screen.getByRole('button', { name: 'CLS 0.30' }));
    expect(screen.getByText(/LCP 4200 ms is poor/i)).toBeInTheDocument();
    expect(screen.getByText(/INP 420 ms is needs-improvement/i)).toBeInTheDocument();
    expect(screen.getByText(/CLS 0.3 is poor/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset Core Web Vitals diagnostic' }));
    expect(screen.getByText(/LCP 1800 ms is good/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Platform' }));
    await user.click(screen.getByRole('button', { name: 'Worker busy' }));
    expect(screen.getByText(/queued/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset Web Worker communication' }));
    expect(screen.getByText(/posted a result back/i)).toBeInTheDocument();
  });
});
