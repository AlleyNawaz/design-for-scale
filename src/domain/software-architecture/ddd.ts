export type DddKind = 'entity' | 'value' | 'aggregate' | 'root' | 'event' | 'repository' | 'context';

export interface DddElement {
  id: string;
  kind: DddKind;
  name: string;
  contextId: string;
  aggregateId?: string;
}

export interface DddModel {
  contexts: Array<{ id: string; name: string }>;
  elements: DddElement[];
}

export const ORDER_DDD_SCENARIO: DddModel = {
  contexts: [
    { id: 'orders', name: 'Orders' },
    { id: 'inventory', name: 'Inventory' },
  ],
  elements: [
    { id: 'order', kind: 'root', name: 'Order', contextId: 'orders', aggregateId: 'order-agg' },
    { id: 'line', kind: 'entity', name: 'OrderLine', contextId: 'orders', aggregateId: 'order-agg' },
    { id: 'money', kind: 'value', name: 'Money', contextId: 'orders', aggregateId: 'order-agg' },
    { id: 'placed', kind: 'event', name: 'OrderPlaced', contextId: 'orders', aggregateId: 'order-agg' },
    { id: 'order-repo', kind: 'repository', name: 'OrderRepository', contextId: 'orders', aggregateId: 'order-agg' },
    { id: 'stock', kind: 'root', name: 'StockItem', contextId: 'inventory', aggregateId: 'stock-agg' },
  ],
};

export function validateDddModel(model: DddModel): { ok: boolean; issues: string[] } {
  const issues: string[] = [];
  const contextIds = new Set(model.contexts.map((item) => item.id));
  if (model.contexts.length < 1) issues.push('Name at least one bounded context.');
  const roots = model.elements.filter((item) => item.kind === 'root');
  if (roots.length < 1) issues.push('Name at least one aggregate root.');
  for (const element of model.elements) {
    if (!contextIds.has(element.contextId)) issues.push(`${element.name} is not inside a known context.`);
    if ((element.kind === 'entity' || element.kind === 'value' || element.kind === 'event' || element.kind === 'repository') && !element.aggregateId) {
      issues.push(`${element.name} needs an aggregate id.`);
    }
  }
  for (const root of roots) {
    const members = model.elements.filter((item) => item.aggregateId === root.aggregateId && item.kind !== 'root');
    if (members.some((item) => item.contextId !== root.contextId)) {
      issues.push(`Aggregate ${root.name} crosses a context boundary.`);
    }
  }
  const names = model.elements.map((item) => `${item.contextId}:${item.name}`);
  if (new Set(names).size !== names.length) issues.push('The same name is reused inside one context.');
  return { ok: issues.length === 0, issues };
}

export function addDddElement(model: DddModel, element: DddElement): DddModel {
  return { contexts: model.contexts, elements: [...model.elements, element] };
}
