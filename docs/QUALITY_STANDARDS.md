# Content Quality Standards: Design for Scale

Date: 2026-12-25

Every lesson, interview question, answer, code snippet, and case study published inside Design for Scale must meet these rules.

---

## 1. Plain, Natural English

- Write for a capable student who may not have an advanced English vocabulary.
- Introduce every technical term and acronym before reusing it.
- Prefer direct sentences: "An index helps the database find a row without scanning every row in the table."
- Avoid dense phrasing as the opening explanation. Put precise internal terminology in the technical explanation section after the simple explanation.

## 2. Punctuation and Voice Rules

- **No em dashes (`—`) and no en dashes (`–`).** Use commas, full stops, colons, or parentheses. Hyphens are fine inside standard compound adjectives such as "real-time", "read-only", and "trade-off".
- **No AI filler phrases.** Never use "In today's digital world", "Let's dive deep", "This is a very important concept", "As we all know", "It is worth noting that", or "In conclusion".
- **No repetition.** Do not restate the question verbatim as the first sentence of the answer. Answer directly.
- **Format intentionally.** Use paragraphs for ideas, numbered lists for ordered steps, tables for comparisons, and code blocks for code. Do not turn every explanation into bullet points.

## 3. Mandatory Answer Structure

Every published interview question must provide:

1. Direct answer (first paragraph answers immediately)
2. Simple explanation (easy English, beginner accessible)
3. Detailed technical explanation (actual underlying mechanics)
4. Real-world engineering example (payments, chat, login, checkout, uploads, outages)
5. Common mistakes and misconceptions (at least 2 concrete items)
6. Edge cases and failure scenarios (at least 1 concrete item)
7. Interview-ready answer (concise, natural spoken version)
8. Follow-up questions (at least 2, each with a complete answer)

Add whenever relevant (required for coding, algorithm, SQL, and implementation questions):
- Step-by-step trace
- Working code example with imports, expected output, explanation, complexity, and edge cases
- Internal mechanics note
- Advantages and disadvantages
- Comparison table against alternatives
- Mermaid or inline schematic diagram with written explanation
- Supplementary references (never replacing internal explanation)

## 4. Technical Accuracy and Provenance

- Never fabricate benchmarks, company interview dates, or proprietary question claims.
- Use accurate provenance labels:
  - `publicly_documented`: supported by a real public URL and source name
  - `candidate_reported`: attributed with a real public report URL
  - `commonly_reported`: widely recognized recurring interview topic
  - `original_practice`: newly authored engineering practice question
  - `company_style_simulation`: original prompt modeled on a company's public engineering domain
- Verify all code syntax, SQL queries, math calculations, and edge cases.
- Clearly label pseudocode if a snippet is not directly executable.

## 5. Difficulty Calibration

- `beginner`: definitions, core purpose, simple examples, fundamental operations.
- `intermediate`: internal behavior, comparisons, practical implementation, debugging, common edge cases.
- `advanced`: concurrency, optimization, production failures, non-obvious edge cases, trade-offs.
- `expert`: deep internals, large-scale distributed behavior, reliability, cost, security, cross-domain architecture.

## 6. Hard Publishing Gates

A question is rejected automatically if:
- Any required section is missing or empty.
- It fails minimum explanation word depth for its difficulty.
- A coding/SQL/algorithm question lacks code, expected output, or explanation.
- It contains an em dash, en dash, or banned filler phrase.
- It shares normalized token Jaccard similarity > `0.78` with an existing question.
- It claims `publicly_documented` or `candidate_reported` without a real source URL.
- Its `id` or `slug` collides with an existing record.
