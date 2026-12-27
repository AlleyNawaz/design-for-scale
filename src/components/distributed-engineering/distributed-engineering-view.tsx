import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DISTRIBUTED_CHALLENGES,
  DISTRIBUTED_COURSE_MODULES,
  DISTRIBUTED_INTERVIEW_PROMPTS,
  DISTRIBUTED_JOURNEY,
  DISTRIBUTED_LESSON_DEPTH,
  DISTRIBUTED_LESSON_LINKS,
  DISTRIBUTED_PATHS,
  DISTRIBUTED_REFERENCES,
  DISTRIBUTED_SIMULATION_LABEL,
  acceptPaxos,
  addClusterNode,
  catchUpReplica,
  clientWriteTeachRaft,
  clockSkewMs,
  clusterConnectivity,
  advanceLockClock,
  compareHashMovement,
  concurrentEvents,
  crashCoordinator,
  crashPaxosAcceptor,
  crashTeachRaft,
  createClockTrace,
  createCluster,
  createDistributedLock,
  createPaxosCluster,
  createReplicaSet,
  createTeachRaft,
  createTwoPc,
  deliverAllTeachRaft,
  deliverTeachRaft,
  deliveryUnderLoss,
  distributeKeys,
  emptyOrSet,
  finishTwoPc,
  gIncrement,
  gMerge,
  gValue,
  healCluster,
  healTeachRaft,
  localClockEvent,
  loadDistributedEngineeringProgress,
  masteryFromDistributedEngineering,
  orAdd,
  orHas,
  orMerge,
  orRemove,
  partitionCluster,
  partitionTeachRaft,
  pnDecrement,
  pnIncrement,
  pnValue,
  preparePaxos,
  prepareTwoPc,
  proposePaxos,
  quorumLatency,
  reactToFailure,
  readReplica,
  receiveClockMessage,
  removeClusterNode,
  recoverTeachRaft,
  resolveReplicaConflict,
  retryStorm,
  saveDistributedEngineeringProgress,
  sendClockMessage,
  sendClusterMessage,
  setClusterNodeState,
  simulateCapPacelc,
  simulateFanOut,
  staleHolderScenario,
  startTeachElection,
  summarizeSaga,
  takeLease,
  teachRaftSafety,
  tickPhysical,
  writeLockedResource,
  writeReplicaSet,
  type FailureKind,
  type GCounter,
  type OrSet,
  type DistributedEngineeringProgress,
} from '@/domain/distributed-engineering';

const SECTIONS = [
  'Learn',
  'Cluster',
  'Clocks',
  'CAP',
  'Raft',
  'Paxos',
  'Replication',
  'Hashing',
  'Transactions',
  'Locks',
  'CRDT',
  'Failures',
  'Performance',
  'Paths',
  'Interview',
  'Sources',
] as const;

type Section = (typeof SECTIONS)[number];

function markLab(progress: DistributedEngineeringProgress, id: string): DistributedEngineeringProgress {
  return progress.completedLabIds.includes(id)
    ? progress
    : { ...progress, completedLabIds: [...progress.completedLabIds, id] };
}

