# 02 Case Study Quality Standard

- Date: 2026-12-26

A case study in this library must teach an engineering decision. A company name, a technology list, or an interview prompt is not enough.

## Required teaching structure

Each published case includes:

1. Problem background: system, purpose, users, problem, and why the case is interesting.
2. Requirements: functional, non-functional, performance, availability, security, data, and operational.
3. Claim classification that separates documented fact, interpretation, assumption, and hypothetical example.
4. Architecture: components, data flow, communication, storage, external dependencies, and failure boundaries.
5. At least one diagram with title, caption, and explanation.
6. At least one decision record with alternatives, trade-offs, risks, consequences, and conditions for changing the decision.
7. Scaling challenges that belong to that case.
8. Failure scenarios that name the architecture response and the remaining vulnerability.
9. Engineering lessons, misconceptions, trade-offs, recommendations, related concepts, and further questions.
10. At least one practical challenge with alternatives, evaluation criteria, and a reference discussion.
11. At least two assessment questions with explanations.
12. Related published lessons, a learning path, glossary terms, and a study sequence.

Incident cases also separate triggering event, root cause, contributing factors, detection, detection failure, customer impact, recovery, recovery failure, communication, prevention, and follow-up.

## Evidence rules

- Documented cases cite at least one primary https source, with title, publisher, access date, and the claims that source supports.
- Verified public facts cite a recorded source.
- Hypothetical cases label at least one claim as a hypothetical example.
- Hypothetical titles include the word Hypothetical, except the unpublished draft used only for the publication test.
- A historical paper is not treated as a current product architecture.
- A public API contract is not treated as an internal company architecture.

## Language and review rules

- Use blameless incident language. Name the system gap. Do not reduce an outage to one engineer.
- Separate the mistaken action from the missing safeguards around that action.
- Label educational numbers as assumptions.
- Do not invent vendor prices, private incident records, or unpublished internal topology.
- Avoid en dashes and em dashes in case content.
- Keep `LES-133` through `LES-157` out of public case links.

## Validator

`validateEngineeringCases` enforces the metadata, source, lesson, glossary, path, lab, diagram, decision, challenge, capacity, cost, incident-label, and dash rules. `npm run validate:cases` runs that check through `src/domain/__tests__/engineering-cases.test.ts`.

The validator checks structure and references. It does not replace source reading.
