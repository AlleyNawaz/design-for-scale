import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DatabaseEngineeringView } from '@/components/database-engineering/database-engineering-view';

function renderView() {
  render(
    <DatabaseEngineeringView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenData={() => undefined}
      onOpenSre={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
      onOpenPlayground={() => undefined}
    />,
  );
}

describe('Database engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Database engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not run PostgreSQL, MySQL, or a production database/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Plans' }));
    expect(screen.getByRole('heading', { name: 'Query plan lab' })).toBeInTheDocument();
    expect(screen.getByText(/Seq Scan/)).toBeInTheDocument();
  });

  it('runs SQL, inserts a B+ tree key, and reads a replica', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'SQL' }));
    await user.click(screen.getByRole('button', { name: 'Run educational SQL' }));
    expect(screen.getByText(/Result matches the expected rows/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Index' }));
    await user.click(screen.getByRole('button', { name: 'Insert key' }));
    expect(screen.getByText(/Inserted 40/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Replication' }));
    await user.click(screen.getByRole('button', { name: 'Write primary' }));
    expect(screen.getByText(/Stale: yes/)).toBeInTheDocument();
  });
});
