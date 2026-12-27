# Known Limitations

- Course modules are concise and do not replace published lessons.
- `dfs-lang-v1` is a small subset. It is not JavaScript, Python, or C.
- The bytecode VM supports named calls and does not support closures.
- The type checker covers number, string, bool, and function arity.
- Teaching IR is not SSA and is not LLVM IR.
- The optimizer implements folding, propagation, and unused-temp elimination only.
- The heap is a 16-unit teaching model.
- Concurrency uses fixed deterministic schedules.
- Studio starters are incomplete scaffolds.
- Account sync and a hosted learner backend remain blocked.
- Live browser, keyboard, screen-reader, and viewport QA was not run.
- No host compiler, JIT, or native executable is produced.
- Route progress is local and is not merged into dashboard mastery.
