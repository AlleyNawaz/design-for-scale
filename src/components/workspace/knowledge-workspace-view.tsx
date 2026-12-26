import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import { CodeBlock } from '@/components/ui/code-block';
import { OFFICIAL_EXAMPLE_CARDS, SUGGESTED_COLLECTIONS } from '@/data/knowledge/examples';
import { getLessonById } from '@/data/curriculum/lessons';
import { loadAllStructuredMeta } from '@/data/lessons-v2';
import { PUBLISHED_LESSON_SEARCH_INDEX } from '@/data/lessons-v2/published-search-index';
import { ROADMAP_TOPIC_MAP } from '@/data/roadmap';
import { exportCardsCsv, exportNotesMarkdown, exportWorkspaceJson, importWorkspaceJson } from '@/domain/knowledge/export';
import { recommendRevision } from '@/domain/knowledge/recommend';
import { isDue, isOverdue, scheduleReview } from '@/domain/knowledge/schedule';
import { searchWorkspace } from '@/domain/knowledge/search';
import { resolveSessionItem, selectSessionItemIds } from '@/domain/knowledge/session';
import {
  createNote,
  deleteNote,
  ensureSchedule,
  loadWorkspace,
  moveCollectionItem,
  newId,
  nowIso,
  paginate,
  removeBookmarkMeta,
  sanitizePlainText,
  saveWorkspace,
  upsertBookmarkMeta,
  upsertNote,
  validateReferenceUrl,
} from '@/domain/knowledge/store';
import type {
  CardFormat,
  ConnectionType,
  KnowledgeWorkspace,
  NoteSourceKind,
  RecallRating,
  ReferenceKind,
  RevisionSession,
} from '@/domain/knowledge/types';
import { KNOWLEDGE_BACKEND_STATUS, KNOWLEDGE_STORAGE_KEY } from '@/domain/knowledge/types';
import { buildCatalogFromMeta, identifyWeakAreas } from '@/domain/learning';
import { learnerEvidenceFromStore } from '@/state/learner-evidence';
import { useLearning } from '@/state/learning-store';

const TABS = [
  { id: 'notes', label: 'My Notes' },
  { id: 'lessons', label: 'Saved Lessons' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'cards', label: 'Revision Cards' },
  { id: 'code', label: 'Saved Code' },
  { id: 'collections', label: 'Collections' },
  { id: 'references', label: 'References' },
  { id: 'connections', label: 'Connections' },
  { id: 'history', label: 'Revision History' },
  { id: 'recent', label: 'Recently Updated' },
  { id: 'session', label: 'Revision Session' },
  { id: 'search', label: 'Search' },
  { id: 'transfer', label: 'Import and export' },
] as const;

type TabId = (typeof TABS)[number]['id'];
const PAGE_SIZE = 12;
const SELECT_CLASS =
  'h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-sm';

function lessonTitle(lessonId: string): string {
  return getLessonById(lessonId)?.title ?? PUBLISHED_LESSON_SEARCH_INDEX.find((item) => item.id === lessonId)?.title ?? lessonId;
}

function lessonAvailable(lessonId: string): boolean {
  return Boolean(getLessonById(lessonId) || PUBLISHED_LESSON_SEARCH_INDEX.some((item) => item.id === lessonId));
}

