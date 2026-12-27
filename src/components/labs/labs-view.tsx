import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { ArrowRight, Activity, BookOpen, Building2, CheckCircle2, Cpu, Database, FlaskConical, Search, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LAB_CATALOG } from '@/data/curriculum/paths';
import { AI_ML_LAB_SPECS } from '@/data/ai-ml/labs';
import { CYBER_LAB_SPECS } from '@/data/cybersecurity/labs';
import { DE_LAB_SPECS } from '@/data/data-engineering/labs';
import { EA_LAB_SPECS } from '@/data/enterprise-arch/labs';
import { SD_LAB_SPECS } from '@/data/system-design/labs';
import { SEARCH_IR_LAB_SPECS } from '@/data/search-ir/labs';
import { SRE_LAB_SPECS } from '@/data/sre/labs';
import { TESTING_LAB_SPECS } from '@/data/testing/labs';
import type { LabId } from '@/data/curriculum/types';
import { useLearning } from '@/state/learning-store';
import { AiMlLabsSuite } from './ai-ml-labs-suite';
import { AuthBrowserLab } from './auth-browser-lab';
import { BTreeAcidLab } from './btree-acid-lab';
import { CachingLab } from './caching-lab';
import { CapacityTailLab } from './capacity-tail-lab';
import { CidrTcpLab } from './cidr-tcp-lab';
import { CloudAzAutoscaleLab } from './cloud-az-autoscale-lab';
import { CloudDrMulticloudLab } from './cloud-dr-multicloud-lab';
import { CloudIamSecurityLab } from './cloud-iam-security-lab';
import { CloudIacFinopsLab } from './cloud-iac-finops-lab';
import { CloudStorageDbLab } from './cloud-storage-db-lab';
import { CloudVpcRoutingLab } from './cloud-vpc-routing-lab';
import { ConsistentHashingLab } from './consistent-hashing-lab';
import { CpuArchitectureLab } from './cpu-architecture-lab';
import { CyberLabsSuite } from './cyber-labs-suite';
import { DeLabsSuite } from './de-labs-suite';
import { DsClocksLab } from './ds-clocks-lab';
import { DsLockFencingLab } from './ds-lock-fencing-lab';
import { DsPartitionReplicationLab } from './ds-partition-replication-lab';
import { DsRaftElectionLab } from './ds-raft-election-lab';
import { DsRetryDeliveryLogLab } from './ds-retry-delivery-log-lab';
import { DsTwoPcSagaLab } from './ds-2pc-saga-lab';
import { DockerLayersCgroupsLab } from './docker-layers-cgroups-lab';
import { DsaHashingLab } from './dsa-hashing-lab';
import { EnterpriseArchLabsSuite } from './enterprise-arch-labs-suite';
import { EdaEcommerceFlowLab } from './eda-ecommerce-flow-lab';
import { EventSourcingCqrsLab } from './event-sourcing-cqrs-lab';
import { GitHistoryCicdLab } from './git-history-cicd-lab';
import { GitRefactoringLab } from './git-refactoring-lab';
import { HttpDnsLab } from './http-dns-lab';
import { IacAnsibleGitopsLab } from './iac-ansible-gitops-lab';
import { K8sOpsRbacLab } from './k8s-ops-rbac-lab';
import { KafkaPartitionsGroupsLab } from './kafka-partitions-groups-lab';
import { KafkaProducerReplicationLab } from './kafka-producer-replication-lab';
import { LinuxPermsSystemdLab } from './linux-perms-systemd-lab';
import { LoadBalancingLab } from './load-balancing-lab';
import { MessageQueueLab } from './message-queue-lab';
import { MqPubSubDlqLab } from './mq-pubsub-dlq-lab';
import { NetworkingLab } from './networking-lab';
import { OsSchedulingLab } from './os-scheduling-lab';
import { QuorumCapLab } from './quorum-cap-lab';
import { RateLimiterLab } from './rate-limiter-lab';
import { SearchIrLabsSuite } from './search-ir-labs-suite';
import { SdLabsSuite } from './sd-labs-suite';
import { SolidPatternsLab } from './solid-patterns-lab';
import { SqlMvccLab } from './sql-mvcc-lab';
import { SreLabsSuite } from './sre-labs-suite';
import { StampedeCdnLab } from './stampede-cdn-lab';
import { StorageShardingLab } from './storage-sharding-lab';
import { StreamWindowsOutboxLab } from './stream-windows-outbox-lab';
import { SupplyChainDoraLab } from './supply-chain-dora-lab';
import { TestingLabsSuite } from './testing-labs-suite';

