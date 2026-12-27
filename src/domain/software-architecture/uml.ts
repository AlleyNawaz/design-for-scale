export type UmlKind = 'class' | 'sequence' | 'state' | 'component' | 'package';

export interface UmlNode {
  id: string;
  label: string;
}

export interface UmlEdge {
  from: string;
  to: string;
  label: string;
}

export interface UmlDiagram {
  kind: UmlKind;
  nodes: UmlNode[];
  edges: UmlEdge[];
}

export function validateUmlDiagram(diagram: UmlDiagram): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  if (diagram.nodes.length < 2) issues.push('A teaching diagram needs at least two named elements.');
  const ids = diagram.nodes.map((node) => node.id);
  if (new Set(ids).size !== ids.length) issues.push('Element ids must be unique.');
  for (const node of diagram.nodes) {
    if (!node.id.trim() || !node.label.trim()) issues.push('Every element needs an id and a label.');
  }
  const known = new Set(ids);
  for (const edge of diagram.edges) {
    if (!known.has(edge.from) || !known.has(edge.to)) issues.push(`Edge ${edge.from} to ${edge.to} points at a missing element.`);
    if (edge.from === edge.to && diagram.kind !== 'state') issues.push(`Self edge on ${edge.from} is only useful on a state diagram.`);
  }
  if (diagram.kind === 'sequence' && diagram.edges.length < 1) issues.push('A sequence diagram needs at least one message.');
  if (diagram.kind === 'state') {
    for (const edge of diagram.edges) {
      if (!edge.label.trim()) issues.push('A state transition needs an event label.');
    }
  }
  if (diagram.kind === 'package') {
    for (const edge of diagram.edges) {
      if (edge.label !== 'depends') issues.push('A package edge should be labeled depends.');
    }
  }
  return { ok: issues.length === 0, issues };
}

export function addUmlNode(diagram: UmlDiagram, node: UmlNode): UmlDiagram {
  return { ...diagram, nodes: [...diagram.nodes, node] };
}

export function addUmlEdge(diagram: UmlDiagram, edge: UmlEdge): UmlDiagram {
  return { ...diagram, edges: [...diagram.edges, edge] };
}

export const SAMPLE_UML: Record<UmlKind, UmlDiagram> = {
  class: {
    kind: 'class',
    nodes: [{ id: 'Order', label: 'Order' }, { id: 'OrderLine', label: 'OrderLine' }],
    edges: [{ from: 'Order', to: 'OrderLine', label: 'contains' }],
  },
  sequence: {
    kind: 'sequence',
    nodes: [{ id: 'Checkout', label: 'Checkout' }, { id: 'Payments', label: 'Payments' }],
    edges: [{ from: 'Checkout', to: 'Payments', label: 'charge' }],
  },
  state: {
    kind: 'state',
    nodes: [{ id: 'Draft', label: 'Draft' }, { id: 'Paid', label: 'Paid' }],
    edges: [{ from: 'Draft', to: 'Paid', label: 'pay' }],
  },
  component: {
    kind: 'component',
    nodes: [{ id: 'Api', label: 'API' }, { id: 'Orders', label: 'Orders' }],
    edges: [{ from: 'Api', to: 'Orders', label: 'uses' }],
  },
  package: {
    kind: 'package',
    nodes: [{ id: 'orders', label: 'orders' }, { id: 'billing', label: 'billing' }],
    edges: [{ from: 'orders', to: 'billing', label: 'depends' }],
  },
};