export function KnowledgeWorkspaceView({
  onOpenLesson,
  onOpenTopic,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenTopic: (topicId: string) => void;
}) {
  const learning = useLearning();
  const [workspace, setWorkspace] = useState<KnowledgeWorkspace>(() => loadWorkspace());
  const [tab, setTab] = useState<TabId>('notes');
  const [status, setStatus] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTopic, setNoteTopic] = useState('');
  const [noteSource, setNoteSource] = useState('');
  const [noteSourceKind, setNoteSourceKind] = useState<NoteSourceKind>('free');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [studyEditKey, setStudyEditKey] = useState<string | null>(null);
  const [studyDraft, setStudyDraft] = useState('');
  const [cardPrompt, setCardPrompt] = useState('');
  const [cardAnswer, setCardAnswer] = useState('');
  const [cardTopic, setCardTopic] = useState('');
  const [cardFormat, setCardFormat] = useState<CardFormat>('definition');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [codeTitle, setCodeTitle] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [codeBody, setCodeBody] = useState('');
  const [codeFilter, setCodeFilter] = useState('');
  const [editingCodeId, setEditingCodeId] = useState<string | null>(null);
  const [collectionTitle, setCollectionTitle] = useState('');
  const [collectionDescription, setCollectionDescription] = useState('');
  const [refTitle, setRefTitle] = useState('');
  const [refUrl, setRefUrl] = useState('');
  const [refType, setRefType] = useState<ReferenceKind>('docs');
  const [fromNoteId, setFromNoteId] = useState('');
  const [toNoteId, setToNoteId] = useState('');
  const [relation, setRelation] = useState<ConnectionType>('related_to');
  const [sessionSource, setSessionSource] = useState<RevisionSession['source']>('due');
  const [sessionCollectionId, setSessionCollectionId] = useState('');
  const [sessionTopic, setSessionTopic] = useState('');
  const [sessionIndex, setSessionIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [importText, setImportText] = useState('');
  const [weakLessonIds, setWeakLessonIds] = useState<string[]>([]);
  const [searchKind, setSearchKind] = useState<'all' | 'note' | 'bookmark' | 'collection' | 'card' | 'code' | 'reference'>('all');
  const [page, setPage] = useState(1);
  const [bookmarkDrafts, setBookmarkDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    loadAllStructuredMeta().then((metas) => {
      if (cancelled) return;
      const catalog = buildCatalogFromMeta(metas);
      const evidence = learnerEvidenceFromStore({
        progress: learning.progress,
        quizAttemptLog: learning.quizAttemptLog,
        completedExercises: learning.completedExercises,
        activityLog: learning.activityLog,
        learningGoals: learning.learningGoals,
        revisionMarks: learning.revisionMarks,
        qualifyingActivityDays: learning.qualifyingActivityDays,
        learnerPreferences: learning.learnerPreferences,
        studySessions: learning.studySessions,
        activeStructuredPathId: learning.activeStructuredPathId,
      });
      setWeakLessonIds(identifyWeakAreas(catalog, evidence).map((item) => item.lessonId));
    });
    return () => {
      cancelled = true;
    };
  }, [learning]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === KNOWLEDGE_STORAGE_KEY) setWorkspace(loadWorkspace());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const persist = (next: KnowledgeWorkspace, message?: string) => {
    const result = saveWorkspace(next);
    if (!result.ok) {
      setStatus(result.error);
      return false;
    }
    setWorkspace(next);
    setStatus(message ?? 'Saved in this browser.');
    return true;
  };

  const recommendations = useMemo(
    () =>
      recommendRevision(workspace, {
        nowIso: nowIso(),
        weakLessonIds,
        bookmarkedLessonIds: learning.bookmarks,
      }),
    [learning.bookmarks, weakLessonIds, workspace],
  );

  const dueCards = workspace.cards.filter((card) => {
    const schedule = workspace.schedules.find((item) => item.cardId === card.id);
    return !card.archived && schedule && isDue(schedule, nowIso());
  });
  const overdueCards = workspace.cards.filter((card) => {
    const schedule = workspace.schedules.find((item) => item.cardId === card.id);
    return !card.archived && schedule && isOverdue(schedule, nowIso());
  });
  const upcomingCards = workspace.cards.filter((card) => {
    const schedule = workspace.schedules.find((item) => item.cardId === card.id);
    return !card.archived && schedule && !isDue(schedule, nowIso());
  });

  const missedOutcomes = learning.questionOutcomes.filter((item) => !item.correct);
  const activeSession = [...workspace.sessions].reverse().find((session) => !session.endedAt) ?? null;
  const sessionItemId = activeSession?.itemIds[sessionIndex];
  const sessionItem = sessionItemId ? resolveSessionItem(workspace, sessionItemId, lessonTitle) : null;

  const lessonNotes = Object.entries(learning.notes).filter(([, content]) => content.trim());
  const topicNotes = Object.entries(learning.topicNotes).filter(([, content]) => content.trim());
  const structuredNotes = workspace.notes
    .filter((note) => !note.archived)
    .filter((note) => !query.trim() || `${note.title} ${note.content} ${note.topic}`.toLowerCase().includes(query.trim().toLowerCase()))
    .filter((note) => !topicFilter.trim() || note.topic.toLowerCase().includes(topicFilter.trim().toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  const pagedNotes = paginate(structuredNotes, page, PAGE_SIZE);

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 p-4 md:p-6">
        <header className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            Engineering knowledge workspace
          </h1>
          <p className="mt-1 max-w-[72ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            Collect notes, bookmarks, revision cards, code examples, and references. Official lessons stay unchanged.
            Personal notes remain private to this browser.
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]" role="status">
            {KNOWLEDGE_BACKEND_STATUS.reason}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Due cards: {dueCards.length}. Overdue: {overdueCards.length}. Upcoming: {upcomingCards.length}. Self-reported recall is not mastery.
          </p>
        </header>

        {recommendations.length > 0 ? (
          <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Revision suggestions</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {recommendations.map((item) => (
                <li key={item.id} className="text-sm text-[var(--text-secondary)]">
                  <span className="font-medium text-[var(--text-primary)]">{item.title}.</span> {item.reason}
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Revision suggestions appear only after you save cards, notes, bookmarks, or quiz evidence.
          </p>
        )}

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Knowledge workspace sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                setTab(item.id);
                setPage(1);
              }}
              className={`pressable rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs ${
                item.id === tab
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'notes' ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">My Notes</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Lesson and topic notes stay in the existing study store. Structured notes can add titles, tags, and sources.
            </p>
            <div className="grid gap-2 md:grid-cols-2">
              <label className="text-sm" htmlFor="note-title">Title</label>
              <label className="text-sm md:col-start-2" htmlFor="note-topic">Topic</label>
              <Input id="note-title" value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} />
              <Input id="note-topic" value={noteTopic} onChange={(event) => setNoteTopic(event.target.value)} />
            </div>
            <label className="text-sm" htmlFor="note-source-kind">Source type</label>
            <select
              id="note-source-kind"
              className={SELECT_CLASS}
              value={noteSourceKind}
              onChange={(event) => setNoteSourceKind(event.target.value as NoteSourceKind)}
            >
              <option value="free">Personal</option>
              <option value="lesson">Lesson</option>
              <option value="topic">Topic</option>
              <option value="question">Question</option>
              <option value="project">Project</option>
              <option value="case">Case study</option>
              <option value="concept">Technical concept</option>
              <option value="goal">Learning goal</option>
            </select>
            <label className="text-sm" htmlFor="note-source">Optional source, such as LES-059</label>
            <Input id="note-source" value={noteSource} onChange={(event) => setNoteSource(event.target.value)} />
            <label className="text-sm" htmlFor="note-content">Note. Plain text only. HTML is removed.</label>
            <Textarea id="note-content" rows={4} value={noteContent} onChange={(event) => setNoteContent(event.target.value)} />
            <Button
              size="sm"
              onClick={() => {
                const title = sanitizePlainText(noteTitle, 120);
                const content = sanitizePlainText(noteContent, 4000);
                if (title.length < 2 || content.length < 2) {
                  setStatus('A note needs a title and content.');
                  return;
                }
                persist(
                  upsertNote(
                    workspace,
                    createNote({
                      title,
                      content,
                      topic: sanitizePlainText(noteTopic, 80),
                      sourceKind: noteSourceKind,
                      sourceId: sanitizePlainText(noteSource, 80),
                      tags: noteTopic ? [noteTopic] : [],
                    }),
                  ),
                  'Note saved. Official lesson content was not changed.',
                );
                setNoteTitle('');
                setNoteContent('');
              }}
            >
              Create note
            </Button>
            <div className="grid gap-2 md:grid-cols-2">
              <label className="text-sm" htmlFor="note-search">Search notes</label>
              <label className="text-sm" htmlFor="note-topic-filter">Filter by topic</label>
              <Input id="note-search" value={query} onChange={(event) => setQuery(event.target.value)} />
              <Input id="note-topic-filter" value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} />
            </div>
            {pagedNotes.items.length === 0 && lessonNotes.length === 0 && topicNotes.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No personal notes yet. Create one here or write a note while reading a lesson.</p>
            ) : null}
            {pagedNotes.items.map((note) => (
              <article key={note.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{note.title}</h3>
                  {note.pinned ? <Badge>Pinned</Badge> : null}
                  <Badge>Private</Badge>
                </div>
                {editingNoteId === note.id ? (
                  <div className="mt-2 flex flex-col gap-2">
                    <Input aria-label={`Edit title for ${note.title}`} value={editTitle} onChange={(event) => setEditTitle(event.target.value)} />
                    <Textarea aria-label={`Edit note ${note.title}`} rows={4} value={editContent} onChange={(event) => setEditContent(event.target.value)} />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          persist(
                            upsertNote(workspace, {
                              ...note,
                              title: sanitizePlainText(editTitle, 120),
                              content: sanitizePlainText(editContent, 4000),
                              updatedAt: nowIso(),
                            }),
                            'Note updated.',
                          );
                          setEditingNoteId(null);
                        }}
                      >
                        Save changes
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingNoteId(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">{note.content}</p>
                )}
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {note.topic || 'No topic'} · created {note.createdAt} · updated {note.updatedAt}
                  {note.sourceId ? ` · source ${note.sourceId}` : ''}
                </p>
                {workspace.connections
                  .filter((connection) => connection.fromId === note.id || connection.toId === note.id)
                  .map((connection) => {
                    const otherId = connection.fromId === note.id ? connection.toId : connection.fromId;
                    const other = workspace.notes.find((item) => item.id === otherId);
                    return (
                      <p key={connection.id} className="mt-1 text-xs text-[var(--text-secondary)]">
                        {connection.relation.replace(/_/g, ' ')} {other?.title ?? otherId}
                      </p>
                    );
                  })}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => persist(upsertNote(workspace, { ...note, pinned: !note.pinned, updatedAt: nowIso() }))}
                  >
                    {note.pinned ? 'Unpin' : 'Pin'}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingNoteId(note.id);
                      setEditTitle(note.title);
                      setEditContent(note.content);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => persist(upsertNote(workspace, { ...note, archived: true, updatedAt: nowIso() }), 'Note archived.')}
                  >
                    Archive
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => persist(deleteNote(workspace, note.id), 'Note deleted.')}>
                    Delete
                  </Button>
                  {note.sourceKind === 'lesson' && note.sourceId && lessonAvailable(note.sourceId) ? (
                    <Button size="sm" variant="ghost" onClick={() => onOpenLesson(note.sourceId)}>
                      Open source lesson
                    </Button>
                  ) : null}
                </div>
              </article>
            ))}
            {pagedNotes.pages > 1 ? (
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setPage((value) => Math.max(1, value - 1))}>Previous notes</Button>
                <span className="text-xs text-[var(--text-muted)]">Page {pagedNotes.page} of {pagedNotes.pages}</span>
                <Button size="sm" variant="secondary" onClick={() => setPage((value) => value + 1)}>Next notes</Button>
              </div>
            ) : null}
            {workspace.notes.some((note) => note.archived) ? (
              <div>
                <h3 className="text-sm font-semibold">Archived notes</h3>
                {workspace.notes
                  .filter((note) => note.archived)
                  .map((note) => (
                    <div key={note.id} className="mt-2 flex items-center justify-between gap-2 text-sm">
                      <span>{note.title}</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => persist(upsertNote(workspace, { ...note, archived: false, updatedAt: nowIso() }), 'Note restored.')}
                      >
                        Restore
                      </Button>
                    </div>
                  ))}
              </div>
            ) : null}
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Lesson and topic notes</h3>
            {lessonNotes.map(([lessonId, content]) => (
              <article key={`lesson-${lessonId}`} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Existing lesson note</p>
                <button type="button" className="text-sm font-semibold text-[var(--text-primary)]" onClick={() => onOpenLesson(lessonId)}>
                  {lessonTitle(lessonId)}
                </button>
                {studyEditKey === `lesson:${lessonId}` ? (
                  <div className="mt-2 flex flex-col gap-2">
                    <Textarea aria-label={`Edit note for ${lessonTitle(lessonId)}`} rows={4} value={studyDraft} onChange={(event) => setStudyDraft(event.target.value)} />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (studyDraft.trim()) learning.saveNote(lessonId, studyDraft);
                        else learning.deleteNote(lessonId);
                        setStudyEditKey(null);
                      }}
                    >
                      Save study note
                    </Button>
                  </div>
                ) : (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">{content}</p>
                )}
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setStudyEditKey(`lesson:${lessonId}`);
                      setStudyDraft(content);
                    }}
                  >
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => learning.deleteNote(lessonId)}>Delete</Button>
                </div>
              </article>
            ))}
            {topicNotes.map(([topicId, content]) => (
              <article key={`topic-${topicId}`} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Existing topic note</p>
                <button type="button" className="text-sm font-semibold" onClick={() => onOpenTopic(topicId)}>
                  {ROADMAP_TOPIC_MAP[topicId]?.title ?? topicId}
                </button>
                <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">{content}</p>
              </article>
            ))}
          </section>
        ) : null}

        {tab === 'lessons' || tab === 'bookmarks' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {tab === 'lessons' ? 'Saved Lessons' : 'Bookmarks'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Bookmarks store lesson IDs only. Lesson text stays in the official curriculum.
            </p>
            {learning.bookmarks.length === 0 && learning.topicBookmarks.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No bookmarks yet. Bookmark a lesson while studying.</p>
            ) : null}
            {[...learning.bookmarks]
              .map((lessonId) => {
                const meta = workspace.bookmarkMeta.find((item) => item.lessonId === lessonId);
                return { lessonId, meta, savedAt: meta?.savedAt ?? '' };
              })
              .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
              .map(({ lessonId, meta }) => {
                const available = lessonAvailable(lessonId);
                return (
                  <article key={lessonId} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">{lessonTitle(lessonId)}</h3>
                    {!available ? (
                      <p className="mt-1 text-sm text-[var(--text-muted)]">This lesson is unpublished or no longer available.</p>
                    ) : null}
                    <label className="mt-2 block text-xs" htmlFor={`bm-note-${lessonId}`}>
                      Personal bookmark note
                    </label>
                    <Textarea
                      id={`bm-note-${lessonId}`}
                      rows={2}
                      value={bookmarkDrafts[lessonId] ?? meta?.note ?? ''}
                      onChange={(event) => setBookmarkDrafts((current) => ({ ...current, [lessonId]: event.target.value }))}
                    />
                    <label className="mt-2 block text-xs" htmlFor={`bm-col-${lessonId}`}>
                      Collection
                    </label>
                    <select
                      id={`bm-col-${lessonId}`}
                      className={`mt-1 ${SELECT_CLASS}`}
                      value={meta?.collectionId ?? ''}
                      onChange={(event) => {
                        persist(
                          upsertBookmarkMeta(workspace, {
                            lessonId,
                            note: bookmarkDrafts[lessonId] ?? meta?.note ?? '',
                            collectionId: event.target.value || null,
                            savedAt: meta?.savedAt ?? nowIso(),
                          }),
                        );
                      }}
                    >
                      <option value="">No collection</option>
                      {workspace.collections
                        .filter((item) => !item.archived)
                        .map((collection) => (
                          <option key={collection.id} value={collection.id}>
                            {collection.title}
                          </option>
                        ))}
                    </select>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          persist(
                            upsertBookmarkMeta(workspace, {
                              lessonId,
                              note: sanitizePlainText(bookmarkDrafts[lessonId] ?? meta?.note ?? '', 800),
                              collectionId: meta?.collectionId ?? null,
                              savedAt: meta?.savedAt ?? nowIso(),
                            }),
                            'Bookmark note saved.',
                          )
                        }
                      >
                        Save bookmark note
                      </Button>
                      {available ? (
                        <Button size="sm" variant="secondary" onClick={() => onOpenLesson(lessonId)}>
                          Open lesson
                        </Button>
                      ) : null}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          learning.toggleBookmark(lessonId);
                          removeBookmarkMeta(lessonId);
                          setWorkspace(loadWorkspace());
                        }}
                      >
                        Remove bookmark
                      </Button>
                    </div>
                  </article>
                );
              })}
            {learning.topicBookmarks.map((topicId) => (
              <article key={topicId} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-sm font-semibold">{ROADMAP_TOPIC_MAP[topicId]?.title ?? topicId}</h3>
                <Button size="sm" variant="secondary" onClick={() => onOpenTopic(topicId)}>
                  Open topic
                </Button>
              </article>
            ))}
            {learning.difficultTopics.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold">Difficult concepts</h3>
                {learning.difficultTopics.map((topicId) => (
                  <p key={topicId} className="mt-1 text-sm text-[var(--text-secondary)]">
                    {ROADMAP_TOPIC_MAP[topicId]?.title ?? topicId}
                  </p>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        {tab === 'cards' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Revision Cards</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Cards are self-assessed recall practice. They are not graded assessment scores and do not prove mastery.
            </p>
            <div className="flex flex-wrap gap-2">
              {OFFICIAL_EXAMPLE_CARDS.map((card) => (
                <Button
                  key={card.id}
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    if (workspace.cards.some((item) => item.sourceId === card.id)) {
                      setStatus('That official example card is already in your workspace.');
                      return;
                    }
                    const stamp = nowIso();
                    const created = {
                      id: newId('card'),
                      format: card.format,
                      prompt: card.prompt,
                      answer: card.answer,
                      explanation: card.explanation,
                      topic: card.topic,
                      difficulty: 'beginner' as const,
                      tags: [card.topic],
                      sourceKind: 'concept' as const,
                      sourceId: card.id,
                      collectionIds: [],
                      archived: false,
                      visibility: 'private' as const,
                      createdAt: stamp,
                      updatedAt: stamp,
                    };
                    persist(ensureSchedule({ ...workspace, cards: [created, ...workspace.cards] }, created.id), 'Example card added.');
                  }}
                >
                  Add example: {card.prompt}
                </Button>
              ))}
            </div>
            <label className="text-sm" htmlFor="card-prompt">Prompt</label>
            <Textarea id="card-prompt" rows={2} value={cardPrompt} onChange={(event) => setCardPrompt(event.target.value)} />
            <label className="text-sm" htmlFor="card-answer">Answer</label>
            <Textarea id="card-answer" rows={3} value={cardAnswer} onChange={(event) => setCardAnswer(event.target.value)} />
            <label className="text-sm" htmlFor="card-topic">Topic</label>
            <Input id="card-topic" value={cardTopic} onChange={(event) => setCardTopic(event.target.value)} />
            <label className="text-sm" htmlFor="card-format">Format</label>
            <select id="card-format" className={SELECT_CLASS} value={cardFormat} onChange={(event) => setCardFormat(event.target.value as CardFormat)}>
              <option value="definition">Definition</option>
              <option value="concept">Concept explanation</option>
              <option value="compare">Compare and contrast</option>
              <option value="scenario">Technical scenario</option>
              <option value="code">Code understanding</option>
              <option value="decision">Architecture decision</option>
            </select>
            <Button
              size="sm"
              onClick={() => {
                const prompt = sanitizePlainText(cardPrompt, 400);
                const answer = sanitizePlainText(cardAnswer, 1200);
                if (prompt.length < 8 || answer.length < 8) {
                  setStatus('A card needs a prompt and an answer.');
                  return;
                }
                const stamp = nowIso();
                const created = {
                  id: newId('card'),
                  format: cardFormat,
                  prompt,
                  answer,
                  explanation: '',
                  topic: sanitizePlainText(cardTopic, 80),
                  difficulty: 'intermediate' as const,
                  tags: cardTopic ? [cardTopic] : [],
                  sourceKind: 'free' as const,
                  sourceId: '',
                  collectionIds: [],
                  archived: false,
                  visibility: 'private' as const,
                  createdAt: stamp,
                  updatedAt: stamp,
                };
                persist(ensureSchedule({ ...workspace, cards: [created, ...workspace.cards] }, created.id), 'Card saved.');
                setCardPrompt('');
                setCardAnswer('');
              }}
            >
              Create card
            </Button>
            {workspace.cards.filter((card) => !card.archived).map((card) => {
              const schedule = workspace.schedules.find((item) => item.cardId === card.id);
              return (
                <article key={card.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                  {editingCardId === card.id ? (
                    <div className="flex flex-col gap-2">
                      <Textarea aria-label={`Edit prompt for ${card.prompt}`} rows={2} value={cardPrompt} onChange={(event) => setCardPrompt(event.target.value)} />
                      <Textarea aria-label={`Edit answer for ${card.prompt}`} rows={3} value={cardAnswer} onChange={(event) => setCardAnswer(event.target.value)} />
                      <Button
                        size="sm"
                        onClick={() => {
                          persist({
                            ...workspace,
                            cards: workspace.cards.map((item) =>
                              item.id === card.id
                                ? { ...item, prompt: sanitizePlainText(cardPrompt, 400), answer: sanitizePlainText(cardAnswer, 1200), updatedAt: nowIso() }
                                : item,
                            ),
                          }, 'Card updated.');
                          setEditingCardId(null);
                        }}
                      >
                        Save card
                      </Button>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-sm font-semibold">{card.prompt}</h3>
                      <p className="mt-2 text-sm text-[var(--text-secondary)]">{card.answer}</p>
                    </>
                  )}
                  <p className="mt-2 text-xs text-[var(--text-muted)]">
                    Due {schedule?.dueAt ?? 'unscheduled'} · {card.format} · {card.topic || 'No topic'}
                  </p>
                  <Button
                    className="mt-2"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingCardId(card.id);
                      setCardPrompt(card.prompt);
                      setCardAnswer(card.answer);
                    }}
                  >
                    Edit card
                  </Button>
                </article>
              );
            })}
          </section>
        ) : null}

        {tab === 'code' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Saved Code Examples</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Saved code is a personal copy for study. It is not executed here and is not marked production-ready.
            </p>
            <label className="text-sm" htmlFor="code-title">Title</label>
            <Input id="code-title" value={codeTitle} onChange={(event) => setCodeTitle(event.target.value)} />
            <label className="text-sm" htmlFor="code-language">Language</label>
            <Input id="code-language" value={codeLanguage} onChange={(event) => setCodeLanguage(event.target.value)} />
            <label className="text-sm" htmlFor="code-body">Code</label>
            <Textarea id="code-body" rows={6} value={codeBody} onChange={(event) => setCodeBody(event.target.value)} />
            <Button
              size="sm"
              onClick={() => {
                if (codeTitle.trim().length < 2 || codeBody.trim().length < 2) {
                  setStatus('A saved example needs a title and code.');
                  return;
                }
                const stamp = nowIso();
                persist({
                  ...workspace,
                  codeExamples: [
                    {
                      id: newId('code'),
                      title: sanitizePlainText(codeTitle, 120),
                      language: sanitizePlainText(codeLanguage, 40) || 'text',
                      code: codeBody,
                      explanation: '',
                      topic: '',
                      sourceKind: 'free',
                      sourceId: '',
                      personalNotes: '',
                      collectionIds: [],
                      createdAt: stamp,
                      updatedAt: stamp,
                    },
                    ...workspace.codeExamples,
                  ],
                }, 'Code example saved. It was not executed.');
                setCodeTitle('');
                setCodeBody('');
              }}
            >
              Save code example
            </Button>
            <label className="text-sm" htmlFor="code-filter">Filter by language or title</label>
            <Input id="code-filter" value={codeFilter} onChange={(event) => setCodeFilter(event.target.value)} />
            {workspace.codeExamples
              .filter((example) => {
                const needle = codeFilter.trim().toLowerCase();
                return !needle || example.language.toLowerCase().includes(needle) || example.title.toLowerCase().includes(needle);
              })
              .map((example) => (
                <article key={example.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                  <h3 className="text-sm font-semibold">{example.title}</h3>
                  {example.sourceId ? <p className="text-xs text-[var(--text-muted)]">Source {example.sourceKind} {example.sourceId}</p> : null}
                  {editingCodeId === example.id ? (
                    <Textarea
                      aria-label={`Edit code for ${example.title}`}
                      rows={6}
                      value={codeBody}
                      onChange={(event) => setCodeBody(event.target.value)}
                    />
                  ) : (
                    <CodeBlock code={example.code} language={example.language} title={example.title} />
                  )}
                  <label className="mt-2 block text-xs" htmlFor={`code-note-${example.id}`}>Personal notes</label>
                  <Textarea
                    id={`code-note-${example.id}`}
                    rows={2}
                    value={example.personalNotes}
                    onChange={(event) =>
                      persist({
                        ...workspace,
                        codeExamples: workspace.codeExamples.map((item) =>
                          item.id === example.id ? { ...item, personalNotes: event.target.value, updatedAt: nowIso() } : item,
                        ),
                      })
                    }
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        if (editingCodeId === example.id) {
                          persist({
                            ...workspace,
                            codeExamples: workspace.codeExamples.map((item) =>
                              item.id === example.id ? { ...item, code: codeBody, updatedAt: nowIso() } : item,
                            ),
                          }, 'Saved example updated. It was not executed.');
                          setEditingCodeId(null);
                          return;
                        }
                        setEditingCodeId(example.id);
                        setCodeBody(example.code);
                      }}
                    >
                      {editingCodeId === example.id ? 'Save example' : 'Edit example'}
                    </Button>
                  </div>
                </article>
              ))}
          </section>
        ) : null}

        {tab === 'collections' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Personal Collections</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Collections store references to notes, lessons, cards, and examples. They do not copy official content.
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_COLLECTIONS.map((title) => (
                <Button
                  key={title}
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    if (workspace.collections.some((item) => item.title === title)) return;
                    const stamp = nowIso();
                    persist({
                      ...workspace,
                      collections: [
                        {
                          id: newId('col'),
                          title,
                          description: `Personal collection for ${title}.`,
                          archived: false,
                          itemIds: [],
                          createdAt: stamp,
                          updatedAt: stamp,
                        },
                        ...workspace.collections,
                      ],
                    });
                  }}
                >
                  Create {title}
                </Button>
              ))}
            </div>
            <label className="text-sm" htmlFor="collection-title">New collection</label>
            <Input id="collection-title" value={collectionTitle} onChange={(event) => setCollectionTitle(event.target.value)} />
            <label className="text-sm" htmlFor="collection-description">Description</label>
            <Textarea id="collection-description" rows={2} value={collectionDescription} onChange={(event) => setCollectionDescription(event.target.value)} />
            <Button
              size="sm"
              onClick={() => {
                const title = sanitizePlainText(collectionTitle, 80);
                if (title.length < 2) {
                  setStatus('A collection needs a title.');
                  return;
                }
                const stamp = nowIso();
                persist({
                  ...workspace,
                  collections: [
                    {
                      id: newId('col'),
                      title,
                      description: sanitizePlainText(collectionDescription, 240),
                      archived: false,
                      itemIds: [],
                      createdAt: stamp,
                      updatedAt: stamp,
                    },
                    ...workspace.collections,
                  ],
                });
                setCollectionTitle('');
                setCollectionDescription('');
              }}
            >
              Create collection
            </Button>
            {workspace.collections.filter((item) => !item.archived).map((collection) => (
              <article key={collection.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <label className="text-xs" htmlFor={`col-title-${collection.id}`}>Collection title</label>
                <Input
                  id={`col-title-${collection.id}`}
                  value={collection.title}
                  onChange={(event) =>
                    persist({
                      ...workspace,
                      collections: workspace.collections.map((item) =>
                        item.id === collection.id ? { ...item, title: event.target.value, updatedAt: nowIso() } : item,
                      ),
                    })
                  }
                />
                <label className="mt-2 block text-xs" htmlFor={`col-desc-${collection.id}`}>Collection description</label>
                <Textarea
                  id={`col-desc-${collection.id}`}
                  rows={2}
                  value={collection.description}
                  onChange={(event) =>
                    persist({
                      ...workspace,
                      collections: workspace.collections.map((item) =>
                        item.id === collection.id ? { ...item, description: event.target.value, updatedAt: nowIso() } : item,
                      ),
                    })
                  }
                />
                <p className="mt-1 text-xs text-[var(--text-muted)]">{collection.itemIds.length} items</p>
                <ul className="mt-2 flex flex-col gap-1">
                  {collection.itemIds.map((itemId) => (
                    <li key={itemId} className="flex flex-wrap items-center gap-2 text-sm">
                      <span>{itemId}</span>
                      <Button size="sm" variant="ghost" onClick={() => persist({
                        ...workspace,
                        collections: workspace.collections.map((item) =>
                          item.id === collection.id ? { ...item, itemIds: moveCollectionItem(item.itemIds, itemId, -1), updatedAt: nowIso() } : item,
                        ),
                      })}>Move up</Button>
                      <Button size="sm" variant="ghost" onClick={() => persist({
                        ...workspace,
                        collections: workspace.collections.map((item) =>
                          item.id === collection.id ? { ...item, itemIds: moveCollectionItem(item.itemIds, itemId, 1), updatedAt: nowIso() } : item,
                        ),
                      })}>Move down</Button>
                      <Button size="sm" variant="ghost" onClick={() => persist({
                        ...workspace,
                        collections: workspace.collections.map((item) =>
                          item.id === collection.id ? { ...item, itemIds: item.itemIds.filter((id) => id !== itemId), updatedAt: nowIso() } : item,
                        ),
                      })}>Remove item</Button>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex flex-wrap gap-2">
                  {workspace.notes.filter((note) => !note.archived).slice(0, 8).map((note) => (
                    <Button
                      key={note.id}
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const itemId = `note:${note.id}`;
                        if (collection.itemIds.includes(itemId)) return;
                        persist({
                          ...workspace,
                          collections: workspace.collections.map((item) =>
                            item.id === collection.id ? { ...item, itemIds: [...item.itemIds, itemId], updatedAt: nowIso() } : item,
                          ),
                          notes: workspace.notes.map((item) =>
                            item.id === note.id ? { ...item, collectionIds: [...item.collectionIds, collection.id] } : item,
                          ),
                        });
                      }}
                    >
                      Add {note.title}
                    </Button>
                  ))}
                  {workspace.cards.filter((card) => !card.archived).slice(0, 5).map((card) => (
                    <Button
                      key={card.id}
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const itemId = `card:${card.id}`;
                        if (collection.itemIds.includes(itemId)) return;
                        persist({
                          ...workspace,
                          collections: workspace.collections.map((item) =>
                            item.id === collection.id ? { ...item, itemIds: [...item.itemIds, itemId], updatedAt: nowIso() } : item,
                          ),
                        });
                      }}
                    >
                      Add card
                    </Button>
                  ))}
                  {learning.bookmarks.slice(0, 5).map((lessonId) => (
                    <Button
                      key={lessonId}
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const itemId = `lesson:${lessonId}`;
                        if (collection.itemIds.includes(itemId)) return;
                        persist({
                          ...workspace,
                          collections: workspace.collections.map((item) =>
                            item.id === collection.id ? { ...item, itemIds: [...item.itemIds, itemId], updatedAt: nowIso() } : item,
                          ),
                        });
                      }}
                    >
                      Add {lessonTitle(lessonId)}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      persist({
                        ...workspace,
                        collections: workspace.collections.map((item) =>
                          item.id === collection.id ? { ...item, archived: true, updatedAt: nowIso() } : item,
                        ),
                      })
                    }
                  >
                    Archive collection
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      persist({
                        ...workspace,
                        collections: workspace.collections.filter((item) => item.id !== collection.id),
                      }, 'Collection deleted. Referenced lessons and notes were kept.')
                    }
                  >
                    Delete collection
                  </Button>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        {tab === 'references' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Learning References</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              These are personal links. Design for Scale does not verify the content of an external URL.
            </p>
            <label className="text-sm" htmlFor="ref-title">Title</label>
            <Input id="ref-title" value={refTitle} onChange={(event) => setRefTitle(event.target.value)} />
            <label className="text-sm" htmlFor="ref-url">URL</label>
            <Input id="ref-url" value={refUrl} onChange={(event) => setRefUrl(event.target.value)} />
            <label className="text-sm" htmlFor="ref-type">Source type</label>
            <select id="ref-type" className={SELECT_CLASS} value={refType} onChange={(event) => setRefType(event.target.value as ReferenceKind)}>
              <option value="docs">Official documentation</option>
              <option value="article">Technical article</option>
              <option value="paper">Research paper</option>
              <option value="rfc">RFC</option>
              <option value="standard">Standard</option>
              <option value="tutorial">Tutorial</option>
              <option value="book">Book</option>
              <option value="repository">Repository</option>
            </select>
            <Button
              size="sm"
              onClick={() => {
                const error = validateReferenceUrl(refUrl);
                if (error || refTitle.trim().length < 2) {
                  setStatus(error ?? 'A reference needs a title.');
                  return;
                }
                const stamp = nowIso();
                persist({
                  ...workspace,
                  references: [
                    {
                      id: newId('ref'),
                      title: sanitizePlainText(refTitle, 120),
                      url: refUrl.trim(),
                      description: '',
                      topic: '',
                      sourceType: refType,
                      personalNotes: '',
                      official: false,
                      createdAt: stamp,
                      updatedAt: stamp,
                    },
                    ...workspace.references,
                  ],
                }, 'Personal reference saved. The URL content was not verified.');
              }}
            >
              Save reference
            </Button>
            {workspace.references.map((reference) => (
              <article key={reference.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-sm font-semibold">{reference.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">Personal reference · {reference.sourceType}</p>
                <a className="text-sm text-[var(--accent)]" href={reference.url} rel="noreferrer" target="_blank">
                  {reference.url}
                </a>
              </article>
            ))}
          </section>
        ) : null}

        {tab === 'connections' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Knowledge Connections</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Connections are a list of real stored relationships. There is no decorative graph.
            </p>
            <label className="text-sm" htmlFor="from-note">From note</label>
            <select id="from-note" className={SELECT_CLASS} value={fromNoteId} onChange={(event) => setFromNoteId(event.target.value)}>
              <option value="">Select a note</option>
              {workspace.notes.filter((note) => !note.archived).map((note) => (
                <option key={note.id} value={note.id}>{note.title}</option>
              ))}
            </select>
            <label className="text-sm" htmlFor="to-note">To note or lesson ID</label>
            <select id="to-note" className={SELECT_CLASS} value={toNoteId} onChange={(event) => setToNoteId(event.target.value)}>
              <option value="">Select a note</option>
              {workspace.notes.filter((note) => !note.archived).map((note) => (
                <option key={note.id} value={note.id}>{note.title}</option>
              ))}
            </select>
            <label className="text-sm" htmlFor="relation">Relationship</label>
            <select id="relation" className={SELECT_CLASS} value={relation} onChange={(event) => setRelation(event.target.value as ConnectionType)}>
              <option value="related_to">Related to</option>
              <option value="depends_on">Depends on</option>
              <option value="example_of">Example of</option>
              <option value="alternative_to">Alternative to</option>
              <option value="contrasts_with">Contrasts with</option>
              <option value="further_reading">Further reading</option>
            </select>
            <Button
              size="sm"
              onClick={() => {
                if (!fromNoteId || !toNoteId || fromNoteId === toNoteId) {
                  setStatus('Choose two different notes.');
                  return;
                }
                persist({
                  ...workspace,
                  connections: [
                    {
                      id: newId('conn'),
                      fromKind: 'note',
                      fromId: fromNoteId,
                      toKind: 'note',
                      toId: toNoteId,
                      relation,
                      createdAt: nowIso(),
                    },
                    ...workspace.connections,
                  ],
                });
              }}
            >
              Connect notes
            </Button>
            {workspace.connections.map((connection) => {
              const from = workspace.notes.find((note) => note.id === connection.fromId);
              const to = workspace.notes.find((note) => note.id === connection.toId);
              return (
                <article key={connection.id} className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                  <p className="text-sm">
                    {from?.title ?? connection.fromId} {connection.relation.replace(/_/g, ' ')} {to?.title ?? connection.toId}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {to ? (
                      <Button size="sm" variant="secondary" onClick={() => { setTab('notes'); setQuery(to.title); }}>
                        Open related note
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => persist({ ...workspace, connections: workspace.connections.filter((item) => item.id !== connection.id) })}
                    >
                      Remove connection
                    </Button>
                  </div>
                </article>
              );
            })}
          </section>
        ) : null}

        {tab === 'history' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Revision History</h2>
            {workspace.reviewEvents.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">No revision events yet. Review a card to record history.</p>
            ) : (
              workspace.reviewEvents
                .slice()
                .reverse()
                .map((event) => (
                  <p key={event.id} className="text-sm text-[var(--text-secondary)]">
                    {event.reviewedAt}: {event.rating}. Next review {event.nextDueAt}.
                  </p>
                ))
            )}
          </section>
        ) : null}

        {tab === 'recent' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Recently Updated</h2>
            {[
              ...workspace.notes.map((item) => ({ id: item.id, title: item.title, updatedAt: item.updatedAt })),
              ...workspace.cards.map((item) => ({ id: item.id, title: item.prompt, updatedAt: item.updatedAt })),
              ...workspace.codeExamples.map((item) => ({ id: item.id, title: item.title, updatedAt: item.updatedAt })),
              ...workspace.references.map((item) => ({ id: item.id, title: item.title, updatedAt: item.updatedAt })),
            ]
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
              .slice(0, 20)
              .map((item) => (
                <p key={item.id} className="text-sm text-[var(--text-secondary)]">
                  {item.title} · {item.updatedAt}
                </p>
              ))}
          </section>
        ) : null}

        {tab === 'session' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Revision Session</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Self-reported recall is not an objectively graded assessment result. There is no forced daily streak.
            </p>
            <label className="text-sm" htmlFor="session-source">Session source</label>
            <select id="session-source" className={SELECT_CLASS} value={sessionSource} onChange={(event) => setSessionSource(event.target.value as RevisionSession['source'])}>
              <option value="due">Due cards</option>
              <option value="collection">Selected collection</option>
              <option value="topic">Specific topic</option>
              <option value="mistakes">Previously incorrect assessments</option>
              <option value="bookmarks">Bookmarked lessons</option>
              <option value="notes">Personal notes</option>
            </select>
            {sessionSource === 'collection' ? (
              <select aria-label="Session collection" className={SELECT_CLASS} value={sessionCollectionId} onChange={(event) => setSessionCollectionId(event.target.value)}>
                <option value="">Select a collection</option>
                {workspace.collections.filter((item) => !item.archived).map((collection) => (
                  <option key={collection.id} value={collection.id}>{collection.title}</option>
                ))}
              </select>
            ) : null}
            {sessionSource === 'topic' ? (
              <Input aria-label="Session topic" value={sessionTopic} onChange={(event) => setSessionTopic(event.target.value)} />
            ) : null}
            <Button
              size="sm"
              onClick={() => {
                const itemIds = selectSessionItemIds(workspace, sessionSource, {
                  nowIso: nowIso(),
                  collectionId: sessionCollectionId,
                  topic: sessionTopic,
                  bookmarkedLessonIds: learning.bookmarks,
                  missedLessonIds: [...new Set(missedOutcomes.map((item) => item.lessonId).filter((id): id is string => Boolean(id)))],
                  missedQuestionIds: missedOutcomes.map((item) => item.questionId),
                });
                if (itemIds.length === 0) {
                  setStatus('No revision items match that source. Create cards or notes first.');
                  return;
                }
                persist({
                  ...workspace,
                  sessions: [
                    ...workspace.sessions,
                    {
                      id: newId('ses'),
                      source: sessionSource,
                      startedAt: nowIso(),
                      endedAt: null,
                      itemIds,
                      completedIds: [],
                    },
                  ],
                });
                setSessionIndex(0);
                setRevealed(false);
              }}
            >
              Start revision session
            </Button>
            {sessionItem ? (
              <article className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4">
                <h3 className="text-sm font-semibold">{sessionItem.prompt}</h3>
                {revealed ? <p className="mt-2 text-sm text-[var(--text-secondary)]">{sessionItem.answer}</p> : (
                  <p className="mt-2 text-sm text-[var(--text-muted)]">The answer stays hidden until you reveal it.</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>Reveal answer</Button>
                  {sessionItem.kind === 'lesson' && sessionItemId ? (
                    <Button size="sm" variant="secondary" onClick={() => onOpenLesson(sessionItemId.replace(/^lesson:/, ''))}>
                      Open official lesson
                    </Button>
                  ) : null}
                  {sessionItem.kind === 'card'
                    ? (['again', 'difficult', 'good', 'easy'] as RecallRating[]).map((rating) => (
                        <Button
                          key={rating}
                          size="sm"
                          onClick={() => {
                            if (!activeSession || !revealed || !sessionItemId) {
                              setStatus('Reveal the answer before rating recall.');
                              return;
                            }
                            const cardId = sessionItemId.replace(/^card:/, '');
                            const current = workspace.schedules.find((item) => item.cardId === cardId);
                            if (!current) return;
                            const nextSchedule = scheduleReview(current, rating, new Date());
                            const completedIds = [...activeSession.completedIds, sessionItemId];
                            const finished = completedIds.length >= activeSession.itemIds.length;
                            persist({
                              ...workspace,
                              schedules: workspace.schedules.map((item) => (item.cardId === cardId ? nextSchedule : item)),
                              reviewEvents: [
                                ...workspace.reviewEvents,
                                {
                                  id: newId('rev'),
                                  cardId,
                                  rating,
                                  reviewedAt: nextSchedule.lastReviewedAt ?? nowIso(),
                                  nextDueAt: nextSchedule.dueAt,
                                  sessionId: activeSession.id,
                                },
                              ],
                              sessions: workspace.sessions.map((session) =>
                                session.id === activeSession.id
                                  ? { ...session, completedIds, endedAt: finished ? nowIso() : null }
                                  : session,
                              ),
                            });
                            setSessionIndex((value) => value + 1);
                            setRevealed(false);
                          }}
                        >
                          {rating}
                        </Button>
                      ))
                    : (
                      <Button
                        size="sm"
                        onClick={() => {
                          if (!activeSession || !revealed || !sessionItemId) {
                            setStatus('Reveal the item before marking it reviewed.');
                            return;
                          }
                          const completedIds = [...activeSession.completedIds, sessionItemId];
                          const finished = completedIds.length >= activeSession.itemIds.length;
                          persist({
                            ...workspace,
                            sessions: workspace.sessions.map((session) =>
                              session.id === activeSession.id
                                ? { ...session, completedIds, endedAt: finished ? nowIso() : null }
                                : session,
                            ),
                          });
                          setSessionIndex((value) => value + 1);
                          setRevealed(false);
                        }}
                      >
                        Mark reviewed
                      </Button>
                    )}
                </div>
              </article>
            ) : activeSession?.endedAt || (activeSession && sessionIndex >= activeSession.itemIds.length) ? (
              <p className="text-sm">
                Session complete. {activeSession.completedIds.length} items reviewed. This summary is self-reported recall, not a graded score.
              </p>
            ) : null}
          </section>
        ) : null}

        {tab === 'search' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Workspace search</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              This search stays inside your private workspace. Private notes do not appear in public platform search.
            </p>
            <label className="text-sm" htmlFor="workspace-search">Search notes, cards, code, and references</label>
            <Input id="workspace-search" value={query} onChange={(event) => setQuery(event.target.value)} />
            <label className="text-sm" htmlFor="search-kind">Content type</label>
            <select id="search-kind" className={SELECT_CLASS} value={searchKind} onChange={(event) => setSearchKind(event.target.value as typeof searchKind)}>
              <option value="all">All types</option>
              <option value="note">Notes</option>
              <option value="bookmark">Bookmarks</option>
              <option value="collection">Collections</option>
              <option value="card">Revision cards</option>
              <option value="code">Code examples</option>
              <option value="reference">References</option>
            </select>
            <label className="text-sm" htmlFor="search-topic">Topic</label>
            <Input id="search-topic" value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)} />
            {searchWorkspace(workspace, query, { kind: searchKind, topic: topicFilter }).map((hit) => (
              <p key={`${hit.kind}-${hit.id}`} className="text-sm">
                {hit.title} · {hit.subtitle}
              </p>
            ))}
          </section>
        ) : null}

        {tab === 'transfer' ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Import and export</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Exports contain private workspace records from this browser. Imported HTML is stripped. Imported content is not executed.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  const blob = new Blob([exportWorkspaceJson(workspace)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const link = document.createElement('a');
                  link.href = url;
                  link.download = 'design-for-scale-knowledge.json';
                  link.click();
                  URL.revokeObjectURL(url);
                  setStatus('Exported private workspace JSON.');
                }}
              >
                Export JSON
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setImportText(exportNotesMarkdown(workspace));
                  setStatus('Markdown export prepared below.');
                }}
              >
                Export notes Markdown
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setImportText(exportCardsCsv(workspace));
                  setStatus('Card CSV export prepared below.');
                }}
              >
                Export cards CSV
              </Button>
            </div>
            <label className="text-sm" htmlFor="import-json">Import JSON or review an export</label>
            <Textarea id="import-json" rows={8} value={importText} onChange={(event) => setImportText(event.target.value)} />
            <Button
              size="sm"
              onClick={() => {
                const result = importWorkspaceJson(importText, workspace);
                if (!result.ok) {
                  setStatus(result.error);
                  return;
                }
                persist(result.workspace, `Imported ${result.imported} records. Duplicates were skipped. Nothing was executed.`);
              }}
            >
              Import JSON
            </Button>
          </section>
        ) : null}

        {status ? (
          <p className="text-sm text-[var(--text-secondary)]" role="status">
            {status}
          </p>
        ) : null}
      </div>
    </div>
  );
}
