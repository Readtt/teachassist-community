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
        <div className="order-1 lg:order-2">
          <Bone className="mb-3 h-3.5 w-16" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <Card key={i} className="flex flex-col gap-3 p-4">
                <div className="flex items-center gap-3">
                  <Bone className="size-8 rounded-full" />
                  <div className="flex-1">
                    <Bone className="w-36" />
                    <Bone className="mt-2 w-24" />
                  </div>
                  <Bone className="size-8 rounded-full" />
                </div>
                <Bone className="h-6 w-40 rounded-full" />
                <Bone className="w-16" />
                <Bone className="w-32" />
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
              ? "grid-cols-[32px_minmax(0,1fr)_32px] @md:grid-cols-[32px_minmax(0,1.2fr)_minmax(0,1fr)_32px] @2xl:grid-cols-[32px_minmax(0,240px)_minmax(0,1fr)_200px_32px]"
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
            <Bone className="hidden h-6 w-36 justify-self-start rounded-full @2xl:block" />
          )}
          {columns ? (
            <Bone className="size-5 justify-self-center rounded-full" />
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
    "grid-cols-[40px_minmax(0,1fr)_auto] md:grid-cols-[64px_240px_minmax(0,1fr)_120px]",
  wide: "grid-cols-[40px_minmax(0,1fr)_auto] md:grid-cols-[64px_240px_minmax(0,1fr)_minmax(0,1fr)_120px]",
};

export function RankingsSkeleton({
  mode = "wide",
}: {
  mode?: keyof typeof TABLE;
}) {
  const tracks = TABLE[mode];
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
        <div className="flex flex-wrap gap-2">
          <Bone className="h-10 w-full rounded-lg sm:w-64" />
          <Bone className="h-10 w-full rounded-md sm:w-32" />
        </div>
      </div>
      <Card className="mt-5 overflow-hidden">
        <div className="grid grid-cols-2 border-b md:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className={cn(
                "px-4 py-4",
                i % 2 === 1 && "border-l",
                i >= 2 && "max-md:border-t",
                i >= 1 && "md:border-l",
              )}
            >
              <Bone className="w-24" />
              <Bone className="mt-3 h-7 w-16" />
              <Bone className="mt-2 w-20" />
            </div>
          ))}
        </div>
        {/* Matches the distribution chart: caption, plot height, axis gutter, flush bars. */}
        <div className="px-4 pt-4 pb-3">
          <div className="mb-3 flex h-4 items-center justify-between">
            <Bone className="w-28" />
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
        <Bone className="h-3.5 w-28" />
        <Bone className="hidden w-56 sm:block" />
      </div>
      <Card className="overflow-hidden">
        <div className={cn("hidden gap-4 border-b px-4 py-2 md:grid", tracks)}>
          {(mode === "class" ? [10, 10, 16] : [10, 10, 16, 12]).map((w, i) => (
            <span key={i} className="flex h-4 items-center">
              <Bone className="h-2.5" style={{ width: `${w * 4}px` }} />
            </span>
          ))}
          <Line box="h-4 justify-end" className="h-2.5 w-12" />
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
                box="col-span-2 col-start-2 row-start-2 md:col-span-1 md:col-start-auto md:row-start-auto"
                className="w-32"
              />
              {mode !== "class" && (
                <div className="hidden md:block">
                  <Bone className="w-24" />
                </div>
              )}
              <Line
                small
                box="col-start-3 row-start-1 justify-end md:col-start-auto md:row-start-auto"
                className="w-12"
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
