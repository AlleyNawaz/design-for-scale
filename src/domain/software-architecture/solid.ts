export type SolidPrinciple = 'SRP' | 'OCP' | 'LSP' | 'ISP' | 'DIP';

export interface SolidCase {
  id: string;
  title: string;
  snippet: string;
  violated: SolidPrinciple[];
  problem: string;
  refactor: string;
  after: string;
  dependencyChange: string;
}

export const SOLID_CASES: SolidCase[] = [
  {
    id: 'srp-order',
    title: 'Order placement also talks to tax, card, and email',
    snippet: 'class OrderService { place(order) { tax(); stripe.charge(); smtp.send(); } }',
    violated: ['SRP', 'DIP'],
    problem: 'Tax rules, card charging, and mail each change for a different reason. The class also constructs concrete clients.',
    refactor: 'Keep place() as the use case. Inject a tax port, a payment port, and a notifier port.',
    after: 'class PlaceOrder { constructor(tax, payments, mail) {} place(order) { const total = tax.quote(order); payments.charge(total); mail.receipt(order); } }',
    dependencyChange: 'The use case now depends on ports. Adapters depend inward on those ports.',
  },
  {
    id: 'ocp-pay',
    title: 'Every new payment method edits one switch',
    snippet: 'function pay(type, cents) { if (type === "card") card(cents); if (type === "bank") bank(cents); }',
    violated: ['OCP'],
    problem: 'A new regional provider forces an edit to the checkout function.',
    refactor: 'Register payment strategies behind one charge contract. Checkout selects a strategy and does not grow a switch.',
    after: 'function pay(strategy, cents) { return strategy.charge(cents); }',
    dependencyChange: 'Checkout depends on the strategy contract. New providers add a class and stay out of checkout.',
  },
  {
    id: 'lsp-readonly',
    title: 'A read-only store throws from save',
    snippet: 'class ReadOnlyRepo { save() { throw new Error("not supported"); } }',
    violated: ['LSP', 'ISP'],
    problem: 'Callers of the write contract expect save to succeed. A read-only client is also forced to see save.',
    refactor: 'Split reader and writer contracts. A read-only store implements only the reader.',
    after: 'interface UserReader { find(id); } interface UserWriter { save(user); }',
    dependencyChange: 'Read-only clients depend on UserReader. Writers depend on UserWriter.',
  },
  {
    id: 'isp-fat',
    title: 'A printer interface also faxes and scans',
    snippet: 'interface OfficeDevice { print(); fax(); scan(); } class BasicPrinter { fax() { throw new Error("no fax"); } }',
    violated: ['ISP', 'LSP'],
    problem: 'A basic printer cannot honor fax or scan, yet the fat interface requires them.',
    refactor: 'Publish print, fax, and scan as separate contracts.',
    after: 'interface Printer { print(); } interface Fax { fax(); }',
    dependencyChange: 'Print clients depend only on Printer.',
  },
  {
    id: 'dip-domain',
    title: 'A domain entity imports the HTTP request type',
    snippet: 'class Order { apply(req: ExpressRequest) { this.total = req.body.total; } }',
    violated: ['DIP'],
    problem: 'The inner rule now changes whenever the web framework changes.',
    refactor: 'The entity accepts a domain input. An adapter maps the HTTP request to that input.',
    after: 'class Order { apply(input: PlaceOrderInput) { this.total = input.total; } }',
    dependencyChange: 'The adapter depends on the domain. The domain does not depend on Express.',
  },
];

export function detectSolidViolations(caseId: string): SolidPrinciple[] {
  return SOLID_CASES.find((item) => item.id === caseId)?.violated ?? [];
}

export function scoreSolidChoice(caseId: string, chosen: string[]): { ok: boolean; expected: SolidPrinciple[]; missing: SolidPrinciple[]; extra: string[] } {
  const expected = detectSolidViolations(caseId);
  const chosenSet = new Set(chosen);
  const missing = expected.filter((item) => !chosenSet.has(item));
  const extra = chosen.filter((item) => !expected.includes(item as SolidPrinciple));
  return { ok: missing.length === 0 && extra.length === 0 && expected.length > 0, expected, missing, extra };
}

export function compareSolidDesign(caseId: string): { before: string; after: string; dependencyChange: string } | null {
  const item = SOLID_CASES.find((entry) => entry.id === caseId);
  if (!item) return null;
  return { before: item.snippet, after: item.after, dependencyChange: item.dependencyChange };
}

export interface SolidRefactorApproach {
  id: string;
  label: string;
  correct: boolean;
}

const SOLID_REFACTORS: Record<string, SolidRefactorApproach[]> = {
  'srp-order': [
    { id: 'ports', label: 'Inject tax, payment, and mail ports', correct: true },
    { id: 'more-methods', label: 'Add more methods to OrderService', correct: false },
  ],
  'ocp-pay': [
    { id: 'strategy', label: 'Register payment strategies behind one contract', correct: true },
    { id: 'longer-switch', label: 'Keep growing the payment switch', correct: false },
  ],
  'lsp-readonly': [
    { id: 'split-contracts', label: 'Split reader and writer contracts', correct: true },
    { id: 'throw-harder', label: 'Keep save and document the throw', correct: false },
  ],
  'isp-fat': [
    { id: 'focused-contracts', label: 'Publish print, fax, and scan as separate contracts', correct: true },
    { id: 'empty-methods', label: 'Leave empty fax and scan methods on the printer', correct: false },
  ],
  'dip-domain': [
    { id: 'domain-input', label: 'Accept a domain input and map HTTP in an adapter', correct: true },
    { id: 'import-framework', label: 'Keep the Express request type inside Order', correct: false },
  ],
};

export function listSolidApproaches(caseId: string): SolidRefactorApproach[] {
  return SOLID_REFACTORS[caseId] ?? [];
}

export function scoreSolidRefactor(caseId: string, approachId: string): { ok: boolean; reason: string } {
  const approaches = listSolidApproaches(caseId);
  const selected = approaches.find((item) => item.id === approachId);
  if (!selected) return { ok: false, reason: 'Select a refactoring approach for this case.' };
  if (!selected.correct) return { ok: false, reason: 'That approach keeps the original design problem.' };
  return { ok: true, reason: 'The selected refactoring matches the intended boundary change.' };
}
