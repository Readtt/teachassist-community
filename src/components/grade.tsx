import { markTone, toMark, toneDot, type Tone } from "~/lib/format";
import { cn } from "~/lib/utils";

const ringColor: Record<Tone, string> = {
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  none: "var(--subtle)",
};

// The small circular status icon in the corner of Vercel project cards, filled to the mark.
export function GradeRing({
  mark,
  className,
}: {
  mark: string | number | null;
  className?: string;
}) {
  const value = toMark(mark);
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <span
      className={cn(
        // Framed like the status button on Vercel's deployment rows, so the
        // arc reads as a gauge rather than a spinner.
        "bg-card inline-flex size-8 shrink-0 items-center justify-center rounded-full border",
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-5 -rotate-90">
        {/* Dashed with no mark yet, so it never reads as an empty score. */}
        <circle
          cx="12"
          cy="12"
          r={r}
          fill="none"
          stroke="var(--border)"
          strokeWidth="2.5"
          strokeDasharray={value == null ? "2.4 2.6" : undefined}
        />
        {value != null && (
          <circle
            cx="12"
            cy="12"
            r={r}
            fill="none"
            stroke={ringColor[markTone(value)]}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${(Math.min(100, Math.max(0, value)) / 100) * c} ${c}`}
          />
        )}
      </svg>
    </span>
  );
}

// Vercel's deployment status: a coloured dot followed by a label.
export function StatusDot({
  mark,
  className,
}: {
  mark: string | number | null;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2.5 shrink-0 rounded-full",
        toneDot[markTone(mark)],
        className,
      )}
    />
  );
}
