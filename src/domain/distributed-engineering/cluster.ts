import { analyzePartitions } from '@/domain/ds-sim-engines';
import { clampInt } from './model';

export type ClusterNodeState = 'up' | 'slow' | 'crashed';

export interface ClusterNode {
  id: string;
  state: ClusterNodeState;
}

export interface ClusterMessage {
  id: string;
  from: string;
  to: string;
  payload: string;
  status: 'delivered' | 'dropped' | 'delayed';
}

export interface ClusterModel {
  nodes: ClusterNode[];
  blocked: Array<[string, string]>;
  messages: ClusterMessage[];
  nextMessage: number;
  history: string[];
}

export function createCluster(count = 3): ClusterModel {
  const size = clampInt(count, 1, 7);
  return {
    nodes: Array.from({ length: size }, (_, index) => ({ id: `n${index + 1}`, state: 'up' })),
    blocked: [],
    messages: [],
    nextMessage: 1,
    history: [`Cluster created with ${size} node(s).`],
  };
}

function nodeOf(cluster: ClusterModel, id: string): ClusterNode | undefined {
  return cluster.nodes.find((node) => node.id === id);
}

function linkBlocked(cluster: ClusterModel, from: string, to: string): boolean {
  return cluster.blocked.some(([a, b]) => (a === from && b === to) || (a === to && b === from));
}

export function addClusterNode(cluster: ClusterModel): ClusterModel {
  if (cluster.nodes.length >= 7) {
    cluster.history.push('Add rejected: the teaching cluster is bounded at 7 nodes.');
    return cluster;
  }
  const id = `n${cluster.nodes.length + 1}`;
  cluster.nodes.push({ id, state: 'up' });
  cluster.history.push(`Added ${id}.`);
  return cluster;
}

export function removeClusterNode(cluster: ClusterModel, id: string): ClusterModel {
  if (cluster.nodes.length <= 1) {
    cluster.history.push('Remove rejected: at least one node must remain.');
    return cluster;
  }
  cluster.nodes = cluster.nodes.filter((node) => node.id !== id);
  cluster.blocked = cluster.blocked.filter(([a, b]) => a !== id && b !== id);
  cluster.history.push(`Removed ${id}.`);
  return cluster;
}

export function setClusterNodeState(cluster: ClusterModel, id: string, state: ClusterNodeState): ClusterModel {
  const node = nodeOf(cluster, id);
  if (!node) {
    cluster.history.push(`Unknown node ${id}.`);
    return cluster;
  }
  node.state = state;
  cluster.history.push(`${id} is now ${state}.`);
  return cluster;
}

export function partitionCluster(cluster: ClusterModel, left: string[], right: string[]): ClusterModel {
  const blocked: Array<[string, string]> = [];
  for (const a of left) {
    for (const b of right) blocked.push([a, b]);
  }
  cluster.blocked = blocked;
  cluster.history.push(`Partitioned ${left.join(',')} from ${right.join(',')}.`);
  return cluster;
}

export function healCluster(cluster: ClusterModel): ClusterModel {
  cluster.blocked = [];
  cluster.history.push('Partition healed. All links restored.');
  return cluster;
}

export function sendClusterMessage(
  cluster: ClusterModel,
  from: string,
  to: string,
  payload: string,
  drop = false,
): ClusterMessage {
  const source = nodeOf(cluster, from);
  const target = nodeOf(cluster, to);
  let status: ClusterMessage['status'] = 'delivered';
  if (!source || !target || source.state === 'crashed' || target.state === 'crashed' || linkBlocked(cluster, from, to) || drop) {
    status = 'dropped';
  } else if (source.state === 'slow' || target.state === 'slow') {
    status = 'delayed';
  }
  const message: ClusterMessage = {
    id: `m${cluster.nextMessage}`,
    from,
    to,
    payload,
    status,
  };
  cluster.nextMessage += 1;
  cluster.messages.push(message);
  cluster.history.push(`${message.id} ${from}->${to} ${status}: ${payload}`);
  return message;
}

export function clusterConnectivity(cluster: ClusterModel) {
  const live = cluster.nodes.filter((node) => node.state !== 'crashed').map((node) => node.id);
  const analysis = analyzePartitions(
    live,
    cluster.blocked.filter(([a, b]) => live.includes(a) && live.includes(b)),
  );
  const crashed = cluster.nodes.filter((node) => node.state === 'crashed').map((node) => node.id);
  return {
    ...analysis,
    crashed,
    partialFailure: crashed.length > 0 && crashed.length < cluster.nodes.length,
    completeFailure: live.length === 0,
    partitioned: analysis.components.length > 1,
  };
}
