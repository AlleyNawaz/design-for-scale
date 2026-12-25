import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function CodeBlock({
  code,
  language,
  title,
  expectedOutput,
}: {
  code: string;
  language: string;
  title?: string;
  expectedOutput?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('Snippet copied');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error('Clipboard unavailable');
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--code-border)] bg-[var(--code-bg)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--code-border)] px-3 py-1.5 text-[11px] text-[var(--text-muted)]">
        <span className="truncate font-mono-tabular">
          {title ? `${title} · ${language}` : language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="pressable inline-flex min-w-[64px] items-center justify-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] cursor-pointer hover-surface hover-text"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[var(--status-ok)]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[12.5px] leading-[1.6] font-mono-tabular text-[var(--text-primary)]">
        <code>{code}</code>
      </pre>
      {expectedOutput ? (
        <div className="border-t border-[var(--code-border)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
          <div className="text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
            Expected output
          </div>
          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono-tabular text-[12px] leading-relaxed text-[var(--status-ok)]">
            <code>{expectedOutput}</code>
          </pre>
        </div>
      ) : null}
    </div>
  );
}
