# 30. Technical Accuracy Review

- Google SRE Workbook Ch. 5 multi-window burn rates verified: 14.4x (1h/5m, ~2% page), 6x (6h/30m, ~5% page), 3x (1d/2h, ~10% ticket), 1x (3d/6h, ~10% ticket).
- Availability math verified: 99.9% = 43.2 min/30d, 99.99% = 4.32 min/30d; serial multiplication and parallel independence verified in unit tests.
- Fan-out tail latency formula `1 - (1 - p)^k` verified in unit tests.
- Quorum formula `floor(N/2) + 1` verified.
- Public incident summaries (GitLab Jan 2017, Cloudflare Jul 2019, Google Cloud Jun 2019) cite official public sources without inventing private internal details.
