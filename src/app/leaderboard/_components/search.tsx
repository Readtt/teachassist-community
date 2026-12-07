"use client";

import { SearchIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "~/components/ui/input";

export default function Search() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);

  // Debounce typing
  useEffect(() => {
    const timeout = setTimeout(() => {
      const trimmed = query.trim();
      const current = searchParams.get("q") ?? "";

      if (trimmed !== current) {
        router.push(
          trimmed ? `?q=${encodeURIComponent(trimmed)}` : "/leaderboard",
        );
      }
    }, 400);

    return () => clearTimeout(timeout); // reset on new keystroke
  }, [query, router, searchParams]);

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
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10"
        />
      </div>
    </div>
  );
}
