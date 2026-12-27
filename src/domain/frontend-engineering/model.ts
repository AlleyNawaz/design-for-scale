export const FRONTEND_ENGINEERING_SIMULATION_LABEL =
  'Educational simulation. This laboratory does not run a real browser engine, measure Core Web Vitals, execute learner JavaScript on the host, or test a live website.';

export const FRONTEND_LABS = [
  { id: 'html-parse', title: 'HTML parsing explorer', section: 'Documents' },
  { id: 'css-cascade', title: 'CSS cascade and specificity', section: 'Documents' },
  { id: 'box-model', title: 'Box model visualizer', section: 'Documents' },
  { id: 'flexbox', title: 'Flexbox layout workbench', section: 'Layout' },
  { id: 'grid', title: 'CSS Grid workbench', section: 'Layout' },
  { id: 'js-context', title: 'JavaScript execution context', section: 'Runtime' },
  { id: 'call-stack', title: 'Call stack visualizer', section: 'Runtime' },
  { id: 'event-loop', title: 'Event loop simulator', section: 'Runtime' },
  { id: 'promise-schedule', title: 'Promise scheduling simulator', section: 'Runtime' },
  { id: 'closure-scope', title: 'Closure and scope explorer', section: 'Runtime' },
  { id: 'gc', title: 'Garbage collection simulator', section: 'Runtime' },
  { id: 'dom-build', title: 'DOM construction explorer', section: 'Browser' },
  { id: 'cssom-build', title: 'CSSOM construction explorer', section: 'Browser' },
  { id: 'render-pipeline', title: 'Browser rendering pipeline', section: 'Browser' },
  { id: 'reflow-repaint', title: 'Reflow and repaint explorer', section: 'Browser' },
  { id: 'network-lifecycle', title: 'Browser networking lifecycle', section: 'Network' },
  { id: 'cors', title: 'CORS decision simulator', section: 'Network' },
  { id: 'http-cache', title: 'HTTP caching workbench', section: 'Network' },
  { id: 'react-reconcile', title: 'React reconciliation explorer', section: 'Framework' },
  { id: 'state-flow', title: 'Component state flow', section: 'Framework' },
  { id: 'architecture-compare', title: 'Frontend architecture comparison', section: 'Framework' },
  { id: 'bundle-size', title: 'Bundle size analysis', section: 'Quality' },
  { id: 'cwv', title: 'Core Web Vitals diagnostic', section: 'Quality' },
  { id: 'js-profile', title: 'JavaScript performance profile', section: 'Quality' },
  { id: 'a11y-audit', title: 'Accessibility audit workbench', section: 'Quality' },
  { id: 'sw-lifecycle', title: 'Service Worker lifecycle', section: 'Platform' },
  { id: 'cache-strategy', title: 'Cache strategy comparison', section: 'Platform' },
  { id: 'security-threat', title: 'Frontend security threat explorer', section: 'Security' },
  { id: 'storage', title: 'Browser storage explorer', section: 'Security' },
  { id: 'worker-comm', title: 'Web Worker communication', section: 'Platform' },
] as const;

export type FrontendLabId = (typeof FRONTEND_LABS)[number]['id'];
