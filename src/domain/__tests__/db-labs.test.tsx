import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SqlMvccLab } from '@/components/labs/sql-mvcc-lab';
import { StorageShardingLab } from '@/components/labs/storage-sharding-lab';

describe('Step 07 Interactive Database Labs', () => {
  it('runs safe SQL presets, MVCC tuple updates + VACUUM, and query plan toggle', async () => {
    const user = userEvent.setup();
    render(<SqlMvccLab />);

    expect(screen.getByText('Bilal')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /MVCC & VACUUM Visualizer/i }));
    await user.click(screen.getByRole('button', { name: /Commit UPDATE/i }));
    expect(screen.getByText('125')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Run VACUUM Cleanup/i }));
    expect(screen.getByText(/reclaimed 1 dead tuple/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Query Plan Explorer/i }));
    await user.click(screen.getByRole('button', { name: /Add Composite Covering Index/i }));
    expect(screen.getByText(/Index-Only Scan/i)).toBeInTheDocument();
  });

  it('runs LSM flush/compaction, B+Tree leaf split, and shard skew switch', async () => {
    const user = userEvent.setup();
    render(<StorageShardingLab />);

    await user.click(screen.getByRole('button', { name: /Flush Memtable/i }));
    await user.click(screen.getByRole('button', { name: /DELETE a/i }));
    await user.click(screen.getByRole('button', { name: /Flush Memtable/i }));
    await user.click(screen.getByRole('button', { name: /Compact SSTables/i }));
    expect(screen.getByText(/reclaimed tombstones/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /B\+Tree Leaf Split Explorer/i }));
    await user.click(screen.getByRole('button', { name: /Insert key 40/i }));
    expect(screen.getByText('Leaf 2')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Shard Skew Simulator/i }));
    await user.click(screen.getByRole('button', { name: /Hash Sharding/i }));
    expect(screen.getByText(/spreads 30 monotonic keys evenly/i)).toBeInTheDocument();
  });
});
