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
        title: "Automatic background syncs",
        body: "A nightly job now refreshes accounts that haven't synced in a while, so leaderboards stay current even if you don't sign in.",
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
    heading: "April 2025",
    entries: [
      {
        icon: Layers,
        title: "School labels",
        body: "Tell classes at your main school apart from night school, summer school and e-learning.",
        when: "Apr 20",
      },
      {
        icon: Search,
        title: "Search every class",
        body: "Find any class on the site by course code, name or school.",
        when: "Apr 15",
      },
      {
        icon: Globe,
        title: "Class, school and district rankings",
        body: "Switch from your own section (like MCV4U1-02) to every section of the course at your school, or across all of YRDSB.",
        when: "Apr 14",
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
      {/* Capped so each date stays near its entry, like Vercel's Activity log. */}
      <div className="flex max-w-[880px] flex-col gap-7">
        {groups.map((group) => (
          <section key={group.heading} aria-labelledby={`h-${group.heading}`}>
            <h2
              id={`h-${group.heading}`}
              className="mb-2 text-base font-semibold tracking-tight"
            >
              {group.heading}
            </h2>
            {/* Unboxed rows with the date on the title line, like Vercel's Activity log. */}
            <ol className="flex flex-col">
              {group.entries.map(({ icon: Icon, title, body, when }) => (
                <li
                  key={title}
                  className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-x-3 py-2"
                >
                  <span className="bg-secondary -my-0.5 flex size-6 items-center justify-center rounded-full border">
                    <Icon
                      aria-hidden
                      className="text-muted-foreground size-3"
                    />
                  </span>
                  <p className="text-[13px] leading-5 font-medium">{title}</p>
                  <time className="text-muted-foreground tabular pl-4 text-[13px] leading-5 whitespace-nowrap">
                    {when}
                  </time>
                  <p className="text-muted-foreground col-span-2 col-start-2 max-w-[640px] text-[13px] leading-5 text-pretty">
                    {body}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
