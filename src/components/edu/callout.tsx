import clsx from 'clsx';
import { AlertTriangle, Info, Lightbulb, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

export type CalloutTone = 'misconception' | 'warning' | 'tip' | 'insight';

const CONFIG: Record<
  CalloutTone,
  { icon: typeof Info; label: string; border: string; bg: string; text: string }
> = {
  misconception: {
    icon: ShieldAlert,
    label: 'Common misconception',
    border: 'border-[var(--status-danger-border)]',
    bg: 'bg-[var(--status-danger-soft)]',
    text: 'text-[var(--status-danger)]',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Failure risk',
    border: 'border-[var(--status-warn-border)]',
    bg: 'bg-[var(--status-warn-soft)]',
    text: 'text-[var(--status-warn)]',
  },
  tip: {
    icon: Lightbulb,
    label: 'Engineering tip',
    border: 'border-[var(--status-ok-border)]',
    bg: 'bg-[var(--status-ok-soft)]',
    text: 'text-[var(--status-ok)]',
  },
  insight: {
    icon: Info,
    label: 'Key takeaway',
    border: 'border-[var(--accent-border)]',
    bg: 'bg-[var(--accent-soft)]',
    text: 'text-[var(--accent)]',
  },
};

export function Callout({
  tone,
  title,
  children,
  className,
}: {
  tone: CalloutTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const cfg = CONFIG[tone];
  const Icon = cfg.icon;

  return (
    <aside
      className={clsx(
        'rounded-[var(--radius-md)] border px-4 py-3 text-[13px] leading-relaxed',
        cfg.border,
        cfg.bg,
        className,
      )}
    >
      <div className={clsx('flex items-center gap-1.5 text-xs font-semibold', cfg.text)}>
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span>{title ?? cfg.label}</span>
      </div>
      <div className="mt-1.5 text-[var(--text-primary)]">{children}</div>
    </aside>
  );
}
