import clsx from 'clsx';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LAB_CATALOG } from '@/data/curriculum/paths';
import type { LabId } from '@/data/curriculum/types';
import { BTreeAcidLab } from './btree-acid-lab';
import { CachingLab } from './caching-lab';
import { LoadBalancingLab } from './load-balancing-lab';
import { MessageQueueLab } from './message-queue-lab';
import { NetworkingLab } from './networking-lab';
import { QuorumCapLab } from './quorum-cap-lab';

export function LabsView({
  activeLabId,
  onSelectLab,
  onOpenLesson,
}: {
  activeLabId: LabId;
  onSelectLab: (labId: LabId) => void;
  onOpenLesson: (lessonId: string) => void;
}) {
  const meta = LAB_CATALOG.find((l) => l.id === activeLabId) ?? LAB_CATALOG[0];

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
            Interactive visual learning labs
          </h1>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[68ch]">
            Break things safely. Adjust RTT, kill backend nodes, trigger cache stampedes, inject partitions, and watch message-queue lag evolve live.
          </p>
        </header>

        {/* Lab selector strip */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Interactive labs">
          {LAB_CATALOG.map((lab) => {
            const active = lab.id === meta.id;
            return (
              <button
                key={lab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectLab(lab.id)}
                className={clsx(
                  'pressable rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                )}
              >
                {lab.title}
              </button>
            );
          })}
        </div>

        {/* Active lab metadata header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">{meta.title}</h2>
              <Badge tone="neutral" className="capitalize">{meta.difficulty}</Badge>
              <span className="text-[11px] text-[var(--text-muted)]">{meta.domain}</span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{meta.summary}</p>
          </div>
          {meta.lessonId ? (
            <Button variant="secondary" size="sm" onClick={() => onOpenLesson(meta.lessonId!)} className="shrink-0">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Paired lesson</span>
              <ArrowRight className="h-3 w-3" />
            </Button>
          ) : null}
        </div>

        {/* Simulation surface */}
        <section className="min-w-0">
          {meta.id === 'networking' ? <NetworkingLab /> : null}
          {meta.id === 'load-balancing' ? <LoadBalancingLab /> : null}
          {meta.id === 'caching' ? <CachingLab /> : null}
          {meta.id === 'btree-acid' ? <BTreeAcidLab /> : null}
          {meta.id === 'quorum-cap' ? <QuorumCapLab /> : null}
          {meta.id === 'message-queue' ? <MessageQueueLab /> : null}
        </section>
      </div>
    </div>
  );
}
