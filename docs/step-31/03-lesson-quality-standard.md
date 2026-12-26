# 03 Lesson Quality Standard

- Date: 2026-12-26
- Applies to: published structured `LessonV2` lessons
- Related permanent standard: `docs/07_CONTENT_QUALITY_STANDARD.md`

## Purpose

A substantial lesson should help a learner understand a concept well enough to use it and to know its limits.

## Questions a substantial lesson should answer

1. What is this concept?
2. Why does it matter?
3. What problem does it solve?
4. How does it work?
5. What happens internally?
6. Where is it used?
7. What are its advantages?
8. What are its disadvantages?
9. What are its trade-offs?
10. What can go wrong?
11. How does it behave at scale?
12. How does it relate to other engineering concepts?

Not every short lesson needs a separate heading for each question. The current 16-section `LessonV2` format already covers most of them through overview, why it matters, core explanation, diagrams, worked examples, code, practical application, trade-offs, mistakes, quiz, and exercise.

## Teaching rules

- Use simple language and keep technical accuracy.
- Define terms before relying on them.
- Start from the problem, then the mechanism.
- Use analogies only as a bridge to the real mechanism.
- Prefer realistic examples over generic filler.
- Distinguish simplified models from product-specific behavior.
- State limitations and failure modes.
- Do not pad lessons with repeated introductions.

## Structure used in this product

The live reader already renders:

1. Overview and outcome
2. Why it matters
3. Learning objectives
4. Prerequisite review
5. Core explanation, including intuition, definition, key terms, mechanics, and internal steps
6. Diagrams
7. Worked examples
8. Code examples, with verified or illustrative status
9. Practical application
10. Trade-offs
11. Common mistakes
12. Knowledge check
13. Exercise
14. Interview connection
15. Further learning
16. References

Step 31 did not force extra empty sections onto every lesson.

## Minimum quality gates now enforced

Blocking:

- Required schema fields
- Published relationship targets
- Unverified examples whose titles claim verification
- Glossary links to unpublished lessons
- Search index mismatch with published lessons

Warnings:

- Fewer than 3 mechanics paragraphs
- Code examples that are not execution-verified

A lesson file existing is not enough to pass validation.
