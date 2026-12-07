"use client";

import { SearchIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Input } from "~/components/ui/input";

export default function Search() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(urlQuery);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastPushed = useRef(urlQuery);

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

  // Debounce typing; only user edits push a new URL.
  function handleChange(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const trimmed = value.trim();
      if (trimmed === lastPushed.current) return;
      lastPushed.current = trimmed;
      router.push(
        trimmed ? `?q=${encodeURIComponent(trimmed)}` : "/leaderboard",
      );
    }, 400);
  }

  return (
    <div className="flex w-full items-center gap-2 py-4">
      <div className="relative w-full max-w-md">
        <SearchIcon
          aria-hidden
          className="text-muted-foreground absolute top-[50%] left-3 h-5 w-5 -translate-y-1/2"
        />
        <Input
          type="search"
          aria-label="Search classes"
          placeholder="Search codes, classes or schools..."
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full pl-10"
        />
      </div>
    </div>
  );
}
