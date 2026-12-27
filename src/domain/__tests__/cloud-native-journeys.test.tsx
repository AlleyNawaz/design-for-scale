import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CloudNativeView } from '@/components/cloud-native/cloud-native-view';

function renderView() {
  render(
    <CloudNativeView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenSre={() => undefined}
      onOpenPlayground={() => undefined}
      onOpenPractices={() => undefined}
      onOpenDevelopers={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('Cloud native journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Cloud native engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not run Docker, Kubernetes, Terraform, or a cloud account/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Docker' }));
    expect(screen.getByRole('heading', { name: 'Docker engineering lab' })).toBeInTheDocument();
    expect(screen.getAllByText(/does not run Docker, Kubernetes, Terraform, or any cloud account/i).length).toBeGreaterThan(0);
  });

  it('runs the workload simulator and labels the cluster as not running', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Workloads' }));
    expect(screen.getByRole('heading', { name: 'Workload simulator' })).toBeInTheDocument();
    expect(screen.getByText(/No cluster is running/i)).toBeInTheDocument();
  });

  it('keeps troubleshooting resolution hidden until evidence is checked', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Troubleshoot' }));
    expect(screen.getByRole('heading', { name: 'Kubernetes troubleshooting lab' })).toBeInTheDocument();
    expect(screen.queryByText(/Resolution:/i)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('What should you inspect first?'), 'application logs and environment configuration');
    await user.click(screen.getByRole('button', { name: 'Check evidence' }));
    expect(screen.getByText(/Resolution:/i)).toBeInTheDocument();
  });
});
