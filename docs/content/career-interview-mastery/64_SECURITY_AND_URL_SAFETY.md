# 64 Security and URL Safety Review

- Job posting URLs pass through `isSafeHttpUrl`, blocking `javascript:`, `data:`, and non-HTTP(S) schemes.
- `validateResumeDraft` flags common secret patterns (for example API key prefixes) before export.
- Coding practice avoids `eval`, `new Function`, and untrusted server execution.
- Zero `dangerouslySetInnerHTML` usage in `CareerPrepView`.
