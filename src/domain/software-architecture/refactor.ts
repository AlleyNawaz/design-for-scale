import { analyzeDependencies, type DependencyGraph } from './deps';

export interface PoorAppModule {
  id: string;
  name: string;
  responsibilities: string[];
}

export const POOR_APP: { modules: PoorAppModule[]; graph: DependencyGraph } = {
  modules: [
    { id: 'ui', name: 'CheckoutPage', responsibilities: ['render cart', 'charge card', 'send email', 'write SQL'] },
    { id: 'orders', name: 'OrderHelper', responsibilities: ['save order', 'read billing tables'] },
    { id: 'billing', name: 'BillingHelper', responsibilities: ['charge card', 'update order status'] },
  ],
  graph: {
    modules: [
      { id: 'ui', name: 'CheckoutPage' },
      { id: 'orders', name: 'OrderHelper' },
      { id: 'billing', name: 'BillingHelper' },
    ],
    edges: [
      { from: 'ui', to: 'orders' },
      { from: 'orders', to: 'billing' },
      { from: 'billing', to: 'orders' },
    ],
  },
};

export const REFACTORED_APP: DependencyGraph = {
  modules: [
    { id: 'ui', name: 'CheckoutPage' },
    { id: 'app', name: 'PlaceOrder' },
    { id: 'orders', name: 'Orders' },
    { id: 'billing', name: 'Billing' },
  ],
  edges: [
    { from: 'ui', to: 'app' },
    { from: 'app', to: 'orders' },
    { from: 'app', to: 'billing' },
  ],
};

export function inspectPoorApp(): { problems: string[]; cycle: string[] | null } {
  const analysis = analyzeDependencies(POOR_APP.graph);
  return {
    problems: [
      'CheckoutPage mixes render, payment, mail, and SQL.',
      'OrderHelper reads billing tables.',
      'Orders and Billing depend on each other.',
    ],
    cycle: analysis.cycle,
  };
}

export function inspectRefactoredApp(): { cycle: string[] | null; boundaries: string[] } {
  return {
    cycle: analyzeDependencies(REFACTORED_APP).cycle,
    boundaries: ['UI calls PlaceOrder.', 'PlaceOrder calls Orders and Billing ports.', 'Orders and Billing do not import each other.'],
  };
}
