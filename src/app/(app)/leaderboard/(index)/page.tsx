import { BookOpen, ChevronRight, School, SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "~/components/empty-state";
import { Card } from "~/components/ui/card";
import { plural } from "~/lib/format";
import { leaderboardHref, leaderboardPage } from "~/lib/leaderboard-navigation";
import { schoolIdentifierToAcronym } from "~/lib/utils";
import {
  getUserClasses,
  getUserClassStandings,
  searchClasses,
} from "~/server/queries";
import { ClassRow, CourseTile } from "../../_components/class-card";
import PaginationControls, {
  PastEnd,
} from "../_components/pagination-controls";
import Search from "../_components/search";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Leaderboard" };

const PAGE_SIZE = 10;

type Row = {
  key: string;
  code: string;
  name: string | null;
  school: string;
  students: number;
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  const { q, page: pageParam } = await searchParams;
  // A repeated ?q= arrives as an array; use the first.
  const query = (Array.isArray(q) ? q[0] : q)?.trim();
  const page = leaderboardPage(pageParam);

  if (!query) {
    const [classes, standings] = await Promise.all([
      getUserClasses(),
      getUserClassStandings(),
    ]);
    return (
      <Shell>
        <SectionHeading
          title="Your classes"
          note="Open a class to see its class, school and district rankings."
        />
        {classes.length === 0 ? (
          <Card>
            <EmptyState icon={BookOpen} title="No classes yet">
              Once Teachassist lists your classes and you sync, they&apos;ll
              appear here. You can still search every class above.
            </EmptyState>
          </Card>
        ) : (
          // The same rows as Overview's list view: class, mark and rank, school, grade.
          <Card className="@container divide-y overflow-hidden">
            {classes.map((c) => (
              <ClassRow key={c.id} c={c} standing={standings[c.id]} />
            ))}
          </Card>
        )}
      </Shell>
    );
  }

  const results = await searchClasses(query, page, PAGE_SIZE);
  return (
    <Shell>
      <SectionHeading title={`Results for “${query}”`} />
      {results.results.length === 0 && results.totalCount > 0 ? (
        <PastEnd lastPage={results.totalPages} />
      ) : results.results.length === 0 ? (
        <Card>
          <EmptyState icon={SearchX} title="No classes found">
            Try a course code like MCV4U, a subject like Physics, or a school
            name.
          </EmptyState>
        </Card>
      ) : (
        <ClassList
          rows={results.results.map((c) => ({
            key: `${c.code}|${c.schoolIdentifier}|${c.name ?? ""}`,
            code: c.code,
            name: c.name,
            school: c.schoolIdentifier,
            students: c.students,
          }))}
        />
      )}
      <PaginationControls
        currentPage={page}
        maxPages={results.totalPages}
        totalRecords={results.totalCount}
        pageSize={PAGE_SIZE}
        noun={["class", "classes"]}
      />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
      <Search />
      <div className="mt-6">{children}</div>
    </div>
  );
}

function SectionHeading({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h1 className="text-sm font-semibold">{title}</h1>
      {note && <p className="text-muted-foreground text-[13px]">{note}</p>}
    </div>
  );
}

// Search hits share a course name, so each row leads with the section code; the school,
// enrolment and chevron group at the right edge, like Vercel's project rows.
function ClassList({ rows }: { rows: Row[] }) {
  return (
    <Card className="divide-y overflow-hidden">
      {rows.map((r) => (
        <Link
          key={r.key}
          href={leaderboardHref("class", r.code, r.school)}
          className="hover:bg-secondary/60 focus-visible:ring-ring grid grid-cols-[32px_minmax(0,1fr)_16px] items-center gap-x-3 px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-inset md:grid-cols-[32px_minmax(0,1fr)_200px_112px_16px]"
        >
          <CourseTile code={r.code} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              <span className="font-mono">{r.code}</span>
              <span className="md:hidden">
                {" "}
                · {schoolIdentifierToAcronym(r.school)}
              </span>
            </p>
            <p className="text-muted-foreground truncate text-[13px]">
              {r.name ?? r.code}
              <span className="md:hidden">
                {" "}
                · {plural(r.students, "student", "students")}
              </span>
            </p>
          </div>
          <p className="hidden min-w-0 items-center gap-1.5 text-[13px] md:flex">
            <School
              aria-hidden
              className="text-muted-foreground size-3.5 shrink-0"
            />
            <span className="truncate">
              {schoolIdentifierToAcronym(r.school)}
            </span>
          </p>
          <span className="text-muted-foreground tabular hidden text-right text-[13px] md:block">
            {plural(r.students, "student", "students")}
          </span>
          <ChevronRight aria-hidden className="text-muted-foreground size-4" />
        </Link>
      ))}
    </Card>
  );
}