export function DistributedEngineeringView({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenLab,
  onOpenDatabase,
  onOpenNetwork,
  onOpenSre,
  onOpenNotes,
  onOpenCurriculum,
  onOpenInterviews,
  onOpenPlayground,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenLab: (labId: string) => void;
  onOpenDatabase: () => void;
  onOpenNetwork: () => void;
  onOpenSre: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenInterviews: () => void;
  onOpenPlayground: () => void;
}) {
  const [section, setSection] = useState<Section>('Learn');
  const [progress, setProgress] = useState<DistributedEngineeringProgress>(() => loadDistributedEngineeringProgress());
  const mastery = masteryFromDistributedEngineering(progress);

  const persist = (next: DistributedEngineeringProgress) => {
    setProgress(next);
    saveDistributedEngineeringProgress(next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-[-0.02em]">Distributed systems engineering</h1>
            <p className="mt-1 max-w-[75ch] text-sm text-[var(--text-secondary)]">
              Learn how machines coordinate, how data stays consistent, and how failures spread.
              {` ${DISTRIBUTED_SIMULATION_LABEL}`}
            </p>
          </div>
          <Badge tone="neutral">Local evidence {mastery.score}/{mastery.max} {mastery.label}</Badge>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Distributed systems sections">
          {SECTIONS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={section === item}
              onClick={() => setSection(item)}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                section === item
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4 text-sm">
          {section === 'Learn' ? (
            <LearnSection
              onOpenLesson={onOpenLesson}
              onOpenCase={onOpenCase}
              onOpenStudio={onOpenStudio}
              onOpenLab={onOpenLab}
              onOpenDatabase={onOpenDatabase}
              onOpenNetwork={onOpenNetwork}
              onOpenSre={onOpenSre}
              onOpenNotes={onOpenNotes}
              onOpenCurriculum={onOpenCurriculum}
              onOpenPlayground={onOpenPlayground}
            />
          ) : null}
          {section === 'Cluster' ? <ClusterSection onComplete={() => persist({ ...markLab(progress, 'cluster'), clusterCompleted: true })} /> : null}
          {section === 'Clocks' ? <ClocksSection onComplete={() => persist({ ...markLab(progress, 'clocks'), clocksCompleted: true })} /> : null}
          {section === 'CAP' ? <CapSection onComplete={() => persist({ ...markLab(progress, 'cap'), capCompleted: true })} /> : null}
          {section === 'Raft' ? <RaftSection onComplete={() => persist({ ...markLab(progress, 'raft'), raftCompleted: true })} /> : null}
          {section === 'Paxos' ? <PaxosSection onComplete={() => persist({ ...markLab(progress, 'paxos'), paxosCompleted: true })} /> : null}
          {section === 'Replication' ? <ReplicationSection onComplete={() => persist({ ...markLab(progress, 'replication'), replicationCompleted: true })} /> : null}
          {section === 'Hashing' ? <HashingSection onComplete={() => persist({ ...markLab(progress, 'hashing'), hashingCompleted: true })} /> : null}
          {section === 'Transactions' ? <TransactionsSection onComplete={() => persist({ ...markLab(progress, 'transactions'), transactionsCompleted: true })} /> : null}
          {section === 'Locks' ? <LocksSection onComplete={() => persist({ ...markLab(progress, 'locks'), locksCompleted: true })} /> : null}
          {section === 'CRDT' ? <CrdtSection onComplete={() => persist({ ...markLab(progress, 'crdt'), crdtCompleted: true })} /> : null}
          {section === 'Failures' ? <FailuresSection onComplete={() => persist({ ...markLab(progress, 'failures'), failuresCompleted: true })} /> : null}
          {section === 'Performance' ? <PerformanceSection onComplete={() => persist({ ...markLab(progress, 'performance'), performanceCompleted: true })} /> : null}
          {section === 'Paths' ? <PathsSection onOpenLesson={onOpenLesson} /> : null}
          {section === 'Interview' ? <InterviewSection onOpenInterviews={onOpenInterviews} /> : null}
          {section === 'Sources' ? <SourcesSection onOpenCase={onOpenCase} /> : null}
        </div>
      </div>
    </div>
  );
}

function LearnSection({
  onOpenLesson,
  onOpenCase,
  onOpenStudio,
  onOpenLab,
  onOpenDatabase,
  onOpenNetwork,
  onOpenSre,
  onOpenNotes,
  onOpenCurriculum,
  onOpenPlayground,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenCase: (caseId: string) => void;
  onOpenStudio: () => void;
  onOpenLab: (labId: string) => void;
  onOpenDatabase: () => void;
  onOpenNetwork: () => void;
  onOpenSre: () => void;
  onOpenNotes: () => void;
  onOpenCurriculum: () => void;
  onOpenPlayground: () => void;
}) {
  return (
    <>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Learning journey</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--text-secondary)]">
          {DISTRIBUTED_JOURNEY.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
        <p className="mt-3 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => onOpenLab('ds-raft-election')}>Open the existing Raft lab</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenLab('ds-clocks')}>Open the existing clocks lab</Button>
          <Button size="sm" variant="secondary" onClick={onOpenPlayground}>Open the architecture workbench</Button>
          <Button size="sm" variant="secondary" onClick={onOpenDatabase}>Open database engineering</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNetwork}>Open networking</Button>
          <Button size="sm" variant="secondary" onClick={onOpenSre}>Open SRE</Button>
          <Button size="sm" variant="secondary" onClick={onOpenStudio}>Open Project Studio</Button>
          <Button size="sm" variant="secondary" onClick={onOpenNotes}>Open notes</Button>
          <Button size="sm" variant="secondary" onClick={onOpenCurriculum}>Open curriculum</Button>
          <Button size="sm" variant="secondary" onClick={() => onOpenCase('ecs-dynamo-2007')}>Open the Dynamo case</Button>
        </div>
      </section>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <h2 className="text-base font-semibold">Published lessons reused</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {DISTRIBUTED_LESSON_LINKS.map((lesson) => (
            <Button key={lesson.id} size="sm" variant="secondary" onClick={() => onOpenLesson(lesson.id)}>
              {lesson.id}: {lesson.title}
            </Button>
          ))}
        </div>
      </section>
      {DISTRIBUTED_COURSE_MODULES.map((module) => {
        const depth = DISTRIBUTED_LESSON_DEPTH[module.id];
        return (
          <article key={module.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-base font-semibold">{module.title}</h2>
            <p className="mt-2 text-[var(--text-secondary)]">{module.simple}</p>
            <p className="mt-2">{module.technical}</p>
            <p className="mt-2 text-xs text-[var(--text-secondary)]">Objectives: {module.objectives.join(' ')}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Prerequisites: {module.prerequisites.join(', ')}</p>
            <ul className="mt-2 list-disc pl-5 text-xs text-[var(--text-secondary)]">
              {module.terms.map((term) => (
                <li key={term.term}><span className="font-medium text-[var(--text-primary)]">{term.term}.</span> {term.meaning}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs">Diagram: {module.diagram.join(' -> ')}</p>
            <p className="mt-1 text-xs">Example: {module.example}</p>
            <p className="mt-1 font-mono text-xs whitespace-pre-wrap">{module.code}</p>
            <p className="mt-1 text-xs">Use case: {module.useCase}</p>
            <p className="mt-1 text-xs">Steps: {module.steps.join(' ')}</p>
            <p className="mt-1 text-xs">Mistakes: {module.mistakes.join(' ')}</p>
            <p className="mt-1 text-xs">Exercise: {module.exercise}</p>
            <p className="mt-1 text-xs">Check: {module.assessment}</p>
            <p className="mt-1 text-xs">Interview: {module.interview}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Further reading: {module.reading}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">Connections: {module.connections}</p>
            {depth ? (
              <div className="mt-3 space-y-2 text-xs">
                <p><span className="font-medium">What problem exists?</span> {depth.problem}</p>
                <p><span className="font-medium">Why does it happen?</span> {depth.why}</p>
                <p><span className="font-medium">What mechanism addresses it?</span> {depth.mechanism}</p>
                <p><span className="font-medium">How does that mechanism work?</span> {depth.how}</p>
                <p><span className="font-medium">What assumptions does it make?</span> {depth.assumptions}</p>
                <p><span className="font-medium">What are its limitations?</span> {depth.limitations}</p>
                <p><span className="font-medium">What happens when it fails?</span> {depth.failure}</p>
                <p><span className="font-medium">What alternatives exist?</span> {depth.alternatives}</p>
                <p><span className="font-medium">When should an engineer use it?</span> {depth.when}</p>
              </div>
            ) : null}
          </article>
        );
      })}
    </>
  );
}

function ClusterSection({ onComplete }: { onComplete: () => void }) {
  const [cluster, setCluster] = useState(() => createCluster(3));
  const connectivity = clusterConnectivity(cluster);
  const refresh = (next: ReturnType<typeof createCluster>) => setCluster({ ...next, nodes: [...next.nodes], messages: [...next.messages], history: [...next.history] });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed cluster simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { refresh(addClusterNode(cluster)); onComplete(); }}>Add node</Button>
        <Button size="sm" variant="secondary" onClick={() => { refresh(removeClusterNode(cluster, cluster.nodes.at(-1)?.id ?? 'n1')); onComplete(); }}>Remove last node</Button>
        <Button size="sm" variant="secondary" onClick={() => { sendClusterMessage(cluster, 'n1', cluster.nodes[1]?.id ?? 'n1', 'ping'); refresh(cluster); onComplete(); }}>Send n1 to next</Button>
        <Button size="sm" variant="secondary" onClick={() => { refresh(setClusterNodeState(cluster, 'n2', 'slow')); onComplete(); }}>Slow n2</Button>
        <Button size="sm" variant="secondary" onClick={() => { refresh(setClusterNodeState(cluster, 'n2', 'crashed')); onComplete(); }}>Crash n2</Button>
        <Button size="sm" variant="secondary" onClick={() => { refresh(setClusterNodeState(cluster, 'n2', 'up')); onComplete(); }}>Restore n2</Button>
        <Button size="sm" variant="secondary" onClick={() => { refresh(partitionCluster(cluster, ['n1'], cluster.nodes.slice(1).map((node) => node.id))); onComplete(); }}>Partition n1</Button>
        <Button size="sm" variant="secondary" onClick={() => { refresh(healCluster(cluster)); onComplete(); }}>Heal partition</Button>
      </div>
      <p className="mt-3 text-xs">Partial failure: {connectivity.partialFailure ? 'yes' : 'no'}. Complete failure: {connectivity.completeFailure ? 'yes' : 'no'}. Partitioned: {connectivity.partitioned ? 'yes' : 'no'}.</p>
      <ul className="mt-2 text-xs">{cluster.nodes.map((node) => <li key={node.id}>{node.id}: {node.state}</li>)}</ul>
      <pre className="mt-2 max-h-40 overflow-auto text-xs">{cluster.history.slice(-8).join('\n')}</pre>
    </section>
  );
}

function ClocksSection({ onComplete }: { onComplete: () => void }) {
  const [trace, setTrace] = useState(() => createClockTrace());
  const lastTwo = trace.events.slice(-2);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed clock simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { const next = createClockTrace(); next.physical = trace.physical.map((clock) => ({ ...clock })); tickPhysical(next, 1000); next.events = [...trace.events]; next.lamport = { ...trace.lamport }; next.vector = { ...trace.vector }; setTrace({ ...next, pending: [...trace.pending] }); onComplete(); }}>Advance physical clocks</Button>
        <Button size="sm" variant="secondary" onClick={() => { localClockEvent(trace, 'A'); setTrace({ ...trace, events: [...trace.events] }); onComplete(); }}>Local event on A</Button>
        <Button size="sm" variant="secondary" onClick={() => { localClockEvent(trace, 'B'); setTrace({ ...trace, events: [...trace.events] }); onComplete(); }}>Local event on B</Button>
        <Button size="sm" variant="secondary" onClick={() => { localClockEvent(trace, 'C'); setTrace({ ...trace, events: [...trace.events] }); onComplete(); }}>Local event on C</Button>
        <Button size="sm" variant="secondary" onClick={() => { sendClockMessage(trace, 'A', 'B'); setTrace({ ...trace, events: [...trace.events], pending: [...trace.pending] }); onComplete(); }}>Send A to B</Button>
        <Button size="sm" variant="secondary" onClick={() => { receiveClockMessage(trace, 'B'); setTrace({ ...trace, events: [...trace.events], pending: [...trace.pending] }); onComplete(); }}>Receive on B</Button>
      </div>
      <p className="mt-3 text-xs">Clock skew: {clockSkewMs(trace)} ms. Physical clocks: {trace.physical.map((clock) => `${clock.id}=${clock.wallMs}`).join(', ')}</p>
      <ul className="mt-2 text-xs">{trace.events.slice(-6).map((event) => <li key={event.id}>{event.id} {event.nodeId} {event.kind} L={event.lamport} V={JSON.stringify(event.vector)}</li>)}</ul>
      {lastTwo.length === 2 ? <p className="mt-2 text-xs">Last two events concurrent: {concurrentEvents(lastTwo[0], lastTwo[1]) ? 'yes' : 'no'}</p> : null}
    </section>
  );
}

