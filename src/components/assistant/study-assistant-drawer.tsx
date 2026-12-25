import { Drawer } from '@base-ui/react/drawer';
import clsx from 'clsx';
import { BookOpen, Send, Sparkles, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import {
  localCurriculumAssistant,
  type AssistantMode,
  type AssistantReply,
} from '@/domain/assistant';
import { useLearning } from '@/state/learning-store';

const MODES: Array<{ id: AssistantMode; label: string }> = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'technical', label: 'Technical' },
  { id: 'interview', label: 'Interview' },
  { id: 'architect', label: 'Architect' },
  { id: 'practice', label: 'Practice' },
];

interface ChatTurn {
  id: string;
  question: string;
  reply: AssistantReply;
}

export function StudyAssistantDrawer({
  open,
  onOpenChange,
  activeLessonId,
  onOpenLesson,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeLessonId?: string | null;
  onOpenLesson: (lessonId: string) => void;
}) {
  const { weakLessonIds } = useLearning();
  const [mode, setMode] = useState<AssistantMode>('beginner');
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const ask = (promptText: string, overrideMode = mode) => {
    const clean = promptText.trim();
    if (!clean) return;
    const reply = localCurriculumAssistant.answer({
      question: clean,
      mode: overrideMode,
      activeLessonId,
      weakLessonIds,
    });
    setTurns((prev) => [
      { id: `${Date.now()}-${prev.length}`, question: clean, reply },
      ...prev,
    ]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Backdrop className="ui-backdrop fixed inset-0 z-50" />
        <Drawer.Popup className="ui-drawer-popup fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[84dvh] w-full max-w-[640px] flex-col outline-none">
          <div className="flex justify-center pt-2.5 pb-1 shrink-0">
            <div className="h-1 w-9 rounded-full bg-[var(--border-strong)]" />
          </div>

          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                  Study tutor
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  Grounded in verified local curriculum (offline mode)
                </div>
              </div>
            </div>
            <Drawer.Close
              aria-label="Close study tutor"
              className="pressable inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] cursor-pointer hover-surface hover-text"
            >
              <X className="h-4 w-4" />
            </Drawer.Close>
          </div>

          {/* Teaching modes */}
          <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-subtle)] px-4 py-2 shrink-0" data-base-ui-swipe-ignore>
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={clsx(
                  'pressable h-7 rounded-full px-3 text-xs font-medium whitespace-nowrap cursor-pointer border',
                  mode === m.id
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-transparent bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover-text',
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Conversation */}
          <div className="scroll-pane flex-1 px-4 py-3 flex flex-col gap-3" data-base-ui-swipe-ignore>
            {turns.length === 0 ? (
              <div className="flex flex-col gap-2 py-2">
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  Ask about any concept, failure mode, or interview question. Responses cite verified lessons and never fabricate citations.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    'Explain Redis cache stampede',
                    'How do B-Trees vs LSM trees compare?',
                    'What is a fencing token in Raft?',
                    'What should I review next?',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => ask(prompt)}
                      className="pressable rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] cursor-pointer hover-border"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              turns.map((turn) => (
                <div key={turn.id} className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {turn.question}
                    </span>
                    <Badge tone="accent" className="capitalize">{turn.reply.mode}</Badge>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {turn.reply.text}
                  </p>
                  <ul className="flex flex-col gap-1 pl-4 list-disc text-xs leading-relaxed text-[var(--text-secondary)]">
                    {turn.reply.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-[var(--text-muted)]">{turn.reply.followUp}</p>
                  {turn.reply.citations.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
                      {turn.reply.citations.map((c) => (
                        <button
                          key={c.lessonId}
                          type="button"
                          onClick={() => {
                            onOpenLesson(c.lessonId);
                            onOpenChange(false);
                          }}
                          className="pressable inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)] cursor-pointer hover-border"
                        >
                          <BookOpen className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">{c.title}</span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--border-subtle)] px-4 pt-3 pb-1 shrink-0" data-base-ui-swipe-ignore>
            <Input
              placeholder="Ask about caching, Raft, B-Trees, HTTP/3…"
              value={input}
              maxLength={400}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button type="submit" variant="primary" size="icon" aria-label="Send question" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </Drawer.Popup>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
