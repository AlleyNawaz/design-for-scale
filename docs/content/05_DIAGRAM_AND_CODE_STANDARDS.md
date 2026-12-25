# 05. Diagram and Code Standards

Project: Design for Scale
Phase: Step 04

---

## 1. Educational Diagram Standards

Diagrams exist to clarify structure, flow, memory, or state transitions that prose alone makes harder to picture. Decorative images are prohibited.

### Supported Structured Kinds (`StructuredDiagramKind`)
1. `flowchart`: directional steps, decisions, and pipelines.
2. `sequence`: ordered messages between sender, intermediary, and receiver.
3. `architecture`: layered components, trust boundaries, and data paths.
4. `memory`: contiguous cells, byte offsets, stack frames, heap references, and hash buckets.
5. `state`: states and guarded transitions (e.g., process states, circuit breaker).
6. `comparison`: side-by-side structural comparison table or layout.

*(For Entity Relationship diagrams and complex dependency graphs, continue documenting Mermaid source inside `docs/architecture/` and `docs/curriculum/`; install the lazy strict-mode Mermaid renderer in Milestone M2 before printing Mermaid diagrams inside UI pages.)*

### Mandatory Diagram Rules
- Clear concise labels (avoid dense paragraphs inside boxes).
- Explicit direction (`->`, numbered step order).
- Mandatory `caption` AND written `explanation` so screen readers and learners understand every component and arrow.
- Mobile readability: wrap diagrams inside `overflow-x-auto` containers with sensible minimum widths (`min-w-[520px]` to `min-w-[560px]`) so text never shrinks below readable legibility on 320px phones.
- Theme safety: use semantic CSS tokens (`--bg-surface`, `--bg-elevated`, `--text-primary`, `--border-subtle`, `--accent`, `--status-ok`, `--status-warn`, `--status-danger`).
- Security: render via React JSX elements only. Never inject untrusted HTML strings via `dangerouslySetInnerHTML`.

## 2. Code Example Standards

Every code block is teaching material:

1. **Declare `language` and `runtimeVersion`** (e.g., `javascript` / `Node.js 26`, `python` / `Python 3.9+`, `bash` / `POSIX sh`).
2. **State `dependencies`** explicitly (`None (standard library)` when zero external packages are needed).
3. **Explain key lines** via structured `explanation[]` bullets right underneath the block.
4. **Provide `expectedOutput`** matching what actually prints.
5. **Honesty rule (`executionVerified`):** Set `executionVerified: true` **only** after actually executing the exact snippet in that runtime. Leave `false` for pseudocode, multi-language sketches, or snippets requiring tools not installed locally.
6. **Show buggy contrasts where helpful** (`commonWrongCode` + why it fails) for traps like integer overflow, floating-point money math, shallow aliasing, off-by-one loops, and quadratic string concat.
7. **Include complexity** (`time`, `space`) for algorithm and data-structure examples.
8. **Avoid insecure patterns** (no SQL string concatenation, no hardcoded real secrets, no `eval`).
