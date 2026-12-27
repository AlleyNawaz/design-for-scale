import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { NetworkingEngineeringView } from '@/components/networking-engineering/networking-engineering-view';

function renderView() {
  render(
    <NetworkingEngineeringView
      onOpenLesson={() => undefined}
      onOpenLab={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenSre={() => undefined}
      onOpenPlayground={() => undefined}
      onOpenCloud={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

describe('Networking engineering journeys', () => {
  it('opens the learning journey and labels simulations as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: 'Networking engineering' })).toBeInTheDocument();
    expect(screen.getByText(/do not send packets, query live DNS, or probe external hosts/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Addressing' }));
    expect(screen.getByRole('heading', { name: 'Subnetting and addressing lab' })).toBeInTheDocument();
    expect(screen.getByText('192.0.2.0')).toBeInTheDocument();
  });

  it('lets a learner trace a packet, resolve teaching DNS, and build an HTTP example', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Packet' }));
    expect(screen.getByRole('heading', { name: 'Packet journey simulator' })).toBeInTheDocument();
    expect(screen.getByText(/Educational simulation/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'DNS' }));
    expect(screen.getByText(/No query left this browser/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'HTTP' }));
    expect(screen.getByText(/No network request is sent/)).toBeInTheDocument();
    expect(screen.getByText(/GET \/health HTTP\/1.1/)).toBeInTheDocument();
    expect(screen.getAllByText(/GET \/health HTTP\/1.1/).length).toBeGreaterThan(0);
  });

  it('shows routing, TCP, troubleshooting, and synthetic telemetry sections', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Routing' }));
    expect(screen.getByRole('heading', { name: 'Routing and NAT lab' })).toBeInTheDocument();
    expect(screen.getAllByText(/10\.1\.0\.0\/16/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('tab', { name: 'TCP' }));
    expect(screen.getByText(/State: CLOSED/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Troubleshoot' }));
    expect(screen.getByText(/No command runs against an external target/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Observe' }));
    expect(screen.getByText(/synthetic teaching data/i)).toBeInTheDocument();
  });

  it('opens switching, routing workbench, TLS, and troubleshooting labs', async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole('tab', { name: 'Switch' }));
    expect(screen.getByRole('heading', { name: 'Ethernet switching simulator' })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Routing' }));
    expect(screen.getByRole('heading', { name: 'Routing workbench' })).toBeInTheDocument();
    expect(screen.getByText(/does not run a vendor router/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Secure' }));
    expect(screen.getByRole('heading', { name: 'TLS handshake explorer' })).toBeInTheDocument();
    expect(screen.getByText(/No private key is shown/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Troubleshoot' }));
    expect(screen.getByRole('heading', { name: 'Network troubleshooting scenarios' })).toBeInTheDocument();
    expect(screen.getByText(/not real packet captures/)).toBeInTheDocument();
  });
});
