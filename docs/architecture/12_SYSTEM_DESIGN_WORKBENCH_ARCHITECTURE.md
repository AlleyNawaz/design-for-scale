# 12. System Design Workbench Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Workbench Architecture

```mermaid
flowchart TB
  BP["Blueprint (Zod BlueprintSchema)"] --> Store["WorkbenchProvider (undo/restore snapshots)"]
  Store --> Canvas["TopologyView (SVG edges + pointer-drag nodes)"]
  Store --> List["Mobile List Editor (planned M2)"]
  Store --> Fault["Break It Fault Injectors (4x Spike, DB, Cache, AZ)"]
  Store --> Engine["Capacity & Topology Analyzer (src/domain/engine.ts)"]
  Engine --> Rubric["Case Study Rubric Evaluator (src/domain/evaluator.ts)"]
  Engine --> CapView["CapacityView (Recharts + formulas)"]
  Store --> ADR["TradeoffsView (Weighted Matrix + ADRs)"]
  Store --> Export["SpecView (Markdown RFC + JSON Import/Export)"]
```

*Explanation:* A single canonical `Blueprint` JSON document drives Topology, Capacity math, Bottleneck/SPOF analysis, Rubric grading, Trade-offs/ADRs, and Markdown spec export synchronously with zero duplicated state.

---

## 2. Canonical Blueprint Data Model (`src/domain/schema.ts`)

- Metadata: `id`, `name`, `summary`, `domain`, `targetSla`, `targetP95Ms`, `updatedAt`.
- `capacity`: `dau`, `requestsPerUserPerDay`, `readPercent`, `peakMultiplier`, `avgRequestKb`, `avgResponseKb`, `writeRecordKb`, `retentionYears`, `replicationFactor`, `cacheHitPercent`, `workingSetPercent`, `compressionRatio`.
- `nodes[]`: `id`, `kind` (`client | cdn | load_balancer | api_gateway | service | worker | cache | queue | database | replica | object_store | search`), `label`, `subtitle`, `x`, `y`, `replicas`, `maxRpsPerReplica`, `latencyMs`, `availability`, `multiAz`, `notes`.
- `edges[]`: `id`, `sourceId`, `targetId`, `label`, `protocol` (`HTTPS | gRPC | TCP | AMQP | SQL | S3`), `trafficShare`, `sync`.
- `decisions[]`: ADRs with `title`, `status`, `context`, `decision`, `consequences`, weighted `criteria[]`, and scored `options[]`.

## 3. Validation & Rule Engine

Configurable rules run live on every blueprint mutation:
- Single Point of Failure (`replicas < 2` or `!multiAz` on critical-path nodes).
- Capacity saturation (`assignedRps / (replicas * maxRpsPerReplica) > 85%` warning, `> 100%` danger).
- SLA gap (`compositeAvailabilityPct < targetSla`).
- Latency budget breach (`criticalPathLatencyMs > targetP95Ms`).
- Case-study rubrics (cache/CDN present, async queue decoupling, search index isolation, documented ADR).

**Honesty limit:** Explicitly label rule checks as *deterministic heuristic estimates*, never claiming exact cloud-bill prediction or exhaustive distributed-systems proof.

## 4. Persistence & Mobile Support

- Auto-saves to `localStorage` (`dfs-workbench-v1`) validated with Zod on load.
- Export/import single blueprints or full workspace JSON (`WorkspaceExportSchema`).
- Mobile (`< lg`): introduce a `Canvas | List` switch so phone users inspect, add, delete, connect, and fault-inject nodes cleanly with standard touch buttons.
- Future export addition: PNG/SVG diagram export rendered safely from clean serialized SVG.
