import { Button } from '@/components/ui/button';
import type { LabId } from '@/data/curriculum/types';

export function LessonPracticeNext({
  lessonId,
  labId,
  onOpenPractice,
  onOpenLab,
}: {
  lessonId: string;
  labId?: string;
  onOpenPractice?: (lessonId: string) => void;
  onOpenLab?: (labId: LabId) => void;
}) {
  return (
    <section id="practice-next" className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-[var(--text-primary)]">Practice next</h2>
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        After the knowledge check, apply this lesson: retry missed questions, try a related challenge, or open a lab.
        Completing a quiz is practice activity, not mastery.
      </p>
      <div className="flex flex-wrap gap-2">
        {onOpenPractice ? (
          <Button variant="primary" size="sm" onClick={() => onOpenPractice(lessonId)}>
            Practice this lesson
          </Button>
        ) : null}
        {labId && onOpenLab ? (
          <Button variant="secondary" size="sm" onClick={() => onOpenLab(labId as LabId)}>
            Open related lab
          </Button>
        ) : null}
      </div>
    </section>
  );
}
