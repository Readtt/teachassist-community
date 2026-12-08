"use client";

import { ChevronLeft, ChevronRight, FileQuestion } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EmptyState } from "~/components/empty-state";
import { buttonVariants } from "~/components/ui/button";
import { Card } from "~/components/ui/card";
import { cn } from "~/lib/utils";

function usePageHref() {
  const searchParams = useSearchParams();
  return (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    return `?${params.toString()}`;
  };
}

// A saved link can point past the last page once results shrink: say so and link back.
export function PastEnd({ lastPage }: { lastPage: number }) {
  const href = usePageHref();
  return (
    <Card>
      <EmptyState
        icon={FileQuestion}
        title="This page is empty"
        action={
          <Link
            href={href(lastPage)}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Go to page {lastPage}
          </Link>
        }
      >
        The results end on page {lastPage}.
      </EmptyState>
    </Card>
  );
}

type PaginationControlsProps = {
  currentPage: number;
  maxPages: number;
  totalRecords: number;
  pageSize: number;
  noun?: [string, string];
};

export default function PaginationControls({
  currentPage,
  maxPages,
  totalRecords,
  pageSize,
  noun = ["result", "results"],
}: PaginationControlsProps) {
  const href = usePageHref();

  // Past the last page, PastEnd takes the list's place and links back.
  if (totalRecords === 0 || currentPage > maxPages) return null;
  const first = (currentPage - 1) * pageSize + 1;
  const last = Math.min(totalRecords, currentPage * pageSize);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < maxPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 pt-3"
    >
      <p className="text-muted-foreground tabular text-[13px]">
        {`${first.toLocaleString("en-CA")}–${last.toLocaleString("en-CA")} of ${totalRecords.toLocaleString("en-CA")} ${totalRecords === 1 ? noun[0] : noun[1]}`}
      </p>
      {maxPages > 1 && (
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground tabular hidden text-[13px] sm:inline">
            Page {currentPage} of {maxPages}
          </span>
          <Link
            href={hasPrev ? href(currentPage - 1) : "#"}
            aria-disabled={!hasPrev}
            tabIndex={hasPrev ? undefined : -1}
            aria-label="Previous page"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-sm" }),
            )}
          >
            <ChevronLeft />
          </Link>
          <Link
            href={hasNext ? href(currentPage + 1) : "#"}
            aria-disabled={!hasNext}
            tabIndex={hasNext ? undefined : -1}
            aria-label="Next page"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-sm" }),
            )}
          >
            <ChevronRight />
          </Link>
        </div>
      )}
    </nav>
  );
}
