# 09 Diagram Quality Audit

- Date: 2026-12-26
- Published diagrams: 149
- Lessons with at least one diagram: 135

## What was inspected

Diagram rendering was inspected in `src/components/curriculum/structured-diagram.tsx` and in sampled lessons:

- `LES-080` cache strategy comparison
- `LES-088` replication topology comparison
- `LES-062` isolation table and write-skew sequence
- `LES-071` TCP vs UDP vs QUIC comparison
- `LES-038` deadlock state diagram

## Findings

- Every published lesson has a diagram with a title, caption, explanation, and payload.
- Many diagrams are comparison tables. Those tables teach trade-offs and are readable when the wrapper allows horizontal scroll.
- Sequence diagrams exist for write skew and webhook verification.
- The renderer uses overflow scrolling, so wide tables do not have to shrink below readability.
- Tone is an extra visual cue. Labels and text remain present, so color is not the only signal.

## Changes in this milestone

No new diagrams were added merely to raise the count. Relationship and explanation work took priority over decorative visuals.

Sampled diagrams matched the lesson claims after the replication wording fix. The `LES-088` comparison table did not claim that sync waits for every follower.

## Remaining diagram work

- Advanced failure-mode lessons would benefit from process or sequence diagrams, not only tables.
- Mobile visual QA in a real browser was not available in this session.
- Diagram accessibility is structural: titles, captions, and table text exist. Screen-reader walkthroughs were not run in a browser.
