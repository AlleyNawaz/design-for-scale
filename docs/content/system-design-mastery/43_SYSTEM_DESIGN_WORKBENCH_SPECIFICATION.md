# System Design Workbench Extension Specification

Extends the existing `PlaygroundView` (`src/components/playground/playground-view.tsx`) without duplicating it: adds deterministic rule-based **Architecture Review** (`src/domain/sd-validator.ts`), expands `PRESET_BLUEPRINTS` from 5 to 19 rich blueprints via `src/domain/sd-templates-extra.ts`, and preserves `localStorage` persistence, Break It fault injectors, Capacity Estimator, Trade-offs/ADRs, and Spec Markdown export.
