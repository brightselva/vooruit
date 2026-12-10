const FIELDS = ['Balance', 'Equity', 'Margin', 'Free margin', 'Floating P/L'] as const;

/** Values arrive with the engine (E08-S03-T01). Until a session is open there is nothing to show. */
export function AccountBar() {
  return (
    <footer
      aria-label="Account"
      className="flex h-10 items-center gap-6 overflow-x-auto border-t border-border px-4 text-xs"
    >
      {FIELDS.map((label) => (
        <span key={label} className="flex shrink-0 items-baseline gap-2">
          <span className="text-muted-foreground">{label}</span>
          <span className="font-mono">—</span>
        </span>
      ))}
      <span className="ml-auto shrink-0 text-muted-foreground">Simulated · not financial advice</span>
    </footer>
  );
}
