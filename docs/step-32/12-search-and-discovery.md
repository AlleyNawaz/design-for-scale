# 12 Search and Discovery

- Date: 2026-12-26

## Library filters

`CaseLibraryView` filters published cases by:

- text query over title, description, domain, architecture type, organization, and concepts
- domain
- difficulty
- architecture type
- technical concept
- organization, with Hypothetical for cases that have no organization
- learning path
- reading time: up to 16, 20, or 25 minutes

Filters combine. The result count is announced. An empty result shows No cases match these filters and suggests another concept.

The shortest published case is Stripe at 16 minutes, so the reading-time control starts at 16.

Unpublished cases never enter the filter source, because the library reads `PUBLISHED_ENGINEERING_CASES`.

## Platform search

`src/domain/search.ts` indexes the published engineering-case search documents. Hits use kind `case-study` and target ID `ecs-*`.

The search palette opens those hits in the engineering case reader. Older case-study hits keep the previous behavior:

- `LES-*` opens a lesson
- `p-*` opens Playground
- other case targets open a playground preset

The empty palette also offers Engineering case studies as a jump target.

The palette requests 14 results. `searchPlatform` defaults to 20. A broad query can still fill those slots with older satellite case records before an engineering case appears. Tests search specific phrases such as GitLab database deletion with a higher limit.

## Discovery outside search

- Desktop nav: Cases
- Home: Study case studies and Open case library
- Curriculum: Open case studies
- Mobile nav still has seven slots. Learn is highlighted on cases and case. Learners reach the library from Home, Curriculum, search, or a desktop Cases item.

## Performance

The search index stores title, description, domain, architecture type, organization, and concepts for 12 published cases. Full case text stays in the lazy reader modules.

## Limits

- Search ranking across the older satellite corpus was not retuned.
- Mobile has no dedicated Cases tab.
- Unpublished drafts are excluded from search. That was tested for `ecs-draft-video-pipeline`.
