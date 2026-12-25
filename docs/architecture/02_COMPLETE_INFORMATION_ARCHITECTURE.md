# 02. Complete Information Architecture

Project: Design for Scale
Phase: 02 (Architecture Specification)

---

## 1. Navigation Philosophy

Current code (`src/App.tsx:60`) uses React `useState` instead of real URLs. The target information architecture introduces clean, shareable, bookmarkable, SEO-friendly URLs grouped into four calm top-level groups matching learner intent.

## 2. Primary Navigation Tree

```text
DESIGN FOR SCALE (/)
├── LEARN
│   ├── Learning Home            /dashboard
│   ├── Complete Curriculum      /curriculum
│   │   ├── Course Detail        /courses/:courseSlug
│   │   ├── Lesson Reader        /lessons/:lessonSlug
│   │   └── Roadmap Index        /roadmap (and /roadmap/:section/:topicSlug)
│   ├── Learning Paths           /paths (and /paths/:pathSlug)
│   └── Glossary                 /glossary (and /glossary/:termSlug)
├── PRACTICE
│   ├── Interview Question Bank  /interviews/questions (and /interviews/questions/:id)
│   ├── Company Preparation      /interviews/companies (and /interviews/companies/:slug)
│   ├── Mock & Timed Studio      /interviews/mock
│   ├── Coding & SQL Practice    /practice (future milestone M6+)
│   └── Assessments              /assessments (future milestone M6+)
├── ENGINEERING
│   ├── Interactive Labs         /labs (and /labs/:labId)
│   ├── System Design Cases      /cases (and /cases/:caseSlug)
│   └── Architecture Workbench   /workbench (and /workbench/:blueprintId)
├── PERSONAL
│   ├── Notes & Bookmarks        /notes
│   ├── Revision Queue           /revision (missed quiz, weak topics, QBank review)
│   └── Learning History         /history (export/import backup JSON)
└── SUPPLEMENTARY
    └── Reference Library        /resources
```

## 3. Desktop vs Mobile Navigation

### Desktop Header (`>= 1024px`)
Single compact row (`54px` height):
- Left: Brand mark + `Design for Scale` (`/`)
- Center: Primary links (`Learn`, `Practice`, `Engineering`, `Personal`) OR direct links (`Dashboard`, `Curriculum`, `Labs`, `Workbench`, `Interviews`, `Notes`, `Resources`) while maintaining minimal clutter. Keep active state visible via `aria-current="page"`.
- Right: Search trigger (`Ctrl+K` / `⌘K`), Study Tutor button, Theme toggle.

### Mobile Bottom Navigation (`< 1024px`)
Six balanced touch targets (`min-h-[44px]` each, safe-area inset bottom):
1. `Home` (`/`)
2. `Learn` (`/curriculum`)
3. `Practice` (`/interviews/questions`)
4. `Labs` (`/labs`)
5. `Build` (`/workbench`)
6. `More` (opens accessible bottom sheet containing `Dashboard`, `Companies`, `Cases`, `Glossary`, `Notes`, `Resources`, `Study Tutor`, and `Theme toggle`)

This resolves audit finding `M-01` where `Notes` and `Resources` were previously unreachable by tap on phones.

## 4. Breadcrumb Rules

Every nested view renders a compact semantic `<nav aria-label="Breadcrumb">`:
- Lesson: `Curriculum / <Domain> / <Module> / <Lesson Title>`
- Roadmap topic: `Roadmap / Section N / <Subsection> / <Topic>`
- Question: `Question Bank / <Subject> / <Topic> / <Question ID>`
- Company track: `Companies / <Company Name>`
- Deep case study: `Case Studies / #<Number> <Title>`
- Lab: `Labs / <Domain> / <Lab Title>`

## 5. Contextual Cross-Linking Rules

- Every lesson links to paired lab(s), related QBank questions, glossary terms, and previous/next lesson.
- Every QBank question links back to relevant lesson(s) and related question IDs.
- Every case study links to its interactive Workbench preset (when present) and prerequisite lessons.
- Every glossary term links to lessons and questions where it appears.

## 6. Global Search Entry

`Ctrl+K` / `⌘K` (desktop) and the header Search icon (mobile) open the zero-animation command launcher routing directly to any URL path above.
