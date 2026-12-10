"use client";

import { SearchIcon, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Spinner } from "~/components/ui/spinner";

export default function Search() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(urlQuery);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastPushed = useRef(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  // Back/Forward (any URL change we didn't just push) cancels pending typing and shows the URL's query.
  useEffect(() => {
    if (urlQuery === lastPushed.current) return;
    clearTimeout(timer.current);
    lastPushed.current = urlQuery;
    setQuery(urlQuery);
  }, [urlQuery]);

  // Back/Forward always wins over a pending search, even when q is unchanged (e.g. pagination).
  useEffect(() => {
    const onPopState = () => {
      clearTimeout(timer.current);
      const q = new URLSearchParams(window.location.search).get("q") ?? "";
      lastPushed.current = q;
      setQuery(q);
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      clearTimeout(timer.current);
    };
  }, []);

  function push(value: string) {
    const trimmed = value.trim();
    if (trimmed === lastPushed.current) return;
    lastPushed.current = trimmed;
    startTransition(() =>
      router.push(
        trimmed ? `?q=${encodeURIComponent(trimmed)}` : "/leaderboard",
        {
          scroll: false,
        },
      ),
    );
  }

  // Debounce typing; only user edits push a new URL.
  function handleChange(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => push(value), 300);
  }

  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        clearTimeout(timer.current);
        push(query);
      }}
    >
      {isPending ? (
        <Spinner className="text-muted-foreground absolute top-1/2 left-3 -translate-y-1/2" />
      ) : (
        <SearchIcon
          aria-hidden
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
      )}
      <input
        ref={inputRef}
        type="search"
        aria-label="Search every class"
        placeholder="Search classes or schools…"
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && query) {
            e.preventDefault();
            handleChange("");
          }
        }}
        className="bg-card border-input placeholder:text-muted-foreground focus-visible:ring-ring/25 focus-visible:border-foreground/40 h-10 w-full rounded-md border pr-14 pl-9 text-sm outline-none hover:border-[#c9c9c9] focus-visible:ring-[3px] dark:hover:border-[#454545] [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            handleChange("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="text-muted-foreground sm:bg-secondary hover:text-foreground absolute top-1/2 right-2 flex h-6 min-w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[11px] sm:border sm:px-1.5"
        >
          {/* A keycap only means something with a keyboard. */}
          <X aria-hidden className="size-4 sm:hidden" />
          <span className="hidden sm:inline">Esc</span>
        </button>
      )}
    </form>
  );
}
