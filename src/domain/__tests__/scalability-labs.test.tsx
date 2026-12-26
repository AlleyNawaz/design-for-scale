import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CapacityTailLab } from '@/components/labs/capacity-tail-lab';
import { StampedeCdnLab } from '@/components/labs/stampede-cdn-lab';

describe('Step 09 Interactive Scalability Labs', () => {
  it('computes capacity, tail latency fan-out, and bottleneck ceiling updates', async () => {
    const user = userEvent.setup();
    render(<CapacityTailLab />);

    expect(screen.getByText(/46\.3 \/ 185\.2 RPS/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Tail Latency & Fan-Out/i }));
    expect(screen.getByText(/18\.2% chance overall slow/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Bottleneck Scaling Sim/i }));
    expect(screen.getByText(/Effective Ceiling: 500 RPS/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Upgrade DB \+500 RPS/i }));
    expect(screen.getByText(/Effective Ceiling: 1000 RPS/i)).toBeInTheDocument();
  });

  it('simulates cache stampede coalescing, CDN hits/purges, and queue shedding', async () => {
    const user = userEvent.setup();
    render(<StampedeCdnLab />);

    await user.click(screen.getByRole('button', { name: /Expire Key \+ Fire 200/i }));
    expect(screen.getByText('200 DB queries triggered')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Singleflight Coalescing/i }));
    await user.click(screen.getByRole('button', { name: /Expire Key \+ Fire 200/i }));
    expect(screen.getByText('1 DB queries triggered')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /CDN Edge & Purge/i }));
    await user.click(screen.getByRole('button', { name: /Request from EU PoP/i }));
    expect(screen.getByText(/EU PoP MISS/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Request from EU PoP/i }));
    expect(screen.getByText(/EU PoP HIT/i)).toBeInTheDocument();
  });
});
