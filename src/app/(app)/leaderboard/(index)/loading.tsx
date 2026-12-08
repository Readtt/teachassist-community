import { SearchIcon } from "lucide-react";
import { ListSkeleton } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading classes"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      {/* The search field and heading are static, so they render for real; only the list is grey. */}
      <div
        aria-hidden
        className="bg-card border-input text-subtle flex h-10 w-full items-center gap-2 rounded-md border pl-3 text-sm"
      >
        <SearchIcon className="text-muted-foreground size-4" />
        <span className="pl-0.5">Search classes or schools…</span>
      </div>
      <div className="mt-6 mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h1 className="text-sm font-semibold">Your classes</h1>
        <p className="text-muted-foreground text-[13px]">
          Open a class to see its class, school and district rankings.
        </p>
      </div>
      <ListSkeleton columns rows={4} />
    </div>
  );
}
