import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AuthBrowserLab } from '@/components/labs/auth-browser-lab';
import { HttpDnsLab } from '@/components/labs/http-dns-lab';

describe('Step 08 Interactive Networking, Web & Backend Labs', () => {
  it('builds HTTP requests, toggles DNS TTL cache, and explores OSI layers', async () => {
    const user = userEvent.setup();
    render(<HttpDnsLab />);

    await user.click(screen.getByRole('button', { name: 'POST' }));
    expect(screen.getByText('Not Idempotent')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Idempotency-Key/i }));
    expect(screen.getByText('Guarded Idempotent')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /DNS TTL Simulator/i }));
    await user.click(screen.getByRole('button', { name: /Warm Resolver Cache/i }));
    expect(screen.getByText(/HIT \(TTL remaining: 142s\)/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /OSI Encapsulation/i }));
    await user.click(screen.getByRole('button', { name: /L4 Transport/i }));
    expect(screen.getByText(/L4: Transport Layer/i)).toBeInTheDocument();
  });

  it('switches auth flows, browser render blocking mode, and API fault stages', async () => {
    const user = userEvent.setup();
    render(<AuthBrowserLab />);

    await user.click(screen.getByRole('button', { name: /HttpOnly Session Cookie/i }));
    expect(screen.getByText(/instant revocation/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Browser Rendering Pipeline/i }));
    await user.click(screen.getByRole('button', { name: /Blocking/i }));
    expect(screen.getByText(/PAUSE for sync JS/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /API Fault Lifecycle/i }));
    await user.click(screen.getByRole('button', { name: 'DB Outage' }));
    expect(screen.getByText('503 Service Unavailable')).toBeInTheDocument();
  });
});
