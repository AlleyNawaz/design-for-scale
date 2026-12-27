# Step 55 Frontend Framework Architecture

## Module

The framework module covers component architecture, virtual trees, declarative rendering, reconciliation, lifecycle, state, props, context, hooks, reactive programming, signals, Server Components, hydration, partial hydration, streaming, Suspense concepts, framework routing, error boundaries, and code splitting.

The module compares React, Vue, Angular, and Svelte by the shared engineering questions: who owns state, when work runs, and what happens on the server. It does not teach framework APIs as isolated memorization.

## Architecture comparison laboratory

The comparison workbench describes four rendering styles:

- Client rendering ships a shell and builds the page in JavaScript.
- Server rendering sends HTML for the request. Hydration still needs client JavaScript.
- Static generation writes HTML at build time.
- Islands keep most of the page as static HTML and hydrate only interactive regions.

## Related work

The React module goes deeper on render, commit, effects, keys, and memoization. The state module classifies local, shared, server, URL, form, and derived state.

## Limits

The comparison laboratory returns teaching text. It does not compile a Vue, Angular, or Svelte application.
