import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BackendEngineeringView } from '@/components/backend-engineering/backend-engineering-view';

function renderView() {
  render(
    <BackendEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenDatabase={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenTesting={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

function expectStatus(pattern: RegExp) {
  expect(screen.getAllByRole('status').some((node) => pattern.test(node.textContent ?? ''))).toBe(true);
}

describe('backend engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Backend engineering' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not connect to a real database/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Server runtime and execution models' }));
    expect(screen.getByRole('heading', { name: 'Server runtime and execution models' })).toBeInTheDocument();
    expect(screen.getByText(/A blocking CPU loop stalls every connection/i)).toBeInTheDocument();
  });

  it('runs lifecycle, middleware, JWT, pool, upload, tenant, and design laboratories and resets them', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Request' }));
    await user.click(screen.getByRole('button', { name: 'Advance lifecycle' }));
    expectStatus(/Stage tls-handshake/i);
    await user.click(screen.getByRole('button', { name: 'Reset HTTP request lifecycle simulator' }));
    expectStatus(/Stage tcp-connect/i);
    await user.click(screen.getByRole('button', { name: 'Oversized body' }));
    expectStatus(/Request body exceeded the size limit/i);
    await user.click(screen.getByRole('button', { name: 'Reset Backend middleware pipeline explorer' }));
    expectStatus(/reached the handler/i);

    await user.click(screen.getByRole('tab', { name: 'Security' }));
    await user.click(screen.getByRole('button', { name: 'Use alg none' }));
    expectStatus(/alg none is rejected/i);
    await user.click(screen.getByRole('button', { name: 'Reset JWT verification educational lab' }));
    expectStatus(/Subject user-1 is accepted/i);

    await user.click(screen.getByRole('tab', { name: 'Data' }));
    await user.click(screen.getByRole('button', { name: 'Check out' }));
    await user.click(screen.getByRole('button', { name: 'Check out' }));
    await user.click(screen.getByRole('button', { name: 'Check out' }));
    await user.click(screen.getByRole('button', { name: 'Check out' }));
    expectStatus(/wait queue is full/i);
    await user.click(screen.getByRole('button', { name: 'Reset Database connection pool simulator' }));
    expectStatus(/The teaching pool has two connections/i);

    await user.click(screen.getByRole('tab', { name: 'Storage' }));
    await user.click(screen.getByRole('button', { name: 'Use path filename' }));
    expectStatus(/filename looks like a path/i);
    await user.click(screen.getByRole('button', { name: 'Reset File upload architecture explorer' }));
    expectStatus(/passed size, MIME, and filename checks/i);

    await user.click(screen.getByRole('tab', { name: 'Tenancy' }));
    await user.click(screen.getByRole('button', { name: 'Drop tenant predicate' }));
    expectStatus(/Cross-tenant rows can leak/i);
    await user.click(screen.getByRole('button', { name: 'Reset Multi-tenant isolation workbench' }));
    expectStatus(/query is tenant-aware/i);

    await user.click(screen.getByRole('tab', { name: 'Design' }));
    await user.click(screen.getByRole('button', { name: 'Keep in-memory sessions' }));
    expectStatus(/Sticky in-memory session state/i);
    await user.click(screen.getByRole('button', { name: 'Reset Backend system design workbench' }));
    expectStatus(/acceptable-sketch/i);
  });
});
