import { BookOpen, ChevronRight, Globe, School } from "lucide-react";
import { Card } from "~/components/ui/card";
import { cn } from "~/lib/utils";

// Grey shimmer blocks, like the Vercel dashboard while a card loads.
export function Bone({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden
      style={style}
      className={cn("skeleton block h-3", className)}
    />
  );
}

// A bone inside one line box of row text: 20px for 14px text, 18.5px for the 13px meta lines.
function Line({
  className,
  box,
  small = false,
}: {
  className?: string;
  box?: string;
  small?: boolean;
}) {
  return (
    <span
      className={cn("flex items-center", small ? "h-[18.5px]" : "h-5", box)}
    >
      <Bone className={className} />
    </span>
  );
}

export function OverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your classes"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <div className="flex gap-2">
        <Bone className="h-10 flex-1 rounded-md" />
        <Bone className="hidden h-10 w-20 rounded-md sm:block" />
        <Bone className="h-10 w-28 rounded-md" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <div>
            <Bone className="mb-3 h-3.5 w-20" />
            <Card className="p-4">
              <Bone className="w-24" />
              <Bone className="mt-4 h-8 w-28" />
              <Bone className="mt-3 h-2 w-full rounded-full" />
              <div className="mt-5 flex flex-col gap-4">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="flex justify-between">
                    <Bone className="w-32" />
                    <Bone className="w-12" />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
        <div className="@container order-1 min-w-0 lg:order-2">
          <Bone className="mb-3 h-3.5 w-16" />
          <div className="grid gap-4 @2xl:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Card key={i} className="flex flex-col gap-3 p-4">
                <div className="flex items-center gap-3">
                  <Bone className="size-8 rounded-full" />
                  <div className="flex-1">
                    <Bone className="w-36" />
                    <Bone className="mt-2 w-24" />
                  </div>
                  <Bone className="h-6 w-20 rounded-full" />
                  <Bone className="size-8 rounded-full" />
                </div>
                <div>
                  <Bone className="w-16" />
                  <Bone className="mt-2 w-32" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Same tracks as the loaded rows, so nothing shifts when the data arrives.
export function ListSkeleton({
  rows = 5,
  columns = false,
}: {
  rows?: number;
  columns?: boolean;
}) {
  return (
    <Card className="@container divide-y overflow-hidden">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className={cn(
            "grid items-center gap-x-3 px-4 py-3",
            columns
              ? "grid-cols-[32px_minmax(0,1fr)_32px_16px] @md:grid-cols-[32px_minmax(0,1.2fr)_minmax(0,1fr)_32px_16px] @2xl:grid-cols-[32px_minmax(0,1.2fr)_minmax(176px,1fr)_minmax(0,1fr)_32px_16px]"
              : "grid-cols-[32px_minmax(0,1fr)_56px]",
          )}
        >
          <Bone className="size-8 rounded-full" />
          <div>
            <Line className="w-40 max-w-full" />
            <Line small className="w-20" />
            {/* Phone rows carry the mark and rank as a third line. */}
            {columns && <Line small className="w-24" box="mt-0.5 @md:hidden" />}
          </div>
          {columns && (
            <div className="hidden @md:block">
              <Line className="w-14" />
              <Line small className="w-32" box="mt-0.5" />
            </div>
          )}
          {columns && (
            <Bone className="hidden h-6 w-20 justify-self-start rounded-full @2xl:block" />
          )}
          {columns ? (
            <>
              <Bone className="size-8 rounded-full" />
              <ChevronRight
                aria-hidden
                className="text-muted-foreground/50 size-4"
              />
            </>
          ) : (
            <Bone className="ml-auto w-12" />
          )}
        </div>
      ))}
    </Card>
  );
}

// The same tracks as LeaderboardTable; the class view has no Class column.
const TABLE = {
  class:
    "grid-cols-[40px_minmax(0,1fr)_auto] md:grid-cols-[64px_minmax(0,1.4fr)_minmax(0,1fr)_72px]",
  wide: "grid-cols-[40px_minmax(0,1fr)_auto] md:grid-cols-[64px_minmax(0,1.3fr)_minmax(0,1.5fr)_minmax(0,0.9fr)_72px]",
};

const SCOPES = [
  ["class", "Class", BookOpen],
  ["school", "School", School],
  ["global", "District", Globe],
] as const;

