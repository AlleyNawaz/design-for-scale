# 05 Unpublished Lessons

- Date: 2026-12-26
- Status after Step 31: still unpublished

## Current status

The previously reported backlog is still unfinished:

- `CRS-37`: `LES-133` through `LES-144`, 12 lessons, `not_started`
- `CRS-38`: `LES-145` through `LES-157`, 13 lessons, `not_started`

No shard exists for these IDs. `validate:lessons` still reports 25 `not_started` lessons. Publication status was not changed.

## Intended topics

| ID | Intended topic |
| --- | --- |
| LES-133 | URL shortener |
| LES-134 | Pastebin |
| LES-135 | Distributed rate limiter |
| LES-136 | Notification platform |
| LES-137 | File storage service |
| LES-138 | Cloud drive sync |
| LES-139 | Social media feed |
| LES-140 | Photo sharing platform |
| LES-141 | Messaging platform |
| LES-142 | Ride-hailing platform |
| LES-143 | Video platform |
| LES-144 | Streaming platform |
| LES-145 | E-commerce platform |
| LES-146 | Ticket booking platform |
| LES-147 | Collaborative editor |
| LES-148 | Web search engine |
| LES-149 | Distributed key-value database |
| LES-150 | Payment processing platform |
| LES-151 | Banking transaction platform |
| LES-152 | Food delivery platform |
| LES-153 | ChatGPT-like AI platform |
| LES-154 | Real-time analytics platform |
| LES-155 | Logging and monitoring platform |
| LES-156 | Multi-tenant SaaS platform |
| LES-157 | Global content delivery platform |

## Why they remain unpublished

A canonical case-study lesson in this product must meet the full `LessonV2` bar: objectives, mechanism, diagram, worked example, code or honest non-code treatment, exercise, quiz, references, and production trade-offs.

Existing deep guides in `src/data/case-studies-deep.ts` cover some of these products. They are not the canonical 16-section lessons. Publishing them under `LES-133` through `LES-157` would mix two content systems and would not automatically meet the lesson schema.

Writing 25 complete case-study lessons to the published quality bar was not possible in this milestone without producing shallow copies. They stay unpublished.

## Public handling

- Curriculum explorer lists published courses only.
- Learning paths exclude `CRS-37` and `CRS-38`.
- Search index excludes these IDs.
- Opening `LES-133` in the structured reader shows that the lesson is not part of the published curriculum.
- Published lessons no longer use these IDs as next, previous, related, or further-learning targets.

## Honest remaining work

Each case study still needs a full original lesson. Deep guides can inform that work later. They are not a substitute for publication.