function CapSection({ onComplete }: { onComplete: () => void }) {
  const [nodes, setNodes] = useState(5);
  const [reachable, setReachable] = useState(2);
  const [writeQuorum, setWriteQuorum] = useState(3);
  const [readQuorum, setReadQuorum] = useState(3);
  const [partition, setPartition] = useState(false);
  const [linearizable, setLinearizable] = useState(true);
  const [available, setAvailable] = useState(false);
  const [lowLatency, setLowLatency] = useState(true);
  const result = simulateCapPacelc({
    nodes,
    partition,
    majorityReachable: partition ? reachable : nodes,
    writeQuorum,
    readQuorum,
    requireLinearizable: linearizable,
    preferAvailabilityDuringPartition: available,
    healthyPreferLowLatency: lowLatency,
  });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">CAP and PACELC simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{result.notATwoOfThreeChoice}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { setPartition((value) => !value); onComplete(); }}>{partition ? 'Heal partition' : 'Create partition'}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setNodes((value) => (value === 5 ? 3 : 5)); onComplete(); }}>Nodes: {nodes}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setReachable((value) => (value === 2 ? 3 : 2)); onComplete(); }}>Reachable during partition: {reachable}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setWriteQuorum((value) => (value === 3 ? 2 : 3)); onComplete(); }}>Write quorum: {writeQuorum}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setReadQuorum((value) => (value === 3 ? 2 : 3)); onComplete(); }}>Read quorum: {readQuorum}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setLinearizable((value) => !value); onComplete(); }}>Require linearizable: {linearizable ? 'yes' : 'no'}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setAvailable((value) => !value); onComplete(); }}>Prefer availability: {available ? 'yes' : 'no'}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setLowLatency((value) => !value); onComplete(); }}>Healthy low latency: {lowLatency ? 'yes' : 'no'}</Button>
      </div>
      <p className="mt-3 text-xs">{result.explanation}</p>
      <p className="mt-1 text-xs">Linearizable write possible: {result.canServeLinearizableWrite ? 'yes' : 'no'}. Available write possible: {result.canServeAvailableWrite ? 'yes' : 'no'}. Stale read possible: {result.staleReadPossible ? 'yes' : 'no'}.</p>
    </section>
  );
}

