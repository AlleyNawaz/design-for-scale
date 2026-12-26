# 00 Existing Knowledge Workspace Audit

- Date: 2026-12-26
- Branch: `main`
- HEAD at audit: `156b4e6`
- Scope: Steps 26 through 35, plus live notes, bookmarks, revision, search, and persistence
- Method: inspect the live repository. Prior step reports were used only as a map.

## Verdict

Design for Scale already has a personal study surface. It is not yet a full knowledge workspace.

Live evidence:

- Lesson notes and topic notes live in `dfs-learning-v2`.
- Lesson bookmarks, topic bookmarks, and Question Bank bookmarks live in the same store.
- `NotesView` can search, edit, and delete those notes and bookmarks.
- Lesson readers already save a note and toggle a bookmark.
- Step 29 added `revisionMarks` and a revision queue built from weak quizzes, incomplete exercises, and stale completions.
- There are no revision cards, collections, saved code examples, personal references, or knowledge connections.
- There is no flashcard scheduler.

Step 36 should extend these records. It should not create a second notes or bookmark system.

## Persistence and identity

| Capability | Live status |
| --- | --- |
| Authentication | Absent. No login UI. |
| Accounts | Absent. |
| Database | `0001` and `0002` migrations exist and are unapplied. No `.env`. No Supabase client. |
| LearningRepository | Tests only. SPA is not connected. |
| Cross-device sync | Unavailable. |
| Authorization | Browser-local only. Shared-device isolation cannot be proven without accounts. |

Persistent multi-user storage does not work. Step 36 can implement a private browser workspace. It must not claim cross-device persistence.

## Existing features that can be extended

| Feature | Current home | Step 36 action |
| --- | --- | --- |
| Lesson notes | `notes` in `dfs-learning-v2` | Keep as canonical lesson notes. Surface them in the workspace. |
| Topic notes | `topicNotes` | Keep and surface. |
| Lesson bookmarks | `bookmarks` | Keep canonical IDs. Add optional metadata without copying lesson text. |
| Topic bookmarks | `topicBookmarks` | Keep. |
| Difficult topics | `difficultTopics` | Keep. Use only as learner-marked evidence. |
| Revision queue | `buildRevisionQueue` | Keep. Do not replace lesson revision with cards. |
| Mastery and weak areas | Step 29 engines | Use only when quiz evidence exists. |
| Mistake review | Step 30 assessment | Can seed a revision session from real missed questions. |
| Project Studio | `dfs-projects-portfolio-v1` | Reference project IDs. Do not copy project specs. |
| Case studies | Published case records | Reference case IDs. |
| Collaboration notes | `dfs-collaboration-v1` | Keep separate. Those are local study reflections, not this workspace. |
| Search | Official content index | Do not add private notes to public search. |
| Dashboard | Learner analytics | Link to the workspace. Do not duplicate the dashboard. |

## What is missing

- Structured notes with title, tags, collections, pin, and archive
- Bookmark notes, collections, and unavailable-lesson handling
- Personal collections of references
- Learner-created revision cards and SM-2 scheduling
- Saved code examples
- Personal references with URL validation
- Knowledge connections
- Workspace-only search
- Import and export
- Cross-user denial tests for private workspace records

## Safe implementation boundary

Implement the workspace on browser storage, reuse `dfs-learning-v2` for existing notes and bookmarks, and add `dfs-knowledge-v1` for new workspace records.

Add an unapplied schema and an isolated ownership repository for authorization tests.

Do not claim live accounts, sync, or multi-user privacy enforcement in the SPA.
