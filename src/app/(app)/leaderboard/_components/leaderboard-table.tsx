import { StatusDot } from "~/components/grade";
import { Trophy } from "lucide-react";
import { EmptyState } from "~/components/empty-state";
import { Badge } from "~/components/ui/badge";
import { Card } from "~/components/ui/card";
import { formatMark, timeAgo } from "~/lib/format";
import { cn, schoolIdentifierToAcronym } from "~/lib/utils";
import { MarkKind } from "../../_components/class-card";
import type { getRankingsData } from "~/server/queries";
import PaginationControls, { PastEnd } from "./pagination-controls";

type Rankings = Awaited<ReturnType<typeof getRankingsData>>["data"]["rankings"];

// Desktop tracks sized to their content. There is no Student column: almost every
// row is anonymous, so a named student (and your You badge) follows the mark
// instead. The class view also drops Class, which would repeat the header.
// Proportional columns, like Vercel's Deployments list, so every column holds
// content and the meter sits close to the values it describes.
const TRACKS = {
  class: "md:grid-cols-[64px_minmax(0,1.4fr)_minmax(0,1fr)_72px]",
  wide: "md:grid-cols-[64px_minmax(0,1.3fr)_minmax(0,1.5fr)_minmax(0,0.9fr)_72px]",
};

function MarkBar({
  mark,
  isMe,
}: {
  mark: string | number | null;
  isMe: boolean;
}) {
  const pct = mark == null ? null : Number(mark);
  // No track without a mark, so an unmarked row never reads as a zero.
  const show = pct != null && Number.isFinite(pct);
  return (
    <div aria-hidden className="hidden items-center md:flex">
      {show && (
        <span className="bg-secondary relative h-1.5 w-full max-w-[160px] overflow-hidden rounded-full">
          <span
            className={cn(
              "absolute inset-y-0 left-0 rounded-full",
              isMe ? "bg-brand" : "bg-muted-foreground/30",
            )}
            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
          />
        </span>
      )}
    </div>
  );
}

