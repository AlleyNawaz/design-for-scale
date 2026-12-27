import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AlgorithmEngineeringView } from '@/components/algorithm-engineering/algorithm-engineering-view';

function renderView() {
  render(
    <AlgorithmEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenLab={() => undefined}
      onOpenDatabase={() => undefined}
      onOpenLanguage={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('Algorithm engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Algorithm engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not execute learner code or report measured benchmarks/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Sort' }));
    expect(screen.getByRole('heading', { name: 'Sorting visualizer' })).toBeInTheDocument();
    expect(screen.getByText(/Sorted result:/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Generate array' }));
    await user.click(screen.getByRole('button', { name: 'Play' }));
    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByText(/merge on the same input:/)).toBeInTheDocument();
  });

  it('runs graph, string, and theory laboratories with documented constraints', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Graphs' }));
    expect(screen.getByRole('heading', { name: 'Graph algorithm workbench' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'dijkstra' }));
    await user.click(screen.getByRole('button', { name: 'Toggle negative edge' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Dijkstra requires non-negative edge weights/);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    await user.clear(screen.getByLabelText('Graph edges'));
    await user.type(screen.getByLabelText('Graph edges'), '0-1:1, 1-2:2');
    expect(screen.getByText(/Edges: 0-1:1, 1-2:2/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Strings' }));
    expect(screen.getByText(/Match indexes: 0, 5/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next string step' }));
    await user.click(screen.getByRole('tab', { name: 'Structures' }));
    expect(screen.getByRole('heading', { name: 'Data structure explorer' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Search BST' }));
    expect(screen.getByText(/BST search 2: found/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'DP' }));
    expect(screen.getByText(/Top-down memoized value: 8/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next table row' }));
    await user.click(screen.getByRole('tab', { name: 'Theory' }));
    expect(screen.getByText(/P versus NP is unsolved/)).toBeInTheDocument();
    await user.click(screen.getByLabelText('b true'));
    expect(screen.getByText(/failed clause/)).toBeInTheDocument();
  });
});
