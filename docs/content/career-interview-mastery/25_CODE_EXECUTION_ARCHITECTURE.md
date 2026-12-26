# 25 Code Execution Architecture Proposal

**Current Status:** Not implemented. `CareerPrepView` explicitly labels coding practice as **Non-Execution Mode**.

## Why No Naive Server Execution
Executing arbitrary user code inside the SPA host or an unisolated Node process introduces remote code execution, memory exhaustion, and secret exfiltration risks.

## Proposed Safe Future Architecture (M8+)
1. Separate stateless runner API behind strict authentication and rate limiting.
2. Ephemeral microVM / Firecracker or gVisor sandbox per run with zero egress networking.
3. Hard CPU, RAM, filesystem, PID, and wall-clock limits.
4. Read-only test harness mounted outside untrusted user code paths.
5. Deterministic structured JSON stdout/stderr truncation and audit logging.

Until this infrastructure exists, users can run the 12 verified local reference modules via `npm run test:examples`.
