# 08 Code Example Audit

- Date: 2026-12-26
- Published code examples: 135
- Marked `executionVerified: true` after Step 31: 129
- Marked `executionVerified: false`: 6

## Verification performed in this milestone

`LES-071` loopback UDP example was executed with Node.js 26.15.1:

```text
received datagram: ping-udp
```

The lesson title no longer claims verification independently of the flag. `executionVerified` is now `true`, and `expectedOutput` matches the printed line.

Previously verified examples were not all re-executed in this milestone. The 128 examples already marked verified remain marked verified from earlier work. Step 31 did not re-run those 128 snippets.

## Still unverified

| Lesson | Example | Reason |
| --- | --- | --- |
| LES-105 | Multi-stage non-root Dockerfile | Docker build was not run |
| LES-106 | Deployment YAML | Cluster apply was not run |
| LES-107 | Probe YAML | Cluster apply was not run |
| LES-072 | curl timing | Needs live network timing |
| LES-069 | DNS lookup commands | Needs live DNS |
| LES-052 | Git inspection commands | Not executed in this milestone |

These remain honestly unverified. Validation now warns on unverified examples and fails a title that claims verification while the flag is false.

## Safety notes from sampled examples

- `LES-086` HMAC example uses a test-only secret and constant-time comparison.
- `LES-115` AES-GCM example generates a fresh nonce and rejects tampering.
- `LES-062` SQL example uses a parameterized-style version check in a local SQLite script.
- No sampled security example stored a real production credential.

## Remaining code-example work

- Execute or relabel the six unverified examples after a real run.
- Re-run the previously verified set on the current Node, Python, and SQLite versions when preparing a release.
- Keep pseudocode and reference commands labeled as illustrative.
