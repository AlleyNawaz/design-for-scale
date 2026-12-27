# Step 55 Build Systems and Tooling

## Module

The build systems module covers bundlers, transpilers, compilers, Vite, Webpack, Rollup, esbuild, SWC, package managers, dependency resolution, lockfiles, tree shaking, source maps, development servers, hot module replacement, build optimization, monorepos, CI integration, and reproducible builds.

The module traces source to production assets: resolve, transform, bundle, and emit versioned files. This repository builds with Vite and TypeScript. The production output is a static SPA.

## Production module

The production module covers environment variables, static deployment, server rendering, client rendering, incremental rendering concepts, CDN architecture, asset versioning, cache invalidation, error handling, observability, source maps, release management, feature flags, rollback, incident investigation, compatibility, and production debugging.

Hashed assets can be cached for a long time. HTML must stay fresh enough to name the current hashes. A page that renders on a laptop is not production-ready.

## Laboratory

The bundle size analysis exercise uses teaching module sizes. It can drop an unused chart module from the shipped total. That total is a teaching fixture. It is not the Vite production bundle of this repository.

## Limits

The course does not add Webpack, Rollup configuration changes, or a new package manager. The Step 55 production build is recorded separately in the validation report.
