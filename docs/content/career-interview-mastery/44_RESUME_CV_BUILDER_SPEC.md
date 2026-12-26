# 44 Private-by-Default Resume and CV Builder Specification

Schema: `ResumeDataSchema` (`src/domain/career-prep.ts`).
- Supports fact-only drafting and printable Markdown export (`exportResumeMarkdown`).
- **Honesty Note:** Binary PDF/DOCX file generation is not bundled; users can copy or print the generated Markdown to PDF via their browser.
- Deterministic validator (`validateResumeDraft`) checks for buzzwords, accidental secrets, and unmeasured claims without making false ATS pass guarantees.
