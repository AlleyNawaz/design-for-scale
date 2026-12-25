import clsx from 'clsx';
import { ArrowRight } from 'lucide-react';
import type { StructuredDiagram as StructuredDiagramData } from '@/domain/lesson-v2-schema';

function toneClasses(tone?: 'default' | 'accent' | 'ok' | 'warn' | 'danger') {
  switch (tone) {
    case 'accent':
      return 'border-[var(--accent-border)] bg-[var(--accent-soft)]';
    case 'ok':
      return 'border-[var(--status-ok-border)] bg-[var(--status-ok-soft)]';
    case 'warn':
      return 'border-[var(--status-warn-border)] bg-[var(--status-warn-soft)]';
    case 'danger':
      return 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)]';
    default:
      return 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]';
  }
}

export function StructuredDiagram({ diagram }: { diagram: StructuredDiagramData }) {
  return (
    <figure className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--text-primary)]">{diagram.title}</span>
        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          {diagram.kind}
        </span>
      </div>

      <div className="overflow-x-auto p-4">
        {diagram.table ? (
          <table className="w-full min-w-[460px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                {diagram.table.headers.map((h) => (
                  <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {diagram.table.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className={clsx(
                        'px-3 py-2',
                        ci === 0
                          ? 'font-medium text-[var(--text-primary)] whitespace-nowrap'
                          : 'text-[var(--text-secondary)]',
                      )}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : diagram.messages && diagram.messages.length > 0 ? (
          <ol className="flex min-w-[420px] flex-col gap-2">
            {diagram.messages.map((msg, i) => (
              <li
                key={i}
                className="flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              >
                <span className="font-mono-tabular font-medium text-[var(--text-primary)]">{msg.from}</span>
                <span className="flex items-center gap-1 text-[var(--accent)]">
                  <span className="font-mono-tabular">{msg.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </span>
                <span className="font-mono-tabular font-medium text-[var(--text-primary)]">{msg.to}</span>
              </li>
            ))}
          </ol>
        ) : diagram.items && diagram.items.length > 0 ? (
          <div
            className={clsx(
              diagram.kind === 'memory'
                ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 min-w-[320px]'
                : 'flex flex-col md:flex-row md:items-stretch gap-2 min-w-[280px]',
            )}
          >
            {diagram.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 md:flex-1 min-w-0">
                <div
                  className={clsx(
                    'flex-1 rounded-[var(--radius-sm)] border px-3 py-2.5 min-w-0',
                    toneClasses(item.tone),
                  )}
                >
                  <div className="font-mono-tabular text-[11.5px] font-semibold text-[var(--text-primary)] break-words">
                    {item.label}
                  </div>
                  {item.detail ? (
                    <div className="mt-1 text-[11px] leading-snug text-[var(--text-secondary)]">
                      {item.detail}
                    </div>
                  ) : null}
                </div>
                {diagram.kind !== 'memory' && idx < diagram.items!.length - 1 ? (
                  <ArrowRight
                    aria-hidden="true"
                    className="hidden md:block h-4 w-4 shrink-0 text-[var(--accent)]"
                  />
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <figcaption className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
        <strong className="text-[var(--text-primary)]">{diagram.caption}</strong>{' '}
        {diagram.explanation}
      </figcaption>
    </figure>
  );
}
