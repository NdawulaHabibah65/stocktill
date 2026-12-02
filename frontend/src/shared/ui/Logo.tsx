interface LogoProps {
  className?: string;
  /** Show the wordmark next to the mark. */
  withName?: boolean;
  tone?: 'light' | 'dark';
}

export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="StockTill">
      <rect width="48" height="48" rx="12" fill="#12302b" />
      <rect x="10" y="26" width="7" height="12" rx="2" fill="#b2d6c5" />
      <rect x="20.5" y="19" width="7" height="19" rx="2" fill="#82bba2" />
      <rect x="31" y="10" width="7" height="28" rx="2" fill="#ffb81c" />
    </svg>
  );
}

export function Logo({ className = '', withName = true, tone = 'dark' }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      {withName && (
        <span
          className={`font-display text-xl font-bold tracking-tight ${
            tone === 'light' ? 'text-white' : 'text-ink'
          }`}
        >
          StockTill
        </span>
      )}
    </span>
  );
}
