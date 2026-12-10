// Display helpers shared by the dashboard and the leaderboards.

export type Tone = "success" | "warning" | "danger" | "none";

export function toMark(value: string | number | null | undefined) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function formatMark(
  value: string | number | null | undefined,
  digits = 1,
) {
  const mark = toMark(value);
  return mark == null ? "—" : `${mark.toFixed(digits)}%`;
}

export function markTone(value: string | number | null | undefined): Tone {
  const mark = toMark(value);
  if (mark == null) return "none";
  if (mark >= 80) return "success";
  if (mark >= 60) return "warning";
  return "danger";
}

export const toneDot: Record<Tone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  none: "bg-subtle/60",
};

export function timeAgo(
  date: Date | string | null | undefined,
  now = Date.now(),
) {
  if (!date) return "never";
  const seconds = Math.max(
    0,
    Math.floor((now - new Date(date).getTime()) / 1000),
  );
  if (seconds < 60) return "just now";
  const units: [number, string][] = [
    [31536000, "y"],
    [2592000, "mo"],
    [604800, "w"],
    [86400, "d"],
    [3600, "h"],
    [60, "m"],
  ];
  for (const [size, unit] of units) {
    if (seconds >= size) return `${Math.floor(seconds / size)}${unit} ago`;
  }
  return "just now";
}

export const SYNC_COOLDOWN_MS = 12 * 60 * 60 * 1000;

// syncTA allows one manual sync every 12 hours; show when the next one opens.
export function nextSyncIn(lastSynced: Date | string | null, now = Date.now()) {
  if (!lastSynced) return null;
  const ms = new Date(lastSynced).getTime() + SYNC_COOLDOWN_MS - now;
  if (ms <= 0) return null;
  // Round up to whole minutes first, so 5h 59.5m reads "6h 0m" rather than "5h 60m".
  const total = Math.ceil(ms / 60000);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

// "MCV4U1-02" -> "MCV"; the tile on class cards, like a project avatar.
export function courseMonogram(code: string) {
  return (
    code
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "?"
  );
}

export function plural(n: number, word: string, many = `${word}s`) {
  return `${n.toLocaleString("en-CA")} ${n === 1 ? word : many}`;
}