function RaftSection({ onComplete }: { onComplete: () => void }) {
  const [cluster, setCluster] = useState(() => createTeachRaft(5));
  const safety = teachRaftSafety(cluster);
  const bump = () => setCluster({ ...cluster, nodes: cluster.nodes.map((node) => ({ ...node, log: [...node.log] })), queue: [...cluster.queue], history: [...cluster.history] });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Raft consensus simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">Educational Raft with RequestVote, AppendEntries, log matching, and commit index. {DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { startTeachElection(cluster, 'n1'); bump(); onComplete(); }}>Start election on n1</Button>
        <Button size="sm" variant="secondary" onClick={() => { deliverTeachRaft(cluster); bump(); onComplete(); }}>Deliver one message</Button>
        <Button size="sm" variant="secondary" onClick={() => { deliverAllTeachRaft(cluster); bump(); onComplete(); }}>Deliver queued messages</Button>
        <Button size="sm" variant="secondary" onClick={() => { clientWriteTeachRaft(cluster, 'set x=1'); bump(); onComplete(); }}>Client write</Button>
        <Button size="sm" variant="secondary" onClick={() => { crashTeachRaft(cluster, 'n1'); bump(); onComplete(); }}>Crash n1</Button>
        <Button size="sm" variant="secondary" onClick={() => { recoverTeachRaft(cluster, 'n1'); bump(); onComplete(); }}>Recover n1</Button>
        <Button size="sm" variant="secondary" onClick={() => { partitionTeachRaft(cluster, ['n1', 'n2']); bump(); onComplete(); }}>Partition n1 and n2</Button>
        <Button size="sm" variant="secondary" onClick={() => { healTeachRaft(cluster); bump(); onComplete(); }}>Heal partition</Button>
        <Button size="sm" variant="ghost" onClick={() => setCluster(createTeachRaft(5))}>Reset</Button>
      </div>
      <p className="mt-2 text-xs">Queued messages: {cluster.queue.length}. Safety: {safety.ok ? 'pass' : safety.violation}</p>
      <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">{cluster.nodes.map((node) => <li key={node.id}>{node.id} {node.role} term {node.currentTerm} commit {node.commitIndex} log {node.log.length} {node.alive ? 'up' : 'down'} {node.group}</li>)}</ul>
      <pre className="mt-2 max-h-40 overflow-auto text-xs">{cluster.history.slice(-8).join('\n')}</pre>
    </section>
  );
}