// Static UI (scope switch, toggle frame, labels, headings) renders for real; only
// the data is grey, so nothing swaps from a block to a control when it loads.
export function RankingsSkeleton({
  scope,
}: {
  scope: (typeof SCOPES)[number][0];
}) {
  const mode: keyof typeof TABLE = scope === "class" ? "class" : "wide";
  const tracks = TABLE[mode];
  const name = SCOPES.find(([value]) => value === scope)![1];
  const labels = [
    `Your ${name.toLowerCase()} rank`,
    "Your mark",
    `${name} average`,
    "Students",
  ];
  return (
    <div
      role="status"
      aria-label="Loading leaderboard"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <Bone className="size-9 rounded-full" />
          <div>
            <Line box="h-6" className="h-4 w-44" />
            <Line small className="w-56" />
          </div>
        </div>
        <div aria-hidden className="flex flex-wrap items-center gap-2">
          <div className="bg-secondary inline-flex h-10 items-center gap-0.5 rounded-lg p-1 max-sm:w-full">
            {SCOPES.map(([value, label, Icon]) => (
              <span
                key={value}
                className={cn(
                  "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap [&_svg]:size-3.5",
                  value === scope
                    ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)] dark:bg-[#2e2e2e] dark:shadow-none"
                    : "text-muted-foreground",
                )}
              >
                <Icon /> {label}
              </span>
            ))}
          </div>
          <span className="bg-card flex h-10 items-center justify-between gap-2.5 rounded-md border px-3 text-[13px] font-medium max-sm:w-full">
            Anonymous
            <Bone className="h-5 w-8 rounded-full" />
          </span>
        </div>
      </div>
      <Card className="mt-5 overflow-hidden">
        <div className="grid grid-cols-2 border-b md:grid-cols-4">
          {labels.map((label, i) => (
            <div
              key={label}
              className={cn(
                "px-4 py-4",
                i % 2 === 1 && "border-l",
                i >= 2 && "max-md:border-t",
                i >= 1 && "md:border-l",
              )}
            >
              <p className="text-muted-foreground truncate text-[13px] font-medium">
                {label}
              </p>
              <Line
                box="mt-1 h-9 md:h-10"
                className="h-7 w-16 md:h-8 md:w-20"
              />
              <Line box="mt-0.5 h-4" className="h-2.5 w-20" />
            </div>
          ))}
        </div>
        {/* Matches the distribution chart: caption, plot height, axis gutter, flush bars. */}
        <div className="px-4 pt-4 pb-3">
          <div className="text-muted-foreground mb-3 flex h-4 items-center justify-between text-xs">
            <span>Mark distribution</span>
            <Bone className="w-40" />
          </div>
          <div className="mt-6 grid grid-cols-[28px_1fr] gap-2">
            <span />
            <div>
              <div
                className="grid h-44 items-end gap-1 sm:h-52 sm:gap-1.5"
                style={{ gridTemplateColumns: "repeat(11, minmax(0, 1fr))" }}
              >
                {[8, 20, 35, 25, 45, 60, 80, 70, 90, 55, 40].map((h, i) => (
                  <Bone
                    key={i}
                    className="w-full rounded-none rounded-t-[3px]"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <Line box="mt-2 h-4" className="h-2.5 w-full" />
            </div>
          </div>
        </div>
      </Card>
      <div className="mt-8 mb-3 flex h-5 items-center justify-between">
        <h2 className="text-sm font-semibold">{name} rankings</h2>
        <Bone className="hidden w-56 sm:block" />
      </div>
      <Card className="overflow-hidden">
        <div
          className={cn(
            "text-muted-foreground bg-background/60 hidden gap-4 border-b px-4 py-2 text-xs font-medium md:grid",
            tracks,
          )}
        >
          <span>Rank</span>
          <span>Mark</span>
          {mode !== "class" && <span>Class</span>}
          <span>Out of 100</span>
          <span className="text-right">Synced</span>
        </div>
        <div className="divide-y">
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className={cn(
                "grid items-center gap-x-3 gap-y-0.5 px-4 py-2.5 md:h-[45px] md:gap-x-4 md:py-0",
                tracks,
              )}
            >
              <Line className="w-7" />
              <Line className="w-14" />
              <Line
                small
                box={cn(
                  "col-span-2 col-start-2 row-start-2 md:hidden",
                  mode === "class" && "max-md:hidden",
                )}
                className="w-32"
              />
              {mode !== "class" && (
                <div className="hidden md:block">
                  <Bone className="w-24" />
                </div>
              )}
              <div className="hidden md:block">
                <Bone className="h-1.5 w-full max-w-[160px] rounded-full" />
              </div>
              <Line
                small
                box={cn(
                  "col-start-3 row-start-1 justify-end md:col-start-auto md:row-start-auto",
                )}
                className="w-12"
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
