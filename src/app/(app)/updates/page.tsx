import {
  Globe,
  KeyRound,
  Layers,
  Moon,
  Paintbrush,
  Percent,
  Search,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { Card } from "~/components/ui/card";
import { requireSession } from "~/server/session";

export const metadata: Metadata = { title: "What's new" };

type Entry = {
  icon: LucideIcon;
  title: string;
  body: string;
  when: string;
};

// Laid out like Vercel's Activity log: month headings, one row per change, time on the right.
const groups: { heading: string; entries: Entry[] }[] = [
  {
    heading: "December 2026",
    entries: [
      {
        icon: Paintbrush,
        title: "A new look",
        body: "A faster, cleaner TA Community: a sidebar you can search from, class cards with your rank, a mark distribution on every leaderboard, and a theme picker.",
        when: "Dec 8",
      },
      {
        icon: Moon,
        title: "Marks sync every night",
        body: "Your grades now update automatically overnight, so leaderboards stay current even if you don't sign in.",
        when: "Dec 8",
      },
      {
        icon: Percent,
        title: "Average grade on your dashboard",
        body: "See your term average and when you last synced at a glance.",
        when: "Dec 7",
      },
      {
        icon: KeyRound,
        title: "Sign-in is back",
        body: "TA Community connects to Teachassist directly again, so signing in and syncing work reliably.",
        when: "Dec 7",
      },
    ],
  },
  {
    heading: "Earlier",
    entries: [
      {
        icon: Globe,
        title: "Class, school and district rankings",
        body: "Switch from your own section (like MCV4U1-02) to every section of the course at your school, or across all of YRDSB.",
        when: "Shipped",
      },
      {
        icon: Search,
        title: "Search every class",
        body: "Find any class on the site by course code, name or school.",
        when: "Shipped",
      },
      {
        icon: Layers,
        title: "School labels",
        body: "Tell classes at your main school apart from night school, summer school and e-learning.",
        when: "Shipped",
      },
    ],
  },
];

export default async function UpdatesPage() {
  await requireSession();
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6">
      {/* The top bar already names the page, like Vercel's Activity view. */}
      <h1 className="sr-only">What&apos;s new</h1>
      <div className="flex flex-col gap-8">
        {groups.map((group) => (
          <section key={group.heading} aria-labelledby={`h-${group.heading}`}>
            <h2
              id={`h-${group.heading}`}
              className="mb-3 text-sm font-semibold"
            >
              {group.heading}
            </h2>
            <Card className="divide-y overflow-hidden">
              {group.entries.map(({ icon: Icon, title, body, when }) => (
                <article
                  key={title}
                  className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-3 px-4 py-3.5 sm:grid-cols-[28px_minmax(0,1fr)_auto]"
                >
                  <span className="bg-secondary mt-0.5 flex size-7 items-center justify-center rounded-full border">
                    <Icon
                      aria-hidden
                      className="text-muted-foreground size-3.5"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-sm font-medium">{title}</h3>
                      <span className="text-muted-foreground shrink-0 text-[13px] sm:hidden">
                        {when}
                      </span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 text-[13px] text-pretty">
                      {body}
                    </p>
                  </div>
                  <span className="text-muted-foreground hidden pt-0.5 text-[13px] sm:block">
                    {when}
                  </span>
                </article>
              ))}
            </Card>
          </section>
        ))}
      </div>
    </div>
  );
}
