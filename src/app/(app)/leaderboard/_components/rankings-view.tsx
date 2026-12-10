import { BookOpen, Globe, School } from "lucide-react";
import { redirect } from "next/navigation";
import { Card } from "~/components/ui/card";
import { Segmented } from "~/components/ui/segmented";
import { formatMark, plural, toMark } from "~/lib/format";
import { leaderboardHref, leaderboardPage } from "~/lib/leaderboard-navigation";
import {
  classCodeToGlobalCode,
  cn,
  schoolIdentifierToAcronym,
  safeDecode,
} from "~/lib/utils";
import { getRankingsData } from "~/server/queries";
import { CourseTile } from "../../_components/class-card";
import AnonymousSwitch from "./anonymous-switch";
import Distribution from "./distribution";
import LeaderboardTable from "./leaderboard-table";

type Mode = "class" | "school" | "global";
const PAGE_SIZE = 25;

const scopeName: Record<Mode, string> = {
  class: "Class",
  school: "School",
  global: "District",
};

export async function RankingsView({
  mode,
  params,
  searchParams,
}: {
  mode: Mode;
  params: Promise<{ code: string }>;
  searchParams: Promise<{
    page?: string | string[];
    school?: string | string[];
  }>;
}) {
  const [{ code: rawCode }, { page: pageParam, school: schoolParam }] =
    await Promise.all([params, searchParams]);
  const school = Array.isArray(schoolParam) ? schoolParam[0] : schoolParam;
  if (!school) redirect("/leaderboard");
  const code = safeDecode(rawCode);
  const page = leaderboardPage(pageParam);

  const { data } = await getRankingsData({
    mode,
    code,
    school,
    page,
    pageSize: PAGE_SIZE,
  });

  const globalCode = classCodeToGlobalCode(code);
  const scopeCode = mode === "class" ? code : globalCode;
  const where =
    mode === "global" ? "All YRDSB schools" : schoolIdentifierToAcronym(school);

  // Like the delta badge on Vercel's Analytics tiles: how your mark compares, not the page context again.
  const mine = toMark(data.student.average);
  const avg = toMark(data.average);
  const delta = mine != null && avg != null ? mine - avg : null;

  const tiles: { label: string; value: string; sub: React.ReactNode }[] = [
    {
      label: `Your ${scopeName[mode].toLowerCase()} rank`,
      value: data.student.rank ? `#${data.student.rank}` : "—",
      sub: data.student.rank
        ? `of ${data.rankedStudents.toLocaleString("en-CA")} ranked`
        : "Not ranked yet",
    },
    {
      label: "Your mark",
      value: formatMark(data.student.average),
      sub:
        delta == null ? (
          data.student.average == null ? (
            "Not enrolled or no mark"
          ) : (
            "No average yet"
          )
        ) : (
          <>
            <span
              className={cn(
                "font-medium",
                delta >= 0
                  ? "text-[#0a7b45] dark:text-[#3ecf8e]"
                  : "text-[#ca2a30] dark:text-[#ff6166]",
              )}
            >
              {delta >= 0 ? "+" : "−"}
              {Math.abs(delta).toFixed(1)}
            </span>{" "}
            vs average
          </>
        ),
    },
    {
      label: `${scopeName[mode]} average`,
      value: formatMark(data.average),
      sub: data.rankedStudents
        ? `Across ${plural(data.rankedStudents, "mark")}`
        : "No marks yet",
    },
    {
      label: "Students",
      value: data.totalStudents.toLocaleString("en-CA"),
      sub: where,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <CourseTile code={code} className="size-9" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight">
              {data.className ?? scopeCode}
            </h1>
            <p className="text-muted-foreground truncate text-[13px]">
              {/* Without a course name the title is already the code; don't repeat it. */}
              {data.className && (
                <>
                  <span className="font-mono">{scopeCode}</span> ·{" "}
                </>
              )}
              {mode === "global" ? "All schools" : school}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Leaderboard scope"
            value={mode}
            className="max-sm:w-full"
            items={(
              [
                ["class", "Class", BookOpen],
                ["school", "School", School],
                ["global", "District", Globe],
              ] as const
            ).map(([value, label, Icon]) => ({
              value,
              href: leaderboardHref(value, code, school),
              label: (
                <>
                  <Icon aria-hidden /> {label}
                </>
              ),
            }))}
          />
          {data.student.isAnonymous !== undefined && (
            <AnonymousSwitch
              key={`${code}-${school}`}
              code={code}
              school={school}
              studentAnonymity={data.student.isAnonymous}
            />
          )}
        </div>
      </div>

      <Card className="mt-5 overflow-hidden">
        <dl className="grid grid-cols-2 border-b md:grid-cols-4">
          {tiles.map((t, i) => (
            <div
              key={t.label}
              className={cn(
                "relative min-w-0 px-4 py-4",
                i % 2 === 1 && "border-l",
                i >= 2 && "max-md:border-t",
                i >= 1 && "md:border-l",
              )}
            >
              <dt className="text-muted-foreground truncate text-[13px] font-medium">
                {t.label}
              </dt>
              <dd
                className={cn(
                  "tabular mt-1 text-[28px] leading-9 font-semibold tracking-tight md:text-[32px] md:leading-10",
                  t.value === "—" && "text-subtle font-normal",
                )}
              >
                {t.value}
              </dd>
              <dd className="text-muted-foreground tabular mt-0.5 truncate text-xs">
                {t.sub}
              </dd>
            </div>
          ))}
        </dl>
        <Distribution
          buckets={data.distribution}
          myMark={
            data.student.average == null ? null : Number(data.student.average)
          }
          average={data.average}
        />
      </Card>

      <LeaderboardTable
        title={`${scopeName[mode]} rankings`}
        subTitle={`${scopeCode} · ${mode === "global" ? "All schools" : school}`}
        data={data.rankings}
        page={page}
        pageSize={PAGE_SIZE}
        maxPages={data.maxPages}
        totalRecords={data.totalStudents}
        mode={mode}
      />
    </div>
  );
}
