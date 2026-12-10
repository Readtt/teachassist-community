"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  Ellipsis,
  GithubIcon,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareWarning,
  Monitor,
  Moon,
  RefreshCw,
  School,
  Search,
  Sparkles,
  Sun,
  Trophy,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Avatar, LogoMark } from "~/components/brand";
import { Button } from "~/components/ui/button";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Spinner } from "~/components/ui/spinner";
import { authClient } from "~/lib/auth-client";
import { timeAgo } from "~/lib/format";
import {
  classCodeToGlobalCode,
  cn,
  schoolIdentifierToAcronym,
  safeDecode,
} from "~/lib/utils";
import { useSync } from "./sync";

export const REPORT_ISSUE_URL =
  "https://form.asana.com/?k=_Nd0NPG-oA_aMGTzErr4Yg&d=1143782360594635";
const GITHUB_URL = "https://github.com/Readtt/teachassist-community";
const TEACHASSIST_URL = "https://ta.yrdsb.ca/";

const NAV = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/updates", label: "What's new", icon: Sparkles },
] as const;

const EXTERNAL = [
  {
    href: REPORT_ISSUE_URL,
    label: "Report an issue",
    icon: MessageSquareWarning,
  },
  { href: TEACHASSIST_URL, label: "Teachassist", icon: ArrowUpRight },
  { href: GITHUB_URL, label: "GitHub", icon: GithubIcon },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function getCrumbs(pathname: string) {
  if (pathname === "/") return { title: "Overview", parent: null };
  if (pathname === "/updates") return { title: "What's new", parent: null };
  if (pathname === "/leaderboard")
    return { title: "Leaderboard", parent: null };
  const [, , mode, raw] = pathname.split("/");
  const code = safeDecode(raw ?? "");
  // School and district views rank the whole course, so name the course, not the section.
  const title = mode === "class" ? code : classCodeToGlobalCode(code);
  return {
    title: title || "Leaderboard",
    parent: { href: "/leaderboard", label: "Leaderboard" },
  };
}

export function AppShell({
  studentNumber,
  school,
  children,
}: {
  studentNumber: string;
  school: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const crumbs = getCrumbs(pathname);

  // Close the mobile menu once navigation lands.
  useEffect(() => setMobileOpen(false), [pathname]);

  // The drawer is hidden from lg up, so close it there too; otherwise its focus
  // trap would keep blocking the desktop page after a resize.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setMobileOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="bg-background min-h-svh lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="bg-sidebar hidden border-r lg:block">
        <div className="sticky top-0 flex h-svh flex-col">
          <SidebarContents studentNumber={studentNumber} pathname={pathname} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Top bar: context on the left, page title centred, account on the right. */}
        <header className="bg-background sticky top-0 z-30 grid h-13 grid-cols-[1fr_auto_1fr] items-center border-b px-3 backdrop-blur-md sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              aria-label="TA Community home"
              className="focus-visible:ring-ring rounded-md outline-none focus-visible:ring-2 lg:hidden"
            >
              <LogoMark className="size-7" />
            </Link>
            {school && (
              <span className="text-foreground hidden h-8 min-w-0 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium sm:inline-flex">
                <School
                  aria-hidden
                  className="text-muted-foreground size-4 shrink-0"
                />
                <span className="truncate">
                  {schoolIdentifierToAcronym(school)}
                </span>
              </span>
            )}
          </div>
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5 text-sm"
          >
            {crumbs.parent && (
              <>
                <Link
                  href={crumbs.parent.href}
                  className="text-muted-foreground hover:text-foreground hidden transition-colors sm:inline"
                >
                  {crumbs.parent.label}
                </Link>
                <span aria-hidden className="text-subtle hidden sm:inline">
                  /
                </span>
              </>
            )}
            <span aria-current="page" className="truncate font-medium">
              {crumbs.title}
            </span>
          </nav>
          <div className="flex items-center justify-end gap-1">
            <AccountMenu studentNumber={studentNumber} variant="icon" />
            <DialogPrimitive.Root
              open={mobileOpen}
              onOpenChange={setMobileOpen}
            >
              <DialogPrimitive.Trigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu />
                </Button>
              </DialogPrimitive.Trigger>
              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-40 bg-black/40 lg:hidden dark:bg-white/10" />
                <DialogPrimitive.Content
                  aria-describedby={undefined}
                  className="bg-sidebar data-[state=open]:animate-in data-[state=open]:slide-in-from-left fixed inset-y-0 left-0 z-50 flex w-[min(86vw,320px)] flex-col border-r shadow-xl duration-200 outline-none lg:hidden"
                >
                  <DialogPrimitive.Title className="sr-only">
                    Menu
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Close asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="absolute top-3 right-3"
                      aria-label="Close menu"
                    >
                      <X />
                    </Button>
                  </DialogPrimitive.Close>
                  <SidebarContents
                    studentNumber={studentNumber}
                    pathname={pathname}
                    onSearch={() => setMobileOpen(false)}
                  />
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          </div>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarContents({
  studentNumber,
  pathname,
  onSearch,
}: {
  studentNumber: string;
  pathname: string;
  // A search can stay on /leaderboard and only change the query, so the drawer closes here.
  onSearch?: () => void;
}) {
  return (
    <>
      <div className="flex h-13 shrink-0 items-center px-3">
        <Link
          href="/"
          className="hover:bg-accent focus-visible:ring-ring flex h-9 items-center gap-2 rounded-md px-1.5 font-semibold tracking-tight outline-none focus-visible:ring-2"
        >
          <LogoMark className="size-6" />
          TA Community
          <span className="bg-brand-soft text-brand-text rounded-full px-1.5 py-px text-[11px] font-medium">
            YRDSB
          </span>
        </Link>
      </div>

      <div className="px-3 pb-2">
        <FindInput onSearch={onSearch} />
      </div>

      <nav
        aria-label="Main"
        className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-1"
      >
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-visible:ring-ring flex h-9 items-center gap-2.5 rounded-md px-2 text-sm outline-none focus-visible:ring-2 lg:h-8",
                active
                  ? "bg-accent text-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </Link>
          );
        })}

        <div className="my-2 border-t" />

        {EXTERNAL.map(({ href, label, icon: Icon }) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring flex h-9 items-center gap-2.5 rounded-md px-2 text-sm outline-none focus-visible:ring-2 lg:h-8"
          >
            <Icon aria-hidden className="size-4" />
            {label}
          </a>
        ))}
      </nav>

      <div className="shrink-0 p-3 pt-0">
        <SyncCard showAction={pathname !== "/"} />
      </div>

      <div className="shrink-0 border-t px-3 py-2">
        <AccountMenu studentNumber={studentNumber} variant="row" />
      </div>
    </>
  );
}

