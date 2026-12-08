import { StatusDot } from "~/components/grade";
import { Trophy } from "lucide-react";
import { EmptyState } from "~/components/empty-state";
import { Badge } from "~/components/ui/badge";
import { Card } from "~/components/ui/card";
import { formatMark, timeAgo } from "~/lib/format";
import { cn, schoolIdentifierToAcronym } from "~/lib/utils";
import type { getRankingsData } from "~/server/queries";
import PaginationControls from "./pagination-controls";

type Rankings = Awaited<ReturnType<typeof getRankingsData>>["data"]["rankings"];

function markLabel(r: Rankings[number]) {
  if (r.overallMark == null) return "No mark yet";
  if (r.isFinal) return "Final mark";
  if (r.isMidterm) return "Midterm mark";
  return "Current mark";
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

      {data.length === 0 ? (
        <Card>
          <EmptyState icon={Trophy} title="Nobody is ranked here yet">
            Rankings appear once students in this class sign in and sync their
            marks.
          </EmptyState>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div
            role="row"
            className="text-muted-foreground bg-background/60 hidden grid-cols-[64px_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)_96px] gap-4 border-b px-4 py-2 text-xs font-medium md:grid"
          >
            <span role="columnheader">Rank</span>
            <span role="columnheader">Mark</span>
            <span role="columnheader">Student</span>
            <span role="columnheader">Class</span>
            <span role="columnheader" className="text-right">
              Synced
            </span>
          </div>
          <ol role="list" className="divide-y">
            {data.map((r) => {
              const isMe = r.isMe;
              // On phones the class column is hidden, so the second line says where the mark is from.
              const school = schoolIdentifierToAcronym(
                r.schoolIdentifier ?? "",
              );
              return (
                <li
                  key={r.id}
                  className={cn(
                    "relative grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 px-4 py-2.5 md:grid-cols-[64px_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)_96px] md:gap-x-4",
                    isMe && "bg-brand-soft/60",
                  )}
                >
                  {isMe && (
                    <span
                      aria-hidden
                      className="bg-brand absolute inset-y-0 left-0 w-0.5"
                    />
                  )}
                  <span className="tabular text-sm font-semibold">
                    {r.overallMark == null ? (
                      <span className="text-subtle">—</span>
                    ) : (
                      `#${r.rank}`
                    )}
                  </span>

                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <StatusDot mark={r.overallMark} />
                      <span className="tabular">
                        {formatMark(r.overallMark)}
                      </span>
                      {isMe && (
                        <Badge variant="solid" className="md:hidden">
                          You
                        </Badge>
                      )}
                    </p>
                    <p className="text-muted-foreground mt-0.5 hidden pl-[18px] text-xs md:block">
                      {markLabel(r)}
                    </p>
                  </div>

                  <div className="col-span-2 col-start-2 row-start-2 flex min-w-0 items-center gap-2.5 pl-[18px] md:col-span-1 md:col-start-auto md:row-start-auto md:pl-0">
                    {r.studentId ? (
                      <span className="font-mono text-[13px]">
                        {r.studentId}
                      </span>
                    ) : (
                      <span
                        aria-label="Anonymous student"
                        className="text-muted-foreground font-mono text-[13px] tracking-wider select-none"
                      >
                        <span className="md:hidden">•••••</span>
                        <span className="hidden md:inline">•••••••••</span>
                      </span>
                    )}
                    {isMe && (
                      <Badge variant="solid" className="hidden md:inline-flex">
                        You
                      </Badge>
                    )}
                    {mode !== "class" && (
                      <span className="text-muted-foreground min-w-0 truncate text-xs md:hidden">
                        <span className="font-mono">{r.code}</span>
                        {mode === "global" && <> · {school}</>}
                      </span>
                    )}
                  </div>

                  <div className="hidden min-w-0 md:block">
                    <p className="text-muted-foreground truncate font-mono text-[13px]">
                      {r.code}
                    </p>
                    {mode === "global" && (
                      <p className="text-muted-foreground truncate text-xs">
                        {school}
                      </p>
                    )}
                  </div>

                  <span className="text-muted-foreground col-start-3 row-start-1 text-right text-[13px] md:col-start-auto md:row-start-auto">
                    {timeAgo(r.lastSyncedAt, now)}
                  </span>
                </li>
              );
            })}
          </ol>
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
