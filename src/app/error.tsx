"use client";

import { useEffect } from "react";
import { LogoMark } from "~/components/brand";
import { ErrorState } from "~/components/error-state";

// Catches failures above the signed-in layout too, e.g. the database being unreachable.
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="bg-background flex min-h-svh flex-col">
      <header className="flex h-16 items-center px-4 sm:px-6">
        <LogoMark className="size-7" />
      </header>
      <ErrorState digest={error.digest} onRetry={reset} />
    </main>
  );
}