export function LabsView({
  activeLabId,
  onSelectLab,
  onOpenLesson,
  initialTrack = 'core',
}: {
  activeLabId: LabId;
  onSelectLab: (labId: LabId) => void;
  onOpenLesson: (lessonId: string) => void;
  initialTrack?: 'core' | 'cyber' | 'sre' | 'de' | 'sir' | 'ai' | 'qa' | 'ea' | 'sd';
}) {
  const { completedLabs, toggleLabCompleted } = useLearning();
  const [track, setTrack] = useState<'core' | 'cyber' | 'sre' | 'de' | 'sir' | 'ai' | 'qa' | 'ea' | 'sd'>(initialTrack);
  useEffect(() => {
    setTrack(initialTrack);
  }, [initialTrack]);
  const meta = LAB_CATALOG.find((l) => l.id === activeLabId) ?? LAB_CATALOG[0];
  const isDone = completedLabs.includes(meta.id);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Interactive visual learning labs
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[68ch]">
              {LAB_CATALOG.length} core, {CYBER_LAB_SPECS.length} cyber, {SRE_LAB_SPECS.length} SRE, {DE_LAB_SPECS.length} data, {SEARCH_IR_LAB_SPECS.length} search, {AI_ML_LAB_SPECS.length} AI/ML, {TESTING_LAB_SPECS.length} testing, {EA_LAB_SPECS.length} arch, and {SD_LAB_SPECS.length} system design labs ({LAB_CATALOG.length + CYBER_LAB_SPECS.length + SRE_LAB_SPECS.length + DE_LAB_SPECS.length + SEARCH_IR_LAB_SPECS.length + AI_ML_LAB_SPECS.length + TESTING_LAB_SPECS.length + EA_LAB_SPECS.length + SD_LAB_SPECS.length} simulations total).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
            <Button size="sm" variant={track === 'core' ? 'primary' : 'secondary'} onClick={() => setTrack('core')}>
              Core ({LAB_CATALOG.length})
            </Button>
            <Button size="sm" variant={track === 'cyber' ? 'primary' : 'secondary'} onClick={() => setTrack('cyber')}>
              <Shield className="h-3.5 w-3.5" />
              <span>Cyber ({CYBER_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'sre' ? 'primary' : 'secondary'} onClick={() => setTrack('sre')}>
              <Activity className="h-3.5 w-3.5" />
              <span>SRE ({SRE_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'de' ? 'primary' : 'secondary'} onClick={() => setTrack('de')}>
              <Database className="h-3.5 w-3.5" />
              <span>Data ({DE_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'sir' ? 'primary' : 'secondary'} onClick={() => setTrack('sir')}>
              <Search className="h-3.5 w-3.5" />
              <span>Search ({SEARCH_IR_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'ai' ? 'primary' : 'secondary'} onClick={() => setTrack('ai')}>
              <Cpu className="h-3.5 w-3.5" />
              <span>AI/ML ({AI_ML_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'qa' ? 'primary' : 'secondary'} onClick={() => setTrack('qa')}>
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Testing ({TESTING_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'ea' ? 'primary' : 'secondary'} onClick={() => setTrack('ea')}>
              <Building2 className="h-3.5 w-3.5" />
              <span>Arch ({EA_LAB_SPECS.length})</span>
            </Button>
            <Button size="sm" variant={track === 'sd' ? 'primary' : 'secondary'} onClick={() => setTrack('sd')}>
              <span>Sys Design ({SD_LAB_SPECS.length})</span>
            </Button>
            <Badge tone="ok" className="font-mono-tabular">
              {completedLabs.length} / {LAB_CATALOG.length} core done
            </Badge>
          </div>
        </header>

        {track === 'cyber' ? (
          <CyberLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'sre' ? (
          <SreLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'de' ? (
          <DeLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'sir' ? (
          <SearchIrLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'ai' ? (
          <AiMlLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'qa' ? (
          <TestingLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'ea' ? (
          <EnterpriseArchLabsSuite onOpenLesson={onOpenLesson} />
        ) : track === 'sd' ? (
          <SdLabsSuite />
        ) : (
          <>
        {/* Lab selector strip */}
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Interactive labs">
          {LAB_CATALOG.map((lab) => {
            const active = lab.id === meta.id;
            const done = completedLabs.includes(lab.id);
            return (
              <button
                key={lab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectLab(lab.id)}
                className={clsx(
                  'pressable inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium cursor-pointer',
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                )}
              >
                {done ? <CheckCircle2 className="h-3 w-3 text-[var(--status-ok)] shrink-0" /> : null}
                <span>{lab.title}</span>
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
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant={isDone ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => toggleLabCompleted(meta.id)}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isDone ? 'Completed' : 'Mark lab done'}</span>
            </Button>
            {meta.lessonId ? (
              <Button variant="secondary" size="sm" onClick={() => onOpenLesson(meta.lessonId!)}>
                <BookOpen className="h-3.5 w-3.5" />
                <span>Paired lesson</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            ) : null}
          </div>
        </div>

        {/* Simulation surface */}
        <section className="min-w-0">
          {meta.id === 'cpu-architecture' ? <CpuArchitectureLab /> : null}
          {meta.id === 'os-scheduling' ? <OsSchedulingLab /> : null}
          {meta.id === 'dsa-hashing' ? <DsaHashingLab /> : null}
          {meta.id === 'cidr-tcp' ? <CidrTcpLab /> : null}
          {meta.id === 'networking' ? <NetworkingLab /> : null}
          {meta.id === 'load-balancing' ? <LoadBalancingLab /> : null}
          {meta.id === 'rate-limiter' ? <RateLimiterLab /> : null}
          {meta.id === 'caching' ? <CachingLab /> : null}
          {meta.id === 'btree-acid' ? <BTreeAcidLab /> : null}
          {meta.id === 'consistent-hashing' ? <ConsistentHashingLab /> : null}
          {meta.id === 'quorum-cap' ? <QuorumCapLab /> : null}
          {meta.id === 'message-queue' ? <MessageQueueLab /> : null}
          {meta.id === 'solid-patterns' ? <SolidPatternsLab /> : null}
          {meta.id === 'git-refactoring' ? <GitRefactoringLab /> : null}
          {meta.id === 'sql-mvcc-lab' ? <SqlMvccLab /> : null}
          {meta.id === 'storage-sharding-lab' ? <StorageShardingLab /> : null}
          {meta.id === 'http-dns-lab' ? <HttpDnsLab /> : null}
          {meta.id === 'auth-browser-lab' ? <AuthBrowserLab /> : null}
          {meta.id === 'capacity-tail-lab' ? <CapacityTailLab /> : null}
          {meta.id === 'stampede-cdn-lab' ? <StampedeCdnLab /> : null}
          {meta.id === 'ds-partition-replication' ? <DsPartitionReplicationLab /> : null}
          {meta.id === 'ds-clocks' ? <DsClocksLab /> : null}
          {meta.id === 'ds-raft-election' ? <DsRaftElectionLab /> : null}
          {meta.id === 'ds-lock-fencing' ? <DsLockFencingLab /> : null}
          {meta.id === 'ds-2pc-saga' ? <DsTwoPcSagaLab /> : null}
          {meta.id === 'ds-retry-delivery-log' ? <DsRetryDeliveryLogLab /> : null}
          {meta.id === 'mq-pubsub-dlq' ? <MqPubSubDlqLab /> : null}
          {meta.id === 'kafka-partitions-groups' ? <KafkaPartitionsGroupsLab /> : null}
          {meta.id === 'kafka-producer-replication' ? <KafkaProducerReplicationLab /> : null}
          {meta.id === 'eda-ecommerce-flow' ? <EdaEcommerceFlowLab /> : null}
          {meta.id === 'event-sourcing-cqrs' ? <EventSourcingCqrsLab /> : null}
          {meta.id === 'stream-windows-outbox' ? <StreamWindowsOutboxLab /> : null}
          {meta.id === 'cloud-vpc-routing' ? <CloudVpcRoutingLab /> : null}
          {meta.id === 'cloud-iam-security' ? <CloudIamSecurityLab /> : null}
          {meta.id === 'cloud-az-autoscale' ? <CloudAzAutoscaleLab /> : null}
          {meta.id === 'cloud-storage-db' ? <CloudStorageDbLab /> : null}
          {meta.id === 'cloud-iac-finops' ? <CloudIacFinopsLab /> : null}
          {meta.id === 'cloud-dr-multicloud' ? <CloudDrMulticloudLab /> : null}
          {meta.id === 'linux-perms-systemd' ? <LinuxPermsSystemdLab /> : null}
          {meta.id === 'git-history-cicd' ? <GitHistoryCicdLab /> : null}
          {meta.id === 'docker-layers-cgroups' ? <DockerLayersCgroupsLab /> : null}
          {meta.id === 'k8s-ops-rbac' ? <K8sOpsRbacLab /> : null}
          {meta.id === 'iac-ansible-gitops' ? <IacAnsibleGitopsLab /> : null}
          {meta.id === 'supply-chain-dora' ? <SupplyChainDoraLab /> : null}
        </section>
          </>
        )}
      </div>
    </div>
  );
}