function PaxosSection({ onComplete }: { onComplete: () => void }) {
  const [cluster, setCluster] = useState(() => createPaxosCluster(3));
  const bump = () => setCluster({ ...cluster, acceptors: cluster.acceptors.map((item) => ({ ...item })), history: [...cluster.history] });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Basic Paxos simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">This laboratory implements single-decree Basic Paxos. It is not Multi-Paxos and not Byzantine Paxos. {DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { preparePaxos(cluster, 1); bump(); onComplete(); }}>Prepare n=1</Button>
        <Button size="sm" variant="secondary" onClick={() => { acceptPaxos(cluster, 1, 'pay-10'); bump(); onComplete(); }}>Accept pay-10</Button>
        <Button size="sm" variant="secondary" onClick={() => { proposePaxos(cluster, 2, 'pay-20'); bump(); onComplete(); }}>Competing propose pay-20</Button>
        <Button size="sm" variant="secondary" onClick={() => { crashPaxosAcceptor(cluster, 'a3'); bump(); onComplete(); }}>Crash a3</Button>
        <Button size="sm" variant="ghost" onClick={() => setCluster(createPaxosCluster(3))}>Reset</Button>
      </div>
      <p className="mt-2 text-xs">Chosen value: {cluster.chosen ?? 'none'}</p>
      <ul className="mt-2 text-xs">{cluster.acceptors.map((acceptor) => <li key={acceptor.id}>{acceptor.id} promised {acceptor.promised} accepted {acceptor.acceptedValue ?? 'none'} {acceptor.alive ? 'up' : 'down'}</li>)}</ul>
    </section>
  );
}

