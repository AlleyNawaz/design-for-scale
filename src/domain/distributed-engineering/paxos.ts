import { majorityOf } from './model';

/**
 * Single-decree Basic Paxos teaching model.
 * One value is chosen. This is not Multi-Paxos, not a production log, and not Byzantine Paxos.
 */

export interface PaxosAcceptor {
  id: string;
  promised: number;
  acceptedN: number | null;
  acceptedValue: string | null;
  alive: boolean;
}

export interface PaxosCluster {
  acceptors: PaxosAcceptor[];
  history: string[];
  chosen: string | null;
}

export interface PrepareResult {
  ok: boolean;
  promises: number;
  highestAcceptedN: number | null;
  highestAcceptedValue: string | null;
  note: string;
}

export function createPaxosCluster(count = 3): PaxosCluster {
  return {
    acceptors: Array.from({ length: count }, (_, index) => ({
      id: `a${index + 1}`,
      promised: 0,
      acceptedN: null,
      acceptedValue: null,
      alive: true,
    })),
    history: [`Basic Paxos cluster with ${count} acceptors.`],
    chosen: null,
  };
}

export function crashPaxosAcceptor(cluster: PaxosCluster, id: string): void {
  const acceptor = cluster.acceptors.find((item) => item.id === id);
  if (acceptor) {
    acceptor.alive = false;
    cluster.history.push(`${id} crashed.`);
  }
}

export function preparePaxos(cluster: PaxosCluster, proposal: number): PrepareResult {
  let promises = 0;
  let highestAcceptedN: number | null = null;
  let highestAcceptedValue: string | null = null;
  for (const acceptor of cluster.acceptors) {
    if (!acceptor.alive) continue;
    if (proposal > acceptor.promised) {
      acceptor.promised = proposal;
      promises += 1;
      if (acceptor.acceptedN !== null && (highestAcceptedN === null || acceptor.acceptedN > highestAcceptedN)) {
        highestAcceptedN = acceptor.acceptedN;
        highestAcceptedValue = acceptor.acceptedValue;
      }
    }
  }
  const need = majorityOf(cluster.acceptors.length);
  const ok = promises >= need;
  const note = ok
    ? `Prepare ${proposal} received ${promises} promises. Highest accepted value is ${highestAcceptedValue ?? 'none'}.`
    : `Prepare ${proposal} received ${promises} promises, below majority ${need}.`;
  cluster.history.push(note);
  return { ok, promises, highestAcceptedN, highestAcceptedValue, note };
}

export function acceptPaxos(cluster: PaxosCluster, proposal: number, value: string): { ok: boolean; accepted: number; note: string } {
  let accepted = 0;
  for (const acceptor of cluster.acceptors) {
    if (!acceptor.alive) continue;
    if (proposal >= acceptor.promised) {
      acceptor.promised = proposal;
      acceptor.acceptedN = proposal;
      acceptor.acceptedValue = value;
      accepted += 1;
    }
  }
  const need = majorityOf(cluster.acceptors.length);
  const ok = accepted >= need;
  if (ok) cluster.chosen = value;
  const note = ok
    ? `Accept ${proposal} for "${value}" reached ${accepted} acceptors. Learners may choose "${value}".`
    : `Accept ${proposal} for "${value}" reached ${accepted} acceptors, below majority ${need}.`;
  cluster.history.push(note);
  return { ok, accepted, note };
}

export function proposePaxos(cluster: PaxosCluster, proposal: number, value: string): { chosen: string | null; note: string } {
  const prepared = preparePaxos(cluster, proposal);
  if (!prepared.ok) return { chosen: cluster.chosen, note: prepared.note };
  const chosenValue = prepared.highestAcceptedValue ?? value;
  const accepted = acceptPaxos(cluster, proposal, chosenValue);
  return { chosen: accepted.ok ? chosenValue : cluster.chosen, note: `${prepared.note} ${accepted.note}` };
}

export function paxosSafety(cluster: PaxosCluster): { ok: boolean; note: string } {
  const values = new Set(
    cluster.acceptors.filter((acceptor) => acceptor.acceptedValue !== null).map((acceptor) => acceptor.acceptedValue),
  );
  if (cluster.chosen && values.size > 1) {
    const chosenCount = cluster.acceptors.filter((acceptor) => acceptor.acceptedValue === cluster.chosen).length;
    if (chosenCount < majorityOf(cluster.acceptors.length)) {
      return { ok: false, note: 'A chosen value is not held by a majority.' };
    }
  }
  return { ok: true, note: 'At most one value is chosen in this single-decree run when a majority accepted it.' };
}
