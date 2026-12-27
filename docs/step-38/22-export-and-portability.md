# 22 Export and Portability

Supported exports:

- JSON, including workspace export versions 1 and 2
- Mermaid
- SVG
- Markdown architecture documentation

Import validates the blueprint schema, rejects files larger than 2 MB, and rejects unsafe markup. Unsupported components are not silently dropped; the import fails with a schema error.

PNG export is not implemented. SVG is the static image format.