// Modelled on Vercel's Deployments list: dense rows, status dot, mono identifiers, time on the right.
export default function LeaderboardTable({
  data,
  page,
  maxPages,
  pageSize,
  title,
  subTitle,
  totalRecords,
  mode,
}: {
  data: Rankings;
  page: number;
  maxPages: number;
  pageSize: number;
  title: string;
  subTitle: string;
  totalRecords: number;
  mode: "class" | "school" | "global";
}) {
  const now = Date.now();
  const tracks = mode === "class" ? TRACKS.class : TRACKS.wide;

  return (
    <section aria-labelledby="rankings-heading" className="mt-8">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="rankings-heading" className="text-sm font-semibold">
          {title}
        </h2>
        <p className="text-muted-foreground hidden text-[13px] sm:block">
          {subTitle}
        </p>
      </div>

      {data.length === 0 && totalRecords > 0 ? (
        <PastEnd lastPage={maxPages} />
      ) : data.length === 0 ? (
        <Card>
          <EmptyState icon={Trophy} title="Nobody is ranked here yet">
            Rankings appear once students in this class sign in and sync their
            marks.
          </EmptyState>
        </Card>
      ) : (
        <Card role="table" aria-label={title} className="overflow-hidden">
          <div
            role="row"
            className={cn(
              // Phones hide the header visually but keep it for screen readers.
              "text-muted-foreground bg-background/60 grid gap-4 border-b px-4 py-2 text-xs font-medium max-md:sr-only",
              tracks,
            )}
          >
            <span role="columnheader">Rank</span>
            <span role="columnheader">Mark</span>
            {mode !== "class" && <span role="columnheader">Class</span>}
            <span aria-hidden>Out of 100</span>
            <span role="columnheader" className="text-right">
              Synced
            </span>
          </div>
          <div role="rowgroup" className="divide-y">
            {data.map((r) => {
              const isMe = r.isMe;
              // On phones the class column is hidden, so the second line says where the mark is from.
              const school = schoolIdentifierToAcronym(
                r.schoolIdentifier ?? "",
              );
              return (
                <div
                  role="row"
                  key={r.id}
                  className={cn(
                    "relative grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-4 py-2.5 md:gap-x-4 md:py-3",
                    tracks,
                    isMe && "bg-brand-soft/60",
                  )}
                >
                  {isMe && (
                    <span
                      aria-hidden
                      className="bg-brand absolute inset-y-0 left-0 w-0.5"
                    />
                  )}
                  <span role="cell" className="tabular text-sm font-semibold">
                    {r.overallMark == null ? (
                      <span className="text-subtle">—</span>
                    ) : (
                      `#${r.rank}`
                    )}
                  </span>

                  <div role="cell" className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                      {r.overallMark == null ? (
                        // Indented past the status dot, so it starts where marks do.
                        <span className="text-muted-foreground pl-[18px] font-normal">
                          No mark yet
                        </span>
                      ) : (
                        <>
                          <StatusDot mark={r.overallMark} />
                          <span className="tabular">
                            {formatMark(r.overallMark)}
                          </span>
                          <MarkKind
                            isFinal={r.isFinal}
                            isMidterm={r.isMidterm}
                          />
                        </>
                      )}
                      {isMe && (
                        <Badge variant="solid" className="md:hidden">
                          You
                        </Badge>
                      )}
                      {r.studentId && (
                        // Phones show the number on the second line; screen readers read it here.
                        <span className="text-muted-foreground font-mono text-[13px] font-normal max-md:sr-only">
                          {r.studentId}
                        </span>
                      )}
                      {isMe && (
                        <Badge
                          variant="solid"
                          className="hidden md:inline-flex"
                        >
                          You
                        </Badge>
                      )}
                    </p>
                  </div>

                  <div
                    aria-hidden
                    className={cn(
                      // Phones only, and visual only: the Mark and Class cells carry this for screen readers.
                      "col-span-2 col-start-2 row-start-2 flex min-w-0 items-center gap-1.5 md:hidden",
                      // Phones have nothing to show for an anonymous student in the class view.
                      mode === "class" && !r.studentId && "max-md:hidden",
                      // On phones the second line starts under the mark text, past the status dot.
                      "max-md:pl-[18px]",
                    )}
                  >
                    {r.studentId ? (
                      // Same muted mono as the class code beside it.
                      <span className="text-muted-foreground font-mono text-xs">
                        {r.studentId}
                      </span>
                    ) : null}
                    {/* Phones lead the second line with the class, so it starts
                        at the same spot in every row; a named student follows,
                        and the anonymous mask is left out. */}
                    {mode !== "class" && (
                      <>
                        <span className="text-muted-foreground order-first min-w-0 truncate text-xs md:hidden">
                          <span className="font-mono">{r.code}</span>
                          {mode === "global" && <> · {school}</>}
                        </span>
                        {r.studentId && (
                          <span
                            aria-hidden
                            className="text-subtle order-first text-xs md:hidden"
                          >
                            ·
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <div
                    role="cell"
                    className={cn(
                      "min-w-0",
                      // Phones show the class on the second line instead.
                      mode === "class" ? "hidden" : "max-md:sr-only",
                    )}
                  >
                    {/* One line in every scope, so rows keep one height. */}
                    <p className="text-muted-foreground truncate text-[13px]">
                      <span className="font-mono">{r.code}</span>
                      {mode === "global" && <> · {school}</>}
                    </p>
                  </div>

                  <MarkBar mark={r.overallMark} isMe={isMe} />

                  <span
                    role="cell"
                    className={cn(
                      "text-muted-foreground tabular col-start-3 row-start-1 text-right text-[13px] md:col-start-auto md:row-start-auto",
                    )}
                  >
                    {timeAgo(r.lastSyncedAt, now)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <PaginationControls
        currentPage={page}
        maxPages={maxPages}
        totalRecords={totalRecords}
        pageSize={pageSize}
        noun={["student", "students"]}
      />
    </section>
  );
}
