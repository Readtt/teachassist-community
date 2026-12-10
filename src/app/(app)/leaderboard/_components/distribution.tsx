import { BarChart3 } from "lucide-react";
import { EmptyState } from "~/components/empty-state";
import { cn } from "~/lib/utils";

type Bucket = { from: number; to: number; count: number };

// Mark distribution in the chart slot of Vercel's Analytics card: thin gridlines,
// small axis labels, and the bucket holding your mark in brand blue.
export default function Distribution({
  buckets,
  myMark,
  average,
}: {
  buckets: Bucket[];
  myMark: number | null;
  average: number | null;
}) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const ticks = niceTicks(max);
  const lastTick = ticks[ticks.length - 1]!;
  // Headroom above the top gridline so the "You" pill clears it.
  const top = lastTick * 1.15;
  const total = buckets.reduce((s, b) => s + b.count, 0);
  const mine =
    myMark == null
      ? -1
      : buckets.findIndex(
          (b) =>
            myMark >= b.from && (b.to === 100 ? myMark <= 100 : myMark < b.to),
        );

  return (
    <figure className="px-4 pt-4 pb-3">
      <figcaption className="text-muted-foreground mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>Mark distribution</span>
        {total > 0 && (
          <span className="flex items-center gap-4">
            {mine >= 0 && (
              <span className="flex items-center gap-1.5">
                <span aria-hidden className="bg-brand size-2 rounded-sm" /> Your
                range
              </span>
            )}
            {average != null && (
              <span className="tabular flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="text-foreground/70 h-3 w-0.5 bg-[repeating-linear-gradient(to_bottom,currentColor_0_3px,transparent_3px_5px)]"
                />
                Average {average.toFixed(1)}%
              </span>
            )}
          </span>
        )}
      </figcaption>
      {total === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No marks posted yet"
          className="py-8"
        >
          The distribution appears once students here have a mark.
        </EmptyState>
      ) : (
        <div className="mt-6 grid grid-cols-[28px_1fr] gap-2">
          <div className="text-muted-foreground tabular relative h-44 text-[11px] sm:h-52">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute right-0"
                style={{
                  bottom: `${(t / top) * 100}%`,
                  transform: "translateY(50%)",
                }}
              >
                {t}
              </span>
            ))}
          </div>
          <div>
            <div className="relative h-44 sm:h-52">
              {ticks.map((t) => (
                <span
                  key={t}
                  aria-hidden
                  className="bg-chart-grid absolute inset-x-0 h-px"
                  style={{ bottom: `${(t / top) * 100}%` }}
                />
              ))}
              {average != null && (
                <span
                  aria-hidden
                  className="border-foreground/70 pointer-events-none absolute inset-y-0 z-10 -ml-px border-l-2 border-dashed"
                  style={{ left: `${averageX(average, buckets.length)}%` }}
                />
              )}
              <ol
                aria-label="Number of students in each mark range"
                className="absolute inset-0 grid items-end gap-1 sm:gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))`,
                }}
              >
                {buckets.map((b, i) => (
                  <li
                    key={b.from}
                    aria-label={`${label(b)}: ${b.count} student${b.count === 1 ? "" : "s"}${i === mine ? " (your range)" : ""}`}
                    className="relative flex h-full items-end"
                  >
                    {i === mine && (
                      <span
                        className={cn(
                          "bg-foreground text-background absolute z-10 rounded px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
                          // Edge buckets pin the tag to the plot so it never clips.
                          i === buckets.length - 1
                            ? "right-0"
                            : i === 0
                              ? "left-0"
                              : "left-1/2 -translate-x-1/2",
                        )}
                        style={{
                          bottom: `calc(${(b.count / top) * 100}% + 6px)`,
                        }}
                      >
                        You · {shortRange(b)}
                      </span>
                    )}
                    <span
                      className={cn(
                        "w-full rounded-t-[3px] transition-[height] duration-500",
                        i === mine
                          ? "bg-brand"
                          : "bg-brand/20 dark:bg-brand/40",
                      )}
                      style={{
                        height: b.count
                          ? `max(3px, ${(b.count / top) * 100}%)`
                          : 0,
                      }}
                    />
                  </li>
                ))}
              </ol>
            </div>
            {/* Phones label every other bar, so a faint tick marks each one. */}
            <div aria-hidden className="relative h-1 sm:hidden">
              {buckets.map((b, i) => (
                <span
                  key={b.from}
                  className="bg-border absolute top-0 h-1 w-px"
                  style={{ left: `${((i + 0.5) / buckets.length) * 100}%` }}
                />
              ))}
            </div>
            {/* Bars are equal-width buckets, so labels name each bucket rather than a linear scale. */}
            <div
              aria-hidden
              className="text-muted-foreground tabular relative mt-1 h-4 text-[11px] sm:mt-2"
            >
              {/* Each bar is labelled under its centre with the range it counts. */}
              {buckets.map((b, i) => (
                <span
                  key={b.from}
                  className={cn(
                    "absolute top-0 -translate-x-1/2 whitespace-nowrap",
                    // Phones keep both ends of the axis and never label two
                    // neighbouring bars; the "You" tag names your own range.
                    !phoneLabels(buckets.length, mine).has(i) &&
                      "max-sm:invisible",
                    i === mine && "text-foreground font-medium",
                  )}
                  style={{ left: `${((i + 0.5) / buckets.length) * 100}%` }}
                >
                  {shortRange(b)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </figure>
  );
}

// x position (in % of the plot) of a mark: the first bucket spans 0–50, the rest 5 points each.
function averageX(mark: number, count: number) {
  const slot = mark < 50 ? mark / 50 : 1 + (Math.min(mark, 100) - 50) / 5;
  return (slot / count) * 100;
}

function phoneLabels(count: number, mine: number) {
  const shown = new Set<number>([0, count - 1]);
  const fits = (i: number) => ![...shown].some((j) => Math.abs(i - j) < 2);
  if (mine >= 0 && fits(mine)) shown.add(mine);
  for (let i = 0; i < count; i++) if (fits(i)) shown.add(i);
  return shown;
}

// The axis and "You" tag name each bucket by its edges, histogram style: <50, 75–80, 95–100.
// Every bucket but the last stops just short of its upper edge.
function shortRange(b: Bucket) {
  return b.from === 0 ? "<50" : `${b.from}–${b.to}`;
}

function label(b: Bucket) {
  if (b.from === 0) return "Below 50%";
  return b.to === 100 ? `${b.from}% to 100%` : `${b.from}% to under ${b.to}%`;
}

function niceTicks(max: number) {
  const step =
    max <= 4 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : Math.ceil(max / 5 / 10) * 10;
  const ticks: number[] = [];
  for (let t = 0; t <= max + step - 1; t += step) {
    ticks.push(t);
    if (t >= max) break;
  }
  return ticks;
}