function ReplicationSection({ onComplete }: { onComplete: () => void }) {
  const [replicas, setReplicas] = useState(() => createReplicaSet());
  const [conflict, setConflict] = useState('No conflict resolved yet.');
  const follower = readReplica(replicas, 'F1');
  const refresh = () => setReplicas(replicas.map((item) => ({ ...item, pendingOps: [...item.pendingOps] })));
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Replication simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { writeReplicaSet(replicas, 'balance-10', 'async', 10); refresh(); onComplete(); }}>Async write</Button>
        <Button size="sm" variant="secondary" onClick={() => { writeReplicaSet(replicas, 'balance-20', 'sync', 20); refresh(); onComplete(); }}>Sync write</Button>
        <Button size="sm" variant="secondary" onClick={() => { replicas[1].connected = false; refresh(); onComplete(); }}>Disconnect F1</Button>
        <Button size="sm" variant="secondary" onClick={() => { replicas[1].connected = true; catchUpReplica(replicas[1]); refresh(); onComplete(); }}>Catch up F1</Button>
        <Button size="sm" variant="secondary" onClick={() => { setConflict(`Highest version wins: ${resolveReplicaConflict({ value: 'cart-A', timestamp: 10, version: 1 }, { value: 'cart-B', timestamp: 12, version: 2 }, 'highest-version')}`); onComplete(); }}>Resolve concurrent cart writes</Button>
      </div>
      <p className="mt-2 text-xs">F1 read: {follower.value || 'empty'} version {follower.version}. Stale: {follower.stale ? 'yes' : 'no'}. Connected: {replicas[1].connected ? 'yes' : 'no'}.</p>
      <p className="mt-1 text-xs">{conflict}</p>
    </section>
  );
}

function HashingSection({ onComplete }: { onComplete: () => void }) {
  const keys = useMemo(() => Array.from({ length: 24 }, (_, index) => `user-${index}`), []);
  const [nodes, setNodes] = useState(['a', 'b', 'c']);
  const [virtualNodes, setVirtualNodes] = useState(4);
  const owned = distributeKeys(keys, nodes, virtualNodes);
  const moved = compareHashMovement(keys, ['a', 'b', 'c'], nodes, virtualNodes);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Consistent hashing simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { setNodes(['a', 'b', 'c', 'd']); onComplete(); }}>Add node d</Button>
        <Button size="sm" variant="secondary" onClick={() => { setNodes(['a', 'b', 'c']); onComplete(); }}>Remove node d</Button>
        <Button size="sm" variant="secondary" onClick={() => { setVirtualNodes((value) => (value === 4 ? 1 : 4)); onComplete(); }}>Virtual nodes: {virtualNodes}</Button>
      </div>
      <p className="mt-2 text-xs">Consistent remap {moved.consistentRemapPct}%. Modulo remap {moved.moduloRemapPct}%.</p>
      <ul className="mt-2 text-xs">{Object.entries(owned).map(([node, ownedKeys]) => <li key={node}>{node}: {ownedKeys.length} keys ({ownedKeys.slice(0, 3).join(', ') || 'none'})</li>)}</ul>
    </section>
  );
}

function TransactionsSection({ onComplete }: { onComplete: () => void }) {
  const [machine, setMachine] = useState(() => createTwoPc(['payment', 'inventory']));
  const [sagaNote, setSagaNote] = useState('No saga has run yet.');
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed transaction simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL} Rollback is not assumed after a coordinator crash.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { setMachine({ ...prepareTwoPc(createTwoPc(['payment', 'inventory']), { payment: 'YES', inventory: 'YES' }) }); onComplete(); }}>Prepare both yes</Button>
        <Button size="sm" variant="secondary" onClick={() => { setMachine({ ...crashCoordinator({ ...machine, participants: { ...machine.participants }, history: [...machine.history] }) }); onComplete(); }}>Crash coordinator</Button>
        <Button size="sm" variant="secondary" onClick={() => { setMachine({ ...finishTwoPc({ ...machine, participants: { ...machine.participants }, history: [...machine.history] }) }); onComplete(); }}>Finish or report uncertainty</Button>
        <Button size="sm" variant="secondary" onClick={() => { const saga = summarizeSaga('payment'); setSagaNote(`Saga status ${saga.status}. Compensated: ${saga.compensated.join(', ') || 'none'}.`); onComplete(); }}>Run saga with payment failure</Button>
      </div>
      <p className="mt-2 text-xs">Coordinator: {machine.coordinator}. Payment: {machine.participants.payment}. Inventory: {machine.participants.inventory}.</p>
      <p className="mt-1 text-xs">{sagaNote}</p>
      <pre className="mt-2 text-xs">{machine.history.join('\n')}</pre>
    </section>
  );
}

