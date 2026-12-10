import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";

// Vercel's empty panel: a small icon in a bordered circle, a title, one line of copy, at most one action.
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  className,
  titleAs: Title = "p",
}: {
  icon?: LucideIcon;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
  titleAs?: "p" | "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        // Panels without an action are informational, so they take less room.
        "flex flex-col items-center px-6 text-center",
        action ? "py-12" : "py-8",
        className,
      )}
    >
      {Icon && (
        <span className="bg-card mb-3 flex size-10 items-center justify-center rounded-full border shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <Icon aria-hidden className="text-muted-foreground size-[18px]" />
        </span>
      )}
      <Title className="text-sm font-semibold">{title}</Title>
      {children && (
        <p className="text-muted-foreground mt-1 max-w-[38ch] text-[13px] text-balance">
          {children}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
