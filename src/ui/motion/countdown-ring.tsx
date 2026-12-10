import { UNDO_WINDOW_MS } from './tokens';

/** M-11: depletes over the undo window (`.countdown-ring` in theme.css). */
export function CountdownRing() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="countdown-ring size-5 -rotate-90">
      <circle cx="10" cy="10" r="8" fill="none" stroke="var(--border)" strokeWidth="2" />
      <circle
        cx="10"
        cy="10"
        r="8"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeDasharray="50.27"
        style={{ animationDuration: `${UNDO_WINDOW_MS}ms` }}
      />
    </svg>
  );
}
