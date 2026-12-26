# 18 Content Validation

- Date: 2026-12-26
- Command: `npm run validate:lessons`
- Result: 0 errors, 48 warnings

## Existing checks kept

Approved IDs, duplicates, metadata, required sections, prerequisite existence, diagrams, quizzes, exercises, references, code metadata, and dash checks.

## Checks added in Step 31

Blocking errors:

- `LV-15`: unverified example title claims verification
- `LV-17`: published relationship points at an unknown or unpublished lesson
- `LV-18`: curriculum glossary missing, incomplete, duplicated, or linked to an unpublished lesson
- `LV-19`: published search index missing a published lesson or containing an unpublished lesson

Warnings:

- `LV-08W`: code example is not execution-verified
- `LV-16W`: mechanics has fewer than 3 paragraphs

## Current warning counts

- 6 unverified code examples
- 42 lessons with fewer than 3 mechanics paragraphs

A lesson file existing is not enough to pass. Warnings do not fail the command. Errors do.

## Other validators

- `npm run validate:qbank`: 231 questions, 0 errors, 0 warnings
- `npm run validate:assessment`: 135 lessons, 272 quizzes, 12 applied questions, 0 errors

No second lesson validator was added. The existing script remains the content gate.
