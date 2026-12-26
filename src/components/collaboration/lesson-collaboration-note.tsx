import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { LESSON_DISCUSSION_CATEGORIES } from '@/data/collaboration';
import { loadCollaborationProgress, saveCollaborationProgress } from '@/domain/collaboration/progress';

export function LessonCollaborationNote({ lessonId }: { lessonId: string }) {
  const [note, setNote] = useState(() => loadCollaborationProgress().lessonNotes[lessonId] ?? '');
  const [saved, setSaved] = useState(false);

  return (
    <section id="v2-discussion" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-2 text-xs">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">Lesson reflection</h2>
      <p className="leading-relaxed text-[var(--text-secondary)]">
        Use these categories to think through the official lesson. Community discussion is unavailable until accounts
        and a shared database are configured. Your note stays in this browser and never changes the lesson.
      </p>
      <ul className="list-disc pl-5 text-[var(--text-secondary)]">
        {LESSON_DISCUSSION_CATEGORIES.map((category) => (
          <li key={category}>{category}</li>
        ))}
      </ul>
      <label className="text-[var(--text-primary)]" htmlFor={`lesson-note-${lessonId}`}>
        Private reflection for {lessonId}
      </label>
      <Textarea
        id={`lesson-note-${lessonId}`}
        rows={4}
        value={note}
        onChange={(event) => {
          setNote(event.target.value);
          setSaved(false);
        }}
      />
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          const progress = loadCollaborationProgress();
          saveCollaborationProgress({
            ...progress,
            lessonNotes: { ...progress.lessonNotes, [lessonId]: note },
          });
          setSaved(true);
        }}
      >
        Save private reflection
      </Button>
      {saved ? <p role="status">Reflection saved in this browser.</p> : null}
    </section>
  );
}