function FindInput({ onSearch }: { onSearch?: () => void }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);

  // "/" jumps to search from anywhere, like the Vercel dashboard's Find box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.key !== "/" ||
        e.metaKey ||
        e.ctrlKey ||
        target?.closest("input, textarea, [contenteditable=true]")
      )
        return;
      if (!ref.current?.offsetParent) return;
      e.preventDefault();
      ref.current.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = ref.current?.value.trim() ?? "";
        router.push(
          q ? `/leaderboard?q=${encodeURIComponent(q)}` : "/leaderboard",
        );
        ref.current?.blur();
        onSearch?.();
      }}
      className="relative"
    >
      <Search
        aria-hidden
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
      />
      <input
        ref={ref}
        type="search"
        aria-label="Find a class"
        placeholder="Find a class…"
        className="bg-card border-input placeholder:text-muted-foreground focus-visible:ring-ring/25 focus-visible:border-foreground/40 h-8 w-full rounded-md border pr-8 pl-8 text-[13px] outline-none focus-visible:ring-[3px] [&::-webkit-search-cancel-button]:hidden"
      />
      <kbd className="text-muted-foreground bg-secondary pointer-events-none absolute top-1/2 right-1.5 hidden h-5 -translate-y-1/2 items-center rounded border px-1.5 font-sans text-[11px] lg:inline-flex">
        /
      </kbd>
    </form>
  );
}

// Sync status for every page. The Overview toolbar owns the Sync button there, so the card
// only offers one elsewhere, and only once Teachassist's 12-hour limit allows another sync.
function SyncCard({ showAction }: { showAction: boolean }) {
  const { lastSyncedAt, now, isSyncing, cooldown, sync } = useSync();
  const stale =
    !lastSyncedAt || now - new Date(lastSyncedAt).getTime() > 7 * 86400000;

  return (
    <div className="bg-card rounded-lg border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium">
          {isSyncing
            ? "Syncing…"
            : stale
              ? "Grades need a sync"
              : "Grades synced"}
        </p>
        <span
          aria-hidden
          className={cn(
            "size-2 rounded-full",
            isSyncing
              ? "bg-brand animate-pulse"
              : stale
                ? "bg-warning"
                : "bg-success",
          )}
        />
      </div>
      <p className="text-muted-foreground mt-0.5 text-xs">
        {isSyncing
          ? "Talking to Teachassist…"
          : lastSyncedAt
            ? `Last synced ${timeAgo(lastSyncedAt, now)}`
            : "Never synced"}
      </p>
      {!isSyncing && cooldown && (
        <p className="text-muted-foreground text-xs">Next sync in {cooldown}</p>
      )}
      {showAction && !cooldown && (
        <Button
          variant="outline"
          size="sm"
          className="mt-2.5 w-full"
          onClick={sync}
          isLoading={isSyncing}
        >
          {!isSyncing && <RefreshCw aria-hidden />}
          {isSyncing ? "Syncing…" : "Sync now"}
        </Button>
      )}
    </div>
  );
}

