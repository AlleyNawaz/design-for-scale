import { FileText, GitBranch, Scale, SlidersHorizontal } from 'lucide-react';
import type { WorkbenchView } from '@/state/workbench-store';

export const WORKBENCH_TABS: Array<{ id: WorkbenchView; label: string; icon: typeof GitBranch }> = [
  { id: 'topology', label: 'Topology', icon: GitBranch },
  { id: 'capacity', label: 'Capacity', icon: SlidersHorizontal },
  { id: 'tradeoffs', label: 'Trade-offs', icon: Scale },
  { id: 'spec', label: 'Spec', icon: FileText },
];
