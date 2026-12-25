import clsx from 'clsx';

export function BrandMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent)]',
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.58)}
        height={Math.round(size * 0.58)}
        viewBox="0 0 16 16"
        fill="none"
      >
        <rect
          x="1.75"
          y="1.75"
          width="4.75"
          height="4.75"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect
          x="9.5"
          y="1.75"
          width="4.75"
          height="4.75"
          rx="1"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect x="5.625" y="9.5" width="4.75" height="4.75" rx="1" fill="currentColor" />
        <path
          d="M4.125 6.5V8H11.875V6.5M8 8V9.5"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