// A quiet status footer, like Vercel's "Platform Status" row under its menu actions.
function MenuSyncStatus() {
  const { lastSyncedAt, now, isSyncing } = useSync();
  const stale =
    !lastSyncedAt || now - new Date(lastSyncedAt).getTime() > 7 * 86400000;
  return (
    <div className="text-muted-foreground flex h-8 items-center gap-2 px-2 text-xs">
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-full",
          isSyncing
            ? "bg-brand animate-pulse"
            : stale
              ? "bg-warning"
              : "bg-success",
        )}
      />
      <span className="truncate">
        {isSyncing
          ? "Syncing grades…"
          : lastSyncedAt
            ? `Grades synced ${timeAgo(lastSyncedAt, now)}`
            : "Grades never synced"}
      </span>
    </div>
  );
}

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const options = [
    { value: "system", label: "System", icon: Monitor },
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
  ] as const;

  // Real menu radio items, so arrow keys reach them like every other menu row.
  return (
    <DropdownMenuPrimitive.RadioGroup
      aria-label="Theme"
      value={mounted ? theme : undefined}
      onValueChange={setTheme}
      className="flex items-center rounded-full border p-0.5"
    >
      {options.map(({ value, label, icon: Icon }) => {
        const checked = mounted && theme === value;
        return (
          <DropdownMenuPrimitive.RadioItem
            key={value}
            value={value}
            aria-label={label}
            // Keep the menu open so the change can be seen.
            onSelect={(e) => e.preventDefault()}
            className={cn(
              "data-[highlighted]:ring-ring flex size-6 cursor-pointer items-center justify-center rounded-full outline-none data-[highlighted]:ring-2",
              checked
                ? "bg-accent text-foreground ring-border-strong ring-1"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden className="size-3.5" />
          </DropdownMenuPrimitive.RadioItem>
        );
      })}
    </DropdownMenuPrimitive.RadioGroup>
  );
}

function AccountMenu({
  studentNumber,
  variant,
}: {
  studentNumber: string;
  variant: "icon" | "row";
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.replace("/login");
          router.refresh();
        },
        onError: (e) => {
          setLoggingOut(false);
          toast.error(e.error.message ?? "Couldn't log you out. Try again.");
        },
      },
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {variant === "icon" ? (
          <button
            type="button"
            aria-label="Account menu"
            className="focus-visible:ring-ring hidden cursor-pointer rounded-full outline-none focus-visible:ring-2 sm:block lg:hidden"
          >
            <Avatar seed={studentNumber} className="size-7" />
          </button>
        ) : (
          // Like Vercel's sidebar footer: the whole account row opens the menu above it.
          <button
            type="button"
            aria-label="Account menu"
            className="hover:bg-accent data-[state=open]:bg-accent focus-visible:ring-ring flex h-10 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left outline-none focus-visible:ring-2"
          >
            <Avatar seed={studentNumber} className="size-6" />
            <span className="tabular min-w-0 flex-1 truncate text-[13px] font-medium">
              {studentNumber}
            </span>
            <Ellipsis aria-hidden className="text-muted-foreground size-4" />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === "icon" ? "end" : "start"}
        side={variant === "icon" ? "bottom" : "top"}
        sideOffset={variant === "icon" ? 8 : 16}
        className={
          variant === "icon"
            ? "w-64"
            : "w-(--radix-dropdown-menu-trigger-width) min-w-64"
        }
      >
        <div className="px-2 pt-1.5 pb-2">
          <p className="tabular text-sm font-medium">{studentNumber}</p>
          <p className="text-muted-foreground text-[13px]">YRDSB student</p>
        </div>
        <DropdownMenuSeparator />
        {/* One action group under the identity header, with no dividers inside it. */}
        <div className="flex h-9 items-center justify-between px-2 text-sm">
          <span>Theme</span>
          <ThemeSwitch />
        </div>
        {/* The sidebar already lists these; only the top-bar menu (no sidebar) needs them. */}
        {variant === "icon" && (
          <>
            <DropdownMenuItem asChild>
              <Link href="/updates" className="h-9 justify-between">
                What&apos;s new <Sparkles aria-hidden />
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href={REPORT_ISSUE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 justify-between"
              >
                Report an issue <MessageSquareWarning aria-hidden />
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="h-9 justify-between"
              >
                GitHub <GithubIcon aria-hidden />
              </a>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem
          className="h-9 justify-between"
          disabled={loggingOut}
          onSelect={(e) => {
            e.preventDefault();
            void logout();
          }}
        >
          {loggingOut ? "Logging out…" : "Log out"}
          {loggingOut ? <Spinner /> : <LogOut aria-hidden />}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <MenuSyncStatus />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
