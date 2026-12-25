import clsx from 'clsx';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookOpen,
  NotebookPen,
  Search,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import { getLessonById } from '@/data/curriculum/lessons';
import { ROADMAP_TOPIC_MAP } from '@/data/roadmap';
import { useLearning } from '@/state/learning-store';

type NotesTab = 'all' | 'notes' | 'bookmarks' | 'difficult';

interface NoteEntry {
  key: string;
  kind: 'lesson' | 'topic';
  targetId: string;
  title: string;
  subtitle: string;
  content: string;
}

export function NotesView({
  onOpenLesson,
  onOpenTopic,
}: {
  onOpenLesson: (lessonId: string) => void;
  onOpenTopic: (topicId: string) => void;
}) {
  const {
    notes,
    topicNotes,
    bookmarks,
    topicBookmarks,
    difficultTopics,
    saveNote,
    saveTopicNote,
    deleteNote,
    deleteTopicNote,
    toggleBookmark,
    toggleTopicBookmark,
    toggleDifficultTopic,
  } = useLearning();

  const [tab, setTab] = useState<NotesTab>('all');
  const [query, setQuery] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const allNotes = useMemo<NoteEntry[]>(() => {
    const items: NoteEntry[] = [];
    for (const [id, content] of Object.entries(notes)) {
      if (!content.trim()) continue;
      const lesson = getLessonById(id);
      items.push({
        key: `lesson:${id}`,
        kind: 'lesson',
        targetId: id,
        title: lesson?.title ?? id,
        subtitle: lesson ? `Lesson · ${lesson.difficulty}` : 'Lesson note',
        content,
      });
    }
    for (const [id, content] of Object.entries(topicNotes)) {
      if (!content.trim()) continue;
      const topic = ROADMAP_TOPIC_MAP[id];
      items.push({
        key: `topic:${id}`,
        kind: 'topic',
        targetId: id,
        title: topic?.title ?? id,
        subtitle: topic ? `Roadmap §${topic.sectionNumber} · ${topic.subsectionTitle}` : 'Roadmap note',
        content,
      });
    }
    return items.sort((a, b) => a.title.localeCompare(b.title));
  }, [notes, topicNotes]);

  const needle = query.trim().toLowerCase();
  const matchesQuery = (text: string) => !needle || text.toLowerCase().includes(needle);

  const filteredNotes = allNotes.filter(
    (n) => matchesQuery(n.title) || matchesQuery(n.subtitle) || matchesQuery(n.content),
  );

  const bookmarkedLessons = bookmarks
    .map((id) => getLessonById(id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
    .filter((l) => matchesQuery(l.title) || matchesQuery(l.summary));

  const bookmarkedTopics = topicBookmarks
    .map((id) => ROADMAP_TOPIC_MAP[id])
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .filter((t) => matchesQuery(t.title) || matchesQuery(t.subsectionTitle));

  const difficultItems = difficultTopics
    .map((id) => ROADMAP_TOPIC_MAP[id])
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .filter((t) => matchesQuery(t.title) || matchesQuery(t.subsectionTitle));

  const startEdit = (entry: NoteEntry) => {
    setEditingKey(entry.key);
    setDraft(entry.content);
  };

  const commitEdit = (entry: NoteEntry) => {
    if (entry.kind === 'lesson') {
      if (draft.trim()) saveNote(entry.targetId, draft);
      else deleteNote(entry.targetId);
    } else {
      if (draft.trim()) saveTopicNote(entry.targetId, draft);
      else deleteTopicNote(entry.targetId);
    }
    setEditingKey(null);
    setDraft('');
  };

  const totalBookmarks = bookmarkedLessons.length + bookmarkedTopics.length;
  const showNotes = tab === 'all' || tab === 'notes';
  const showBookmarks = tab === 'all' || tab === 'bookmarks';
  const showDifficult = tab === 'all' || tab === 'difficult';

  return (
    <div className="scroll-pane flex-1">
      <div className="mx-auto flex max-w-[1040px] flex-col gap-6 p-4 md:p-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text-primary)]">
              Notes &amp; bookmarks
            </h1>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-[66ch]">
              Review, search, edit, or delete all personal notes, bookmarked lessons, and difficult roadmap concepts stored in this browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Badge tone="accent" className="font-mono-tabular">{allNotes.length} notes</Badge>
            <Badge tone="neutral" className="font-mono-tabular">{totalBookmarks} bookmarks</Badge>
            <Badge tone={difficultItems.length > 0 ? 'warn' : 'neutral'} className="font-mono-tabular">
              {difficultItems.length} difficult
            </Badge>
          </div>
        </header>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter saved study items">
            {([
              ['all', 'All'],
              ['notes', `Notes (${allNotes.length})`],
              ['bookmarks', `Bookmarks (${totalBookmarks})`],
              ['difficult', `Difficult (${difficultItems.length})`],
            ] as Array<[NotesTab, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={clsx(
                  'pressable h-8 rounded-[var(--radius-sm)] border px-3 text-xs font-medium cursor-pointer',
                  tab === id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover-border',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-[260px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter notes or bookmarks..."
              aria-label="Filter notes or bookmarks"
              className="pl-8 h-8 text-xs"
            />
          </div>
        </div>

        {showNotes ? (
          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <NotebookPen className="h-4 w-4 text-[var(--accent)]" />
              <span>Personal notes</span>
            </h2>
            {filteredNotes.length === 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-muted)]">
                {allNotes.length === 0
                  ? 'No personal notes saved yet. Open any lesson or roadmap topic to write notes while studying.'
                  : 'No notes match your search filter.'}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredNotes.map((entry) => {
                  const isEditing = editingKey === entry.key;
                  return (
                    <article
                      key={entry.key}
                      className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-[var(--text-muted)]">{entry.subtitle}</div>
                          <button
                            type="button"
                            onClick={() =>
                              entry.kind === 'lesson'
                                ? onOpenLesson(entry.targetId)
                                : onOpenTopic(entry.targetId)
                            }
                            className="pressable mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer text-left"
                          >
                            <span>{entry.title}</span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {!isEditing ? (
                            <Button variant="secondary" size="sm" onClick={() => startEdit(entry)}>
                              Edit
                            </Button>
                          ) : null}
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete note for ${entry.title}`}
                            onClick={() =>
                              entry.kind === 'lesson'
                                ? deleteNote(entry.targetId)
                                : deleteTopicNote(entry.targetId)
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                          </Button>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="flex flex-col gap-2">
                          <Textarea
                            rows={4}
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            aria-label={`Edit note for ${entry.title}`}
                            className="text-xs"
                          />
                          <div className="flex items-center gap-2">
                            <Button variant="primary" size="sm" onClick={() => commitEdit(entry)}>
                              Save changes
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingKey(null);
                                setDraft('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-[var(--text-secondary)]">
                          {entry.content}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {showBookmarks ? (
          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Bookmark className="h-4 w-4 text-[var(--accent-secondary)]" />
              <span>Bookmarked lessons &amp; topics</span>
            </h2>
            {bookmarkedLessons.length === 0 && bookmarkedTopics.length === 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-muted)]">
                {totalBookmarks === 0
                  ? 'No bookmarks yet. Click Bookmark on any lesson or topic to save it here for quick revision.'
                  : 'No bookmarks match your search filter.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {bookmarkedLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="min-w-0 text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--accent)] font-medium">
                        <BookOpen className="h-3 w-3" />
                        <span>Deep lesson · {lesson.estimatedMinutes}m</span>
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                        {lesson.title}
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove bookmark for ${lesson.title}`}
                      onClick={() => toggleBookmark(lesson.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </Button>
                  </div>
                ))}
                {bookmarkedTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic.id)}
                      className="min-w-0 text-left cursor-pointer group"
                    >
                      <div className="text-[11px] text-[var(--text-muted)] font-medium">
                        Roadmap §{topic.sectionNumber}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] truncate">
                        {topic.title}
                      </div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove bookmark for ${topic.title}`}
                      onClick={() => toggleTopicBookmark(topic.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {showDifficult ? (
          <section className="flex flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <AlertCircle className="h-4 w-4 text-[var(--status-warn)]" />
              <span>Difficult concepts for revision</span>
            </h2>
            {difficultItems.length === 0 ? (
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-muted)]">
                {difficultTopics.length === 0
                  ? 'No concepts marked difficult yet. Flag challenging topics inside any Roadmap Topic page to build a focused review queue.'
                  : 'No difficult concepts match your search filter.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {difficultItems.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--status-warn-border)] bg-[var(--status-warn-soft)] px-3.5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic.id)}
                      className="min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-[11px] font-medium text-[var(--status-warn)]">
                        §{topic.sectionNumber} · {topic.subsectionTitle}
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] truncate">
                        {topic.title}
                      </div>
                    </button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleDifficultTopic(topic.id)}
                    >
                      Clear
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}
