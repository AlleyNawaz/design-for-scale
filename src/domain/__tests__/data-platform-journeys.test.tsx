import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DataPlatformView } from '@/components/data-platform/data-platform-view';

describe('data platform journeys', () => {
  it('opens the learning journey and a streaming lab', async () => {
    const user = userEvent.setup();
    render(
      <DataPlatformView
        onOpenLesson={() => undefined}
        onOpenLab={() => undefined}
        onOpenCase={() => undefined}
        onOpenStudio={() => undefined}
        onOpenSre={() => undefined}
        onOpenCurriculum={() => undefined}
        onOpenInterviews={() => undefined}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Data platform' })).toBeInTheDocument();
    expect(screen.getByText(/do not run Kafka, Spark, Flink/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Streaming' }));
    expect(screen.getByRole('heading', { name: 'Streaming simulator' })).toBeInTheDocument();
    expect(screen.getByText(/Educational simulation/i)).toBeInTheDocument();
  });

  it('labels the SQL evaluator and shows a warehouse explorer', async () => {
    const user = userEvent.setup();
    render(
      <DataPlatformView
        onOpenLesson={() => undefined}
        onOpenLab={() => undefined}
        onOpenCase={() => undefined}
        onOpenStudio={() => undefined}
        onOpenSre={() => undefined}
        onOpenCurriculum={() => undefined}
        onOpenInterviews={() => undefined}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'SQL' }));
    expect(screen.getByText(/not PostgreSQL and not a full SQLite engine/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Warehouse' }));
    expect(screen.getByRole('heading', { name: 'Warehouse schema explorer' })).toBeInTheDocument();
  });

  it('asks the learner to identify data quality problems before revealing findings', async () => {
    const user = userEvent.setup();
    render(
      <DataPlatformView
        onOpenLesson={() => undefined}
        onOpenLab={() => undefined}
        onOpenCase={() => undefined}
        onOpenStudio={() => undefined}
        onOpenSre={() => undefined}
        onOpenCurriculum={() => undefined}
        onOpenInterviews={() => undefined}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Quality' }));
    expect(screen.getByRole('heading', { name: 'Data quality laboratory' })).toBeInTheDocument();
    expect(screen.queryByText(/Findings:/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'completeness' }));
    await user.click(screen.getByRole('button', { name: 'uniqueness' }));
    await user.click(screen.getByRole('button', { name: 'validity' }));
    await user.click(screen.getByRole('button', { name: 'consistency' }));
    await user.click(screen.getByRole('button', { name: 'timeliness' }));
    await user.click(screen.getByRole('button', { name: 'referential_integrity' }));
    await user.click(screen.getByRole('button', { name: 'Check findings' }));
    expect(screen.getByText(/Findings:/)).toBeInTheDocument();
  });
});
