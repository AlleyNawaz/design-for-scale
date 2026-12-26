# 24. Technical Accuracy Review

Guardrails enforced:
- Little Law strictly aligns units (seconds with req/s).
- p99 explicitly noted NOT to equal max latency.
- Consistent hashing explicitly noted NOT to fix single hot-key traffic spikes.
- Active-Active explicitly distinguishes RTT/consistency cost vs simpler home-region pinning.
- Zero fabricated benchmarks or company infrastructure claims.
