import { ChevronRight, Clock, School } from "lucide-react";
import Link from "next/link";
import { GradeRing } from "~/components/grade";
import { Badge } from "~/components/ui/badge";
import { courseMonogram, formatMark } from "~/lib/format";
import { leaderboardHref } from "~/lib/leaderboard-navigation";
import { cn, schoolIdentifierToAcronym } from "~/lib/utils";
import type { getUserClasses } from "~/server/queries";

export type UserClass = Awaited<ReturnType<typeof getUserClasses>>[number];
export type Standing = { rank: number; total: number } | undefined;

function roomLabel(room: string) {
  return /^\d+$/.test(room) ? `Room ${room}` : room;
}

export function MarkKind({
  isFinal,
  isMidterm,
}: {
  isFinal: boolean;
  isMidterm: boolean;
}) {
  if (isFinal) return <Badge variant="danger">Final</Badge>;
  if (isMidterm) return <Badge variant="warning">Midterm</Badge>;
  return null;
}

// Mark over rank. Without a mark there is one muted line, the same wording as the ranking tables.
function MarkLines({ c, standing }: { c: UserClass; standing: Standing }) {
  if (c.overallMark == null)
    return <p className="text-muted-foreground text-[13px]">No mark yet</p>;
  return (
    <>
      <p className="flex items-center gap-2 text-sm font-medium">
        <span className="tabular">{formatMark(c.overallMark)}</span>
        <MarkKind isFinal={c.isFinal} isMidterm={c.isMidterm} />
      </p>
      <p className="text-muted-foreground mt-0.5 truncate text-[13px]">
        {standing
          ? `#${standing.rank} of ${standing.total} in your class`
          : "View class leaderboard"}
      </p>
    </>
  );
}

export function CourseTile({
  code,
  className,
}: {
  code: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "bg-secondary text-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold tracking-wide",
        className,
      )}
    >
      {courseMonogram(code)}
    </span>
  );
}

// The school is already in the top bar, so the chip names it only when the
// student's classes span more than one school (night school, e-learning).
function PeriodChipBody({
  c,
  showSchool,
}: {
  c: UserClass;
  showSchool: boolean;
}) {
  return (
    <>
      {showSchool ? <School aria-hidden /> : <Clock aria-hidden />}
      <span className="truncate">
        {showSchool && `${schoolIdentifierToAcronym(c.schoolIdentifier)} · `}
        Period {c.block}
      </span>
    </>
  );
}

// Modelled on the Vercel project card: identity row, repo chip, last-commit line.
export function ClassCard({
  c,
  standing,
  showSchool = false,
}: {
  c: UserClass;
  standing: Standing;
  showSchool?: boolean;
}) {
  return (
    <Link
      href={leaderboardHref("class", c.code, c.schoolIdentifier)}
      className="bg-card focus-visible:ring-ring group flex flex-col gap-3 rounded-xl border p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow] outline-none hover:border-[#c9c9c9] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] focus-visible:ring-2 dark:shadow-none dark:hover:border-[#454545]"
    >
      <div className="flex items-center gap-3">
        <CourseTile code={c.code} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{c.name ?? c.code}</p>
          <p className="text-muted-foreground truncate text-[13px]">
            <span className="font-mono">{c.code}</span> · {roomLabel(c.room)}
          </p>
        </div>
        {/* Trailing controls share the title row, like the status icon and menu
            on Vercel's project cards, so the mark and rank get the full width. */}
        <Badge variant="chip" className="max-w-[45%] shrink-0 px-2">
          <PeriodChipBody c={c} showSchool={showSchool} />
        </Badge>
        <GradeRing mark={c.overallMark} />
      </div>
      <div className="mt-auto min-w-0">
        <MarkLines c={c} standing={standing} />
      </div>
    </Link>
  );
}

// The same class in Vercel's list view: one dense row per class.
export function ClassRow({
  c,
  standing,
  showSchool = false,
}: {
  c: UserClass;
  standing: Standing;
  showSchool?: boolean;
}) {
  return (
    <Link
      href={leaderboardHref("class", c.code, c.schoolIdentifier)}
      className="hover:bg-secondary/60 focus-visible:ring-ring grid grid-cols-[32px_minmax(0,1fr)_32px_16px] items-center gap-3 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-inset @md:grid-cols-[32px_minmax(0,1.2fr)_minmax(0,1fr)_32px_16px] @2xl:grid-cols-[32px_minmax(0,1.2fr)_minmax(176px,1fr)_minmax(0,1fr)_32px_16px]"
    >
      <CourseTile code={c.code} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{c.name ?? c.code}</p>
        <p className="text-muted-foreground truncate text-[13px]">
          <span className="font-mono">{c.code}</span> · {roomLabel(c.room)}
        </p>
        {/* The period chip names the school on wide lists only, so narrow
            rows give it a line of its own that never truncates away. */}
        {showSchool && (
          <p className="text-muted-foreground text-[13px] @2xl:hidden">
            {schoolIdentifierToAcronym(c.schoolIdentifier)}
          </p>
        )}
        {/* Narrow lists drop the middle column, so its mark and rank move under the name. */}
        <p className="text-muted-foreground mt-0.5 truncate text-[13px] @md:hidden">
          {c.overallMark == null ? (
            "No mark yet"
          ) : (
            <>
              <span className="text-foreground tabular font-medium">
                {formatMark(c.overallMark)}
              </span>
              {(c.isFinal || c.isMidterm) && (
                <span className="ml-1.5 inline-block align-[1px]">
                  <MarkKind isFinal={c.isFinal} isMidterm={c.isMidterm} />
                </span>
              )}
              {standing && (
                <>
                  {" · "}#{standing.rank} of {standing.total}
                </>
              )}
            </>
          )}
        </p>
      </div>
      <div className="hidden min-w-0 @md:block">
        <MarkLines c={c} standing={standing} />
      </div>
      {/* Proportional columns spread name, mark and period across the row, like
          name, commit and repo chip in Vercel's project list; ring and chevron close it. */}
      <Badge
        variant="chip"
        className="hidden max-w-full justify-self-start @2xl:inline-flex"
      >
        <PeriodChipBody c={c} showSchool={showSchool} />
      </Badge>
      <GradeRing mark={c.overallMark} />
      <ChevronRight aria-hidden className="text-muted-foreground size-4" />
    </Link>
  );
}
