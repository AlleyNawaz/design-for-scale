# Step 55 React Engineering

## Module

The React module covers component architecture, JSX, rendering behavior, state updates, hooks, effects, reconciliation, keys, context, reducers, composition, custom hooks, concurrent rendering concepts, Suspense, error boundaries, server rendering, Server Components, hydration, performance, memoization, testing, and common architectural mistakes.

The module states that memoization helps only when a child is expensive and its props are actually stable. Derived values should be computed during render. Effects synchronize with an external system. An effect is the wrong tool for a value that can be computed during render.

## Laboratories

- React reconciliation explorer: compares keyed child lists and reports kept, added, removed, and moved keys.
- Component state flow simulator: shows local copies diverging across screens and names lifted, URL, and server ownership.

## Related projects and questions

Studio projects include a TypeScript task manager, a large-scale React architecture brief, and a complex state application. Question `lld-0031` explains stable keys. Question `wb-0039` explains hydration mismatch.

## Limits

The reconciliation laboratory diffs teaching key lists. It is not a React runtime. The web app itself is a React 19 client. That fact does not make the laboratory a React profiler.
