import { cn } from "~/lib/utils";

// TA Community mark: blue rounded tile with three rising bars (grades + rank).
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={cn("size-6 shrink-0", className)}
    >
      <path
        d="M3.5 0h9A3.5 3.5 0 0 1 16 3.5v9a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 0 12.5v-9A3.5 3.5 0 0 1 3.5 0Z"
        fill="#0070F3"
      />
      <path d="M3 9h2v3H3zM7 6h2v6H7zM11 3h2v9h-2z" fill="#fff" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-semibold tracking-tight",
        className,
      )}
    >
      <LogoMark className="size-6" />
      <span>TA Community</span>
    </span>
  );
}

// Default avatar: a soft gradient circle, like Vercel's generated avatars.
export function Avatar({
  seed,
  className,
}: {
  seed: string;
  className?: string;
}) {
  let hash = 0;
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const hue = hash % 360;
  return (
    <span
      aria-hidden
      className={cn("inline-block size-6 shrink-0 rounded-full", className)}
      style={{
        backgroundImage: `linear-gradient(135deg, hsl(${hue} 85% 62%), hsl(${(hue + 60) % 360} 85% 52%))`,
      }}
    />
  );
}
