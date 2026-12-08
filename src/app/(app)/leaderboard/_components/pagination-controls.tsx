"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonVariants } from "~/components/ui/button";
import { cn } from "~/lib/utils";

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
  const searchParams = useSearchParams();

  const href = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    return `?${params.toString()}`;
  };

  if (totalRecords === 0) return null;
  const pastEnd = currentPage > maxPages;
  const first = (currentPage - 1) * pageSize + 1;
  const last = Math.min(totalRecords, currentPage * pageSize);
  const hasPrev = currentPage > 1;
  // A saved link can point past the last page once results shrink; keep a way back.
  const prevPage = Math.min(currentPage - 1, maxPages);
  const hasNext = currentPage < maxPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 pt-3"
    >
      <p className="text-muted-foreground tabular text-[13px]">
        {pastEnd
          ? `Page ${currentPage} is past the end. There are ${maxPages} page${maxPages === 1 ? "" : "s"}.`
          : `${first.toLocaleString("en-CA")}–${last.toLocaleString("en-CA")} of ${totalRecords.toLocaleString("en-CA")} ${totalRecords === 1 ? noun[0] : noun[1]}`}
      </p>
      {(maxPages > 1 || currentPage > 1) && (
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground tabular hidden text-[13px] sm:inline">
            Page {currentPage} of {maxPages}
          </span>
          <Link
            href={hasPrev ? href(prevPage) : "#"}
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
