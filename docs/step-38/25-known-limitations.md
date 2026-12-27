# 25 Known Limitations

- Simulations are deterministic educational models. They are not production infrastructure, packet captures, PostgreSQL, Kafka, or Raft.
- Saved designs are browser-local in `dfs-workbench-v1`. There is no account ownership check and no cross-device sync.
- PNG export is not implemented. SVG is the static image export.
- The request simulator follows one primary branch. It does not draw a full parallel distributed trace.
- The latency panel illustrates a parallel critical path from the first two hops of the current trace.
- Cache, database, queue, and resilience domain models expose more controls than the current Simulate forms. The cache panel currently runs cache-aside with LRU.
- Standalone labs were preserved. They are linked as references and were not all rewritten to read the canvas.
- The component library maps 25 teaching types onto the original 12 canvas kinds. Container, Kubernetes, virtual machine, serverless, service mesh, and data warehouse are not distinct canvas types.
- Groups are stored as component group ids. The canvas does not draw group boxes.
- Five studio projects have starter architectures. Other studio readers show the Playground button and return without a design when no starter exists.
- Four case studies have dedicated teaching topologies. Other cases fall back to the hypothetical URL shortener preset. That fallback is not the case architecture.
- Case and studio reference topologies are simplified teaching presets. They are not confidential company architectures.
- Existing preset edges are validated as findings rather than rewritten.
- Related lessons open from validation findings. The library panel does not yet list those lesson links.
- Live browser, real-device, and screen-reader QA were not run in this environment.
- Step 38 was not pushed or deployed.
- Step 39 was not started.