function LocksSection({ onComplete }: { onComplete: () => void }) {
  const [lock, setLock] = useState(() => createDistributedLock());
  const [tokenA, setTokenA] = useState<number | null>(null);
  const result = staleHolderScenario();
  const refresh = () => setLock({ ...lock, events: [...lock.events] });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed lock and lease simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { setTokenA(takeLease(lock, 'client-A', 10)); refresh(); onComplete(); }}>Client A takes lease</Button>
        <Button size="sm" variant="secondary" onClick={() => { advanceLockClock(lock, 12); refresh(); onComplete(); }}>Pause past expiry</Button>
        <Button size="sm" variant="secondary" onClick={() => { takeLease(lock, 'client-B', 10); refresh(); onComplete(); }}>Client B takes lease</Button>
        <Button size="sm" variant="secondary" onClick={() => { if (lock.holder) writeLockedResource(lock, lock.holder, lock.token, 'safe-B', true); refresh(); onComplete(); }}>B writes with fencing</Button>
        <Button size="sm" variant="secondary" onClick={() => { if (tokenA !== null) writeLockedResource(lock, 'client-A', tokenA, 'stale-A', true); refresh(); onComplete(); }}>A writes stale token</Button>
        <Button size="sm" variant="ghost" onClick={() => { setLock(createDistributedLock()); setTokenA(null); }}>Reset lock</Button>
      </div>
      <p className="mt-2 text-xs">Holder {lock.holder ?? 'none'}. Token {lock.token}. Storage {lock.storageValue}. Highest accepted token {lock.highestStorageToken}.</p>
      <p className="mt-1 text-xs">Fixed trace: fencing rejected stale write {result.fencedReject ? 'yes' : 'no'}. Without fencing the stale write overwrote storage: {result.unfencedOverwrite ? 'yes' : 'no'}.</p>
      <pre className="mt-2 max-h-32 overflow-auto text-xs">{lock.events.slice(-6).join('\n')}</pre>
    </section>
  );
}

function CrdtSection({ onComplete }: { onComplete: () => void }) {
  const [left, setLeft] = useState<GCounter>({});
  const [right, setRight] = useState<GCounter>({});
  const [pn, setPn] = useState({ plus: {}, minus: {} });
  const [orLeft, setOrLeft] = useState<OrSet>(emptyOrSet());
  const [orRight, setOrRight] = useState<OrSet>(emptyOrSet());
  const merged = gMerge(left, right);
  const mergedSet = orMerge(orLeft, orRight);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">CRDT simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => { setLeft(gIncrement(left, 'A')); onComplete(); }}>Replica A increments</Button>
        <Button size="sm" variant="secondary" onClick={() => { setRight(gIncrement(right, 'B')); onComplete(); }}>Replica B increments</Button>
        <Button size="sm" variant="secondary" onClick={() => { setPn(pnIncrement(pn, 'A')); onComplete(); }}>PN-Counter increment on A</Button>
        <Button size="sm" variant="secondary" onClick={() => { setPn(pnDecrement(pn, 'B')); onComplete(); }}>PN-Counter decrement on B</Button>
        <Button size="sm" variant="secondary" onClick={() => { setOrLeft(orAdd(orLeft, 'sku-1', 'A:1')); onComplete(); }}>A adds sku-1</Button>
        <Button size="sm" variant="secondary" onClick={() => { setOrLeft(orRemove(orLeft, 'sku-1')); onComplete(); }}>A removes observed sku-1</Button>
        <Button size="sm" variant="secondary" onClick={() => { setOrRight(orAdd(orRight, 'sku-1', 'B:1')); onComplete(); }}>B adds sku-1 concurrently</Button>
      </div>
      <p className="mt-2 text-xs">G-Counter merge value: {gValue(merged)}. A {gValue(left)}. B {gValue(right)}.</p>
      <p className="mt-1 text-xs">PN-Counter value: {pnValue(pn)}.</p>
      <p className="mt-1 text-xs">OR-Set contains sku-1 after merge: {orHas(mergedSet, 'sku-1') ? 'yes' : 'no'}.</p>
    </section>
  );
}

