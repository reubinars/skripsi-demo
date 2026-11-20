/* Teacher's red-pen marks, drawn as strokes so they can write themselves in. */

export function TickMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`pen-mark tick-mark ${className}`}
      viewBox="0 0 48 44"
      aria-hidden="true"
    >
      <path pathLength={1} d="M5 25c4 3 8 8 11 14 6-13 14-24 27-35" />
    </svg>
  );
}

export function CrossMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`pen-mark cross-mark ${className}`}
      viewBox="0 0 48 44"
      aria-hidden="true"
    >
      <path pathLength={1} d="M9 7c9 9 19 19 30 31" />
      <path
        pathLength={1}
        className="second-stroke"
        d="M38 6C28 16 18 27 8 38"
      />
    </svg>
  );
}

export function RingMark() {
  return (
    <svg
      className="pen-mark ring-mark"
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      <path
        pathLength={1}
        d="M70 12C38 6 10 30 12 64c2 32 34 50 64 42 28-8 40-38 30-64-7-18-24-30-46-30"
      />
    </svg>
  );
}
