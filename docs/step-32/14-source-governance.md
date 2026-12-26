# 14 Source Governance

- Date: 2026-12-26

## Four claim classes

Every case classifies statements:

1. Verified public fact: supported by a cited source.
2. Engineering interpretation: a teaching conclusion drawn from that source.
3. Educational assumption: a recommendation or scope limit that the source does not itself prove.
4. Hypothetical example: invented for teaching.

The reader shows the class label beside each claim.

## Source record

Documented sources store:

- title
- publisher
- https URL
- publication date, when known
- access date
- primary or secondary class
- claims the source supports
- limitation, including historical scope

All seven documented sources used in this library are recorded as primary.

## Labels learners see

- Documented public incident
- Documented historical paper
- Documented product documentation
- Documented public API contract
- Hypothetical engineering scenario

Hypothetical readers also show a banner: the design is for teaching and is not a documented production architecture.

## Governance actions taken

- Sources were fetched on 2026-12-26.
- Claims that overstated the source were corrected. See `04-real-world-research.md`.
- GitLab source inconsistency on the data-loss window is recorded on the case and in the source limitation.
- Dynamo `R + W > N` is interpretation, because the fetched paper does not state that formula.
- Kafka 3.6.0 release date is separated from the later documentation page stamp.
- Cost notes state that prices were not invented.

## Remaining governance limits

- The validator does not re-fetch URLs.
- Older satellite catalogs and deep guides still use mixed public and simulation labels. They were not re-governed in this step.
- Current product behavior after the cited date is out of scope unless a current source was cited. PostgreSQL current docs are the exception, and even those can change after the access date.
