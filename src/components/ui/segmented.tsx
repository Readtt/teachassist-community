import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "~/lib/utils";

// Vercel's "Daily / Weekly / Monthly" switch: grey track, raised white pill for the active item.
export function Segmented({
  items,
  value,
  label,
  className,
}: {
  items: { value: string; label: ReactNode; href: string }[];
  value: string;
  label: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "bg-secondary inline-flex h-10 items-center gap-0.5 rounded-lg p-1",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <Link
            key={item.value}
            href={item.href}
            aria-current={active ? "page" : undefined}
            scroll={false}
            className={cn(
              "focus-visible:ring-ring inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 [&_svg]:size-3.5",
              active
                ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08),0_0_0_1px_rgba(0,0,0,0.04)] dark:bg-[#2e2e2e] dark:shadow-none"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
