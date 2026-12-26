# 13 Import and Export

- Date: 2026-12-26

Supported formats:

- JSON workspace export with format `design-for-scale-knowledge`
- Markdown export of personal notes
- CSV export of revision cards with columns `id,prompt,answer,topic,format`

JSON import validates the format, strips HTML from text fields, rejects invalid reference URLs, skips duplicate IDs, and does not execute imported content.

Exports contain private workspace records from the current browser. Learners should treat the file as private.

CSV is an export format. JSON is the supported import format.
