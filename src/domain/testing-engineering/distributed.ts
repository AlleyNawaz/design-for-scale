export type DistFault = 'none' | 'node_failure' | 'delay' | 'partition' | 'duplicate' | 'timeout';

export interface DistNode {
  id: string;
  alive: boolean;
}

export interface DistLabState {
  nodes: DistNode[];
  partitioned: boolean;
  inbox: string[];
  applied: string[];
  retries: number;
  lastResult: string;
}

export function createDistLab(): DistLabState {
  return {
    nodes: [
      { id: 'api', alive: true },
      { id: 'worker', alive: true },
      { id: 'store', alive: true },
    ],
    partitioned: false,
    inbox: [],
    applied: [],
    retries: 0,
    lastResult: 'Cluster idle.',
  };
}

export function applyDistFault(state: DistLabState, fault: DistFault): DistLabState {
  const next = {
    ...state,
    nodes: state.nodes.map((node) => ({ ...node })),
    inbox: [...state.inbox],
    applied: [...state.applied],
  };
  if (fault === 'node_failure') {
    next.nodes = next.nodes.map((node) => (node.id === 'worker' ? { ...node, alive: false } : node));
    next.lastResult = 'Worker node failed. The API can still accept a request and must not invent completion.';
    return next;
  }
  if (fault === 'partition') {
    next.partitioned = true;
    next.lastResult = 'Network partition. The API cannot confirm the store write.';
    return next;
  }
  if (fault === 'delay') {
    next.lastResult = 'Message delayed. A timeout is an unknown outcome.';
    return next;
  }
  if (fault === 'timeout') {
    next.retries += 1;
    next.lastResult = 'Service timeout. Retry is allowed only with the same idempotency key.';
    return next;
  }
  if (fault === 'duplicate') {
    next.inbox.push('msg-1', 'msg-1');
    next.lastResult = 'Duplicate message queued.';
    return next;
  }
  next.lastResult = 'No fault injected.';
  return next;
}

export function processDistMessage(state: DistLabState, messageId: string): DistLabState {
  const next = {
    ...state,
    nodes: state.nodes.map((node) => ({ ...node })),
    inbox: [...state.inbox, messageId],
    applied: [...state.applied],
  };
  const worker = next.nodes.find((node) => node.id === 'worker');
  if (!worker?.alive) {
    next.lastResult = 'Worker is down. The message stays unprocessed.';
    return next;
  }
  if (next.partitioned) {
    next.lastResult = 'Partition blocks the store write. The outcome stays unknown.';
    return next;
  }
  if (next.applied.includes(messageId)) {
    next.lastResult = `Duplicate ${messageId} ignored by the idempotent consumer.`;
    return next;
  }
  next.applied.push(messageId);
  next.lastResult = `Applied ${messageId} once.`;
  return next;
}

export function recoverDistLab(state: DistLabState): DistLabState {
  return {
    ...state,
    nodes: state.nodes.map((node) => ({ ...node, alive: true })),
    partitioned: false,
    lastResult: 'Nodes recovered and the partition healed. Replay only unapplied messages.',
  };
}
