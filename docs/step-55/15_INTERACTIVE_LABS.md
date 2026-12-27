# Step 55 Interactive Labs

## Reuse

Step 55 reuses the specialized-route laboratory pattern. It does not add another simulation engine. Engines live in `src/domain/frontend-engineering/labs.ts`. The Frontend view renders them.

Every laboratory frame includes an objective, a scenario, interactive controls, expected outcome, failure scenario, reset, and this label:

Educational simulation. This laboratory does not run a real browser engine, measure Core Web Vitals, execute learner JavaScript on the host, or test a live website.

## Laboratories

1. HTML parsing explorer
2. CSS cascade and specificity calculator
3. Box model visualizer
4. Flexbox layout workbench
5. CSS Grid workbench
6. JavaScript execution context explorer
7. Call stack visualizer
8. Event loop simulator
9. Promise scheduling simulator
10. Closure and scope explorer
11. Garbage collection educational simulator
12. DOM construction explorer
13. CSSOM construction explorer
14. Browser rendering pipeline simulator
15. Reflow and repaint explorer
16. Browser networking lifecycle simulator
17. CORS decision simulator
18. HTTP caching workbench
19. React reconciliation explorer
20. Component state flow simulator
21. Frontend architecture comparison workbench
22. Bundle size analysis exercise
23. Core Web Vitals diagnostic workbench
24. JavaScript performance profiling exercise
25. Accessibility audit workbench
26. Service Worker lifecycle simulator
27. Cache strategy comparison
28. Frontend security threat explorer
29. Browser storage explorer
30. Web Worker communication simulator

## Progress

Completed laboratory ids are stored in `dfs-frontend-engineering-v1`. Unknown ids are dropped on load. Error-boundary reset clears that key.

## Tests

`src/domain/__tests__/frontend-engineering.test.ts` covers the engines. `src/domain/__tests__/frontend-engineering-journeys.test.tsx` opens the route, labels the simulations, checks the browser internals module, and resets parse, cascade, pipeline, Core Web Vitals, CORS, and worker laboratories. `npm run validate:frontendengineering` passed 2 files and 12 tests.

## Limits

The HTML parser is a subset. The Core Web Vitals laboratory classifies learner-supplied LCP, INP, and CLS numbers. Workers do not start real threads. Service workers are not registered. No laboratory measures a live website.
