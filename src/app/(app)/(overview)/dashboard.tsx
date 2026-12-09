"use client";

import {
  ArrowRight,
  BookOpen,
  Clock,
  EyeOff,
  LayoutGrid,
  List,
  Percent,
  RefreshCw,
  Search,
  SearchX,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { EmptyState } from "~/components/empty-state";
import { Button, buttonVariants } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { formatMark, plural, timeAgo, toMark } from "~/lib/format";
import { cn } from "~/lib/utils";
import { ClassCard, ClassRow, type UserClass } from "../_components/class-card";
import { useSync } from "../_components/sync";

type Standings = Record<string, { rank: number; total: number }>;
type View = "grid" | "list";

export default function Dashboard({
  classes,
  standings,
  isNewAccount,
}: {
  classes: UserClass[];
  standings: Standings;
  isNewAccount: boolean;
}) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("grid");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ta:overview-view");
      if (saved === "grid" || saved === "list") setView(saved);
    } catch {}
  }, []);

  function changeView(next: View) {
    setView(next);
    try {
      localStorage.setItem("ta:overview-view", next);
    } catch {}
  }

  // Name the school on each chip only when the classes span more than one school.
  const multiSchool = new Set(classes.map((c) => c.schoolIdentifier)).size > 1;
  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      q
        ? classes.filter((c) =>
            [c.name, c.code, c.schoolIdentifier, c.room].some((v) =>
              v?.toLowerCase().includes(q),
            ),
          )
        : classes,
    [classes, q],
  );

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
      {isNewAccount && <WelcomeCard />}

      {/* With no classes there is nothing to search or lay out; the empty card holds the one action. */}
      {classes.length > 0 && (
        <div className="mb-6 flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              aria-label="Search your classes"
              placeholder="Search classes…"
              className="bg-card border-input placeholder:text-subtle focus-visible:ring-ring/25 focus-visible:border-foreground/40 h-10 w-full rounded-md border pr-12 pl-9 text-sm outline-none hover:border-[#c9c9c9] focus-visible:ring-[3px] dark:hover:border-[#454545] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
                className="text-muted-foreground sm:bg-secondary hover:text-foreground absolute top-1/2 right-2 flex h-6 min-w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[11px] sm:border sm:px-1.5"
              >
                {/* A keycap only means something with a keyboard. */}
                <X aria-hidden className="size-4 sm:hidden" />
                <span className="hidden sm:inline">Esc</span>
              </button>
            )}
          </div>
          {/* With no classes there is nothing to lay out; the empty card holds the one action. */}
          <div
            role="radiogroup"
            aria-label="Layout"
            className={cn(
              "bg-card hidden h-10 items-center gap-0.5 rounded-md border p-1",
              classes.length > 0 && "sm:flex",
            )}
          >
            {(
              [
                ["grid", LayoutGrid, "Grid view"],
                ["list", List, "List view"],
              ] as const
            ).map(([value, Icon, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={view === value}
                aria-label={label}
                onClick={() => changeView(value)}
                className={cn(
                  "focus-visible:ring-ring flex size-8 cursor-pointer items-center justify-center rounded outline-none focus-visible:ring-2",
                  view === value
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon aria-hidden className="size-4" />
              </button>
            ))}
          </div>
          <SyncButton />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
        <div className="order-2 flex flex-col gap-6 lg:order-1">
          <Summary classes={classes} standings={standings} />
          <Privacy classes={classes} />
        </div>

        <section
          aria-labelledby="classes-heading"
          className="order-1 min-w-0 lg:order-2"
        >
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 id="classes-heading" className="text-sm font-semibold">
              Classes
            </h2>
            {classes.length > 0 && (
              <span className="text-muted-foreground text-[13px]">
                {q
                  ? `${visible.length} of ${classes.length}`
                  : plural(classes.length, "class", "classes")}
              </span>
            )}
          </div>

          {classes.length === 0 ? (
            <NoClasses />
          ) : visible.length === 0 ? (
            <NoMatches query={query} />
          ) : view === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {visible.map((c) => (
                <ClassCard
                  key={c.id}
                  c={c}
                  standing={standings[c.id]}
                  showSchool={multiSchool}
                />
              ))}
            </div>
          ) : (
            <Card className="@container divide-y overflow-hidden">
              {visible.map((c) => (
                <ClassRow
                  key={c.id}
                  c={c}
                  standing={standings[c.id]}
                  showSchool={multiSchool}
                />
              ))}
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

function SyncButton({ full = false }: { full?: boolean }) {
  const { isSyncing, cooldown, sync } = useSync();
  // During the 12-hour cooldown there is nothing to press, so show the wait as plain status text.
  if (cooldown && !isSyncing)
    return (
      // The sidebar's sync card shows this from lg up, so only smaller screens need it here.
      <p
        title="Teachassist allows one sync every 12 hours."
        className="text-muted-foreground bg-card flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[13px] whitespace-nowrap sm:px-3 lg:hidden"
      >
        <Clock aria-hidden className="size-4" />
        <span className="tabular">
          <span className="hidden sm:inline">Next sync in </span>
          <span className="sm:hidden">Sync in </span>
          {cooldown}
        </span>
      </p>
    );
  return (
    <Button onClick={sync} isLoading={isSyncing} className="shrink-0">
      {!isSyncing && <RefreshCw aria-hidden />}
      <span className={full ? undefined : "hidden sm:inline"}>
        {isSyncing ? "Syncing…" : "Sync grades"}
      </span>
      {!full && (
        <span className="sm:hidden">{isSyncing ? "Syncing" : "Sync"}</span>
      )}
    </Button>
  );
}

function Summary({
  classes,
  standings,
}: {
  classes: UserClass[];
  standings: Standings;
}) {
  const { lastSyncedAt } = useSync();
  const marked = classes.filter((c) => toMark(c.overallMark) != null);
  const average = marked.length
    ? marked.reduce((sum, c) => sum + toMark(c.overallMark)!, 0) / marked.length
    : null;
  const best = [...marked].sort(
    (a, b) => toMark(b.overallMark)! - toMark(a.overallMark)!,
  )[0];
  const topRank = Object.values(standings).sort((a, b) => a.rank - b.rank)[0];
  const midterms = classes.filter((c) => c.isMidterm).length;
  const finals = classes.filter((c) => c.isFinal).length;

  const rows: [string, React.ReactNode][] = [
    ["Classes with a mark", `${marked.length} of ${classes.length}`],
    [
      "Best mark",
      best ? (
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="text-muted-foreground truncate font-mono">
            {best.code}
          </span>
          <span className="tabular font-medium">
            {formatMark(best.overallMark)}
          </span>
        </span>
      ) : (
        "—"
      ),
    ],
    ["Best class rank", topRank ? `#${topRank.rank} of ${topRank.total}` : "—"],
    ["Midterm · final marks", `${midterms} · ${finals}`],
  ];

  // No marks yet: one empty panel instead of a card of dashes and zeros.
  if (marked.length === 0)
    return (
      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading" className="mb-3 text-sm font-semibold">
          Summary
        </h2>
        <Card>
          <EmptyState
            icon={Percent}
            title="No average yet"
            className="py-6 lg:py-12"
          >
            Your term average appears here once a teacher posts a mark and you
            sync.
          </EmptyState>
        </Card>
      </section>
    );

  return (
    <section aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="mb-3 text-sm font-semibold">
        Summary
      </h2>
      <Card className="p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-medium">Term average</p>
          <Link
            href="/leaderboard"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Leaderboards
          </Link>
        </div>
        <p className="tabular mt-3 text-3xl font-semibold tracking-tight">
          {average == null ? "—" : `${average.toFixed(1)}%`}
        </p>
        <div className="text-muted-foreground mt-1 flex justify-between text-xs">
          <span>
            {marked.length
              ? `Across ${plural(marked.length, "class", "classes")}`
              : "No marks posted yet"}
          </span>
          <span>
            {lastSyncedAt ? `Synced ${timeAgo(lastSyncedAt)}` : "Never synced"}
          </span>
        </div>
        <div
          role="meter"
          aria-label="Term average"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={average ?? 0}
          className="bg-secondary mt-2.5 h-1.5 overflow-hidden rounded-full"
        >
          <div
            className="bg-brand h-full rounded-full transition-[width] duration-500"
            style={{ width: `${Math.min(100, average ?? 0)}%` }}
          />
        </div>
        <dl className="mt-4 divide-y border-t">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 py-2.5 text-[13px]"
            >
              <dt className="text-foreground">{label}</dt>
              <dd className="tabular min-w-0 text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </section>
  );
}

function Privacy({ classes }: { classes: UserClass[] }) {
  const anonymous = classes.filter((c) => c.isAnonymous).length;
  return (
    <section aria-labelledby="privacy-heading">
      <h2 id="privacy-heading" className="mb-3 text-sm font-semibold">
        Privacy
      </h2>
      <Card>
        <EmptyState
          icon={EyeOff}
          className="py-6"
          title={
            classes.length === 0
              ? "Anonymous by default"
              : anonymous === classes.length
                ? "You're anonymous everywhere"
                : `Anonymous in ${anonymous} of ${classes.length} classes`
          }
          action={
            classes.length > 0 && (
              <Link
                href="/leaderboard"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Manage
              </Link>
            )
          }
        >
          Leaderboards never show your student number to other students. You can
          set anonymity per class.
        </EmptyState>
      </Card>
    </section>
  );
}

// The page's one action lives in the empty card, like Vercel's empty panels.
function NoClasses() {
  return (
    <Card>
      <EmptyState
        icon={BookOpen}
        title="No classes yet"
        action={<SyncButton full />}
      >
        Teachassist hasn&apos;t posted any classes for you this semester. Once
        your teachers add them, sync and they&apos;ll show up here.
      </EmptyState>
    </Card>
  );
}

function NoMatches({ query }: { query: string }) {
  return (
    <Card>
      <EmptyState
        icon={SearchX}
        title={`No classes match “${query.trim()}”`}
        action={
          <Link
            href={`/leaderboard?q=${encodeURIComponent(query.trim())}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Search every class <ArrowRight aria-hidden />
          </Link>
        }
      >
        This only searches your own classes.
      </EmptyState>
    </Card>
  );
}

function WelcomeCard() {
  const router = useRouter();
  return (
    <div className="border-brand/30 bg-brand-soft relative mb-6 rounded-xl border p-4 pr-12">
      <p className="text-sm font-semibold">Welcome to TA Community</p>
      <p className="text-muted-foreground mt-1 max-w-2xl text-[13px]">
        Your Teachassist marks are synced. You&apos;re anonymous on every
        leaderboard, so other students only see a rank and a mark. Tap a class
        to see where you stand.
      </p>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => router.replace("/", { scroll: false })}
        className="text-muted-foreground hover:text-foreground hover:bg-accent absolute top-3 right-3 flex size-7 cursor-pointer items-center justify-center rounded-md"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