function FailuresSection({ onComplete }: { onComplete: () => void }) {
  const kinds: FailureKind[] = ['slow', 'crash', 'loss', 'duplicate', 'delay', 'reorder', 'partition', 'leader', 'lag'];
  const [kind, setKind] = useState<FailureKind>('loss');
  const lost = deliveryUnderLoss('at_most_once', true, false);
  const dup = deliveryUnderLoss('at_least_once', false, true);
  const once = deliveryUnderLoss('at_least_once_idempotent', false, true);
  const storm = retryStorm(20, 3, true);
  const reaction = reactToFailure(kind);
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed failure simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{DISTRIBUTED_SIMULATION_LABEL}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {kinds.map((item) => (
          <Button key={item} size="sm" variant={kind === item ? 'primary' : 'secondary'} onClick={() => { setKind(item); onComplete(); }}>{item}</Button>
        ))}
      </div>
      <p className="mt-2 text-xs">At most once: {reaction.atMostOnce}</p>
      <p className="mt-1 text-xs">At least once: {reaction.atLeastOnce}</p>
      <p className="mt-1 text-xs">Idempotent: {reaction.idempotent}</p>
      <p className="mt-2 text-xs">{lost.note}</p>
      <p className="mt-1 text-xs">{dup.note}</p>
      <p className="mt-1 text-xs">{once.note}</p>
      <p className="mt-1 text-xs">{storm.note}</p>
    </section>
  );
}

function PerformanceSection({ onComplete }: { onComplete: () => void }) {
  const fan = simulateFanOut({ downstream: 4, perCallSuccess: 0.99, perCallLatencyMs: [12, 15, 48, 14] });
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Distributed performance simulator</h2>
      <p className="mt-1 text-[var(--text-secondary)]">{fan.note}</p>
      <Button size="sm" onClick={onComplete}>Record the fan-out calculation</Button>
      <p className="mt-2 text-xs">All-success probability: {fan.successProbability}. Tail latency assumption: {fan.tailLatencyMs} ms. Amplification: {fan.amplification}.</p>
      <p className="mt-1 text-xs">Quorum wait for latencies 30, 10, 20 with quorum 2: {quorumLatency([30, 10, 20], 2)} ms.</p>
    </section>
  );
}

function PathsSection({ onOpenLesson }: { onOpenLesson: (lessonId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Learning paths</h2>
      <ul className="mt-2 space-y-2 text-xs">
        {DISTRIBUTED_PATHS.map((path) => (
          <li key={path.id}>
            <span className="font-medium">{path.title}.</span>{' '}
            {path.lessonIds.map((id) => (
              <Button key={id} size="sm" variant="secondary" onClick={() => onOpenLesson(id)}>{id}</Button>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

function InterviewSection({ onOpenInterviews }: { onOpenInterviews: () => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Interview prompts and design challenges</h2>
      <ul className="mt-2 list-disc pl-5 text-xs">{DISTRIBUTED_INTERVIEW_PROMPTS.map((prompt) => <li key={prompt}>{prompt}</li>)}</ul>
      <div className="mt-3 space-y-3">
        {DISTRIBUTED_CHALLENGES.map((challenge) => (
          <article key={challenge.id} className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] p-3 text-xs">
            <h3 className="font-semibold">{challenge.title}</h3>
            <p className="mt-1">Requirements: {challenge.requirements.join(' ')}</p>
            <p className="mt-1">Constraints: {challenge.constraints.join(' ')}</p>
            <p className="mt-1">Choices: {challenge.choices.join(' ')}</p>
            <p className="mt-1">Failures: {challenge.failures.join(' ')}</p>
            <p className="mt-1">Evaluation: {challenge.evaluation.join(' ')}</p>
            <p className="mt-1">Alternatives: {challenge.alternatives.join(' ')}</p>
          </article>
        ))}
      </div>
      <Button className="mt-3" size="sm" onClick={onOpenInterviews}>Open interview preparation</Button>
    </section>
  );
}

function SourcesSection({ onOpenCase }: { onOpenCase: (caseId: string) => void }) {
  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">Sources</h2>
      <ul className="mt-2 list-disc pl-5 text-xs">{DISTRIBUTED_REFERENCES.map((item) => <li key={item}>{item}</li>)}</ul>
      <Button className="mt-3" size="sm" variant="secondary" onClick={() => onOpenCase('ecs-kafka-partition-log')}>Open the Kafka case</Button>
    </section>
  );
}
