import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GameEngineeringView } from '@/components/game-engineering/game-engineering-view';

function renderView() {
  render(
    <GameEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenHardware={() => undefined}
      onOpenOs={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenAlgorithms={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenBackend={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

function expectStatus(pattern: RegExp) {
  expect(screen.getAllByRole('status').some((node) => pattern.test(node.textContent ?? ''))).toBe(true);
}

describe('game engineering journeys', () => {
  it('opens the learning journey and labels laboratories as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: /Game Development Engineering/ })).toBeInTheDocument();
    expect(screen.getAllByText(/does not run Unity/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Game loop and real-time execution' }));
    expect(screen.getByRole('heading', { name: 'Game loop and real-time execution' })).toBeInTheDocument();
    expect(screen.getByText(/A game rendering at 120 FPS does not necessarily simulate physics 120 times per second/i)).toBeInTheDocument();
  });

  it('runs loop, graphics, physics, AI, networking, and performance laboratories', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Loop' }));
    await user.click(screen.getByRole('button', { name: 'Run 60 FPS loop' }));
    expectStatus(/budget 16\.6667 ms/);
    await user.click(screen.getByRole('button', { name: 'Reset Game Loop Visualizer' }));

    await user.click(screen.getByRole('tab', { name: 'Graphics' }));
    await user.click(screen.getByRole('button', { name: 'Transform worked example' }));
    expectStatus(/\(3, 6\)/);
    await user.click(screen.getByRole('button', { name: 'Keep nearer 0.2' }));
    expectStatus(/kept 0\.2/);

    await user.click(screen.getByRole('tab', { name: 'Sim' }));
    await user.click(screen.getByRole('button', { name: 'Integrate worked example' }));
    expectStatus(/y 9\.996, v -0\.2/);
    await user.click(screen.getByRole('button', { name: 'Reject unstable dt' }));
    expectStatus(/timestep larger than 0\.05/);

    await user.click(screen.getByRole('tab', { name: 'AI' }));
    await user.click(screen.getByRole('button', { name: 'Path to 0,3' }));
    expectStatus(/cost 3/);

    await user.click(screen.getByRole('tab', { name: 'Net' }));
    await user.click(screen.getByRole('button', { name: 'Split 80 ms RTT' }));
    expectStatus(/one way 40 ms/);
    await user.click(screen.getByRole('button', { name: 'Rollback 4 frames' }));
    expectStatus(/rollback 4 frames/);

    await user.click(screen.getByRole('tab', { name: 'Online' }));
    await user.click(screen.getByRole('button', { name: 'Estimate 128000 bytes/s' }));
    expectStatus(/128000 bytes\/s/);
    await user.click(screen.getByRole('button', { name: 'Fit 32 players' }));
    expectStatus(/32 players/);

    await user.click(screen.getByRole('tab', { name: 'Perf' }));
    await user.click(screen.getByRole('button', { name: 'Budget 60 FPS' }));
    expectStatus(/remaining 4\.6667 ms/);
  });

  it('lets a learner change inputs and reject edge cases', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Loop' }));
    const fps = screen.getByLabelText('Game loop frame rate');
    await user.clear(fps);
    await user.type(fps, '120');
    await user.click(screen.getByRole('button', { name: 'Run game loop' }));
    expectStatus(/120 FPS, budget 8\.3333 ms/);
    await user.click(screen.getByRole('button', { name: 'Pause the loop' }));
    expectStatus(/paused/);

    await user.click(screen.getByRole('tab', { name: 'Engine' }));
    await user.click(screen.getByRole('button', { name: 'Count 6 movers' }));
    expectStatus(/6 movers/);
    await user.click(screen.getByRole('button', { name: 'Reject extra components' }));
    expectStatus(/cannot exceed/);

    await user.click(screen.getByRole('tab', { name: 'Graphics' }));
    await user.click(screen.getByRole('button', { name: 'Reject equal depth' }));
    expectStatus(/Equal depth fails/);
    await user.click(screen.getByRole('button', { name: 'Reject UV outside range' }));
    expectStatus(/outside 0 to 1/);

    await user.click(screen.getByRole('tab', { name: 'Sources' }));
    expect(screen.getByText(/Implemented laboratories: 38/)).toBeInTheDocument();
    expect(screen.getByText(/does not include bypass instructions/)).toBeInTheDocument();
  });
});
