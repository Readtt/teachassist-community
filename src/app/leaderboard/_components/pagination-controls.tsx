"use client";

import { useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import { Separator } from "~/components/ui/separator";

type PaginationControlsProps = {
  currentPage: number;
  maxPages: number;
  totalRecords: number;
};

export default function PaginationControls({
  currentPage,
  maxPages,
  totalRecords,
}: PaginationControlsProps) {
  const searchParams = useSearchParams();

  const createPageHref = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    return `?${params.toString()}`;
  };

  return (
    <Pagination className="flex-wrap items-center justify-start gap-1">
      <PaginationContent>
        {/* Previous */}
        <PaginationItem>
          <PaginationPrevious
            href={currentPage > 1 ? createPageHref(currentPage - 1) : undefined}
            aria-disabled={currentPage <= 1}
            className={
              currentPage <= 1 ? "pointer-events-none opacity-50" : undefined
            }
          />
        </PaginationItem>

        {/* First Page */}
        <PaginationItem>
          <PaginationLink
            href={createPageHref(1)}
            isActive={currentPage === 1}
          >
            1
          </PaginationLink>
        </PaginationItem>

        {/* Left Ellipsis */}
        {currentPage > 3 && (
          <PaginationItem aria-hidden="true">
            <Separator orientation="vertical" />
          </PaginationItem>
        )}

        {/* Pages Around Current */}
        {[-1, 0, 1].map((offset) => {
          const p = currentPage + offset;
          if (p > 1 && p < maxPages) {
            return (
              <PaginationItem key={p}>
                <PaginationLink
                  href={createPageHref(p)}
                  isActive={currentPage === p}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            );
          }
          return null;
        })}

        {/* Right Ellipsis */}
        {currentPage <= maxPages - 3 && (
          <PaginationItem aria-hidden="true">
            <Separator orientation="vertical" />
          </PaginationItem>
        )}

        {/* Last Page */}
        {maxPages > 1 && (
          <PaginationItem>
            <PaginationLink
              href={createPageHref(maxPages)}
              isActive={currentPage === maxPages}
            >
              {maxPages}
            </PaginationLink>
          </PaginationItem>
        )}

        {/* Next */}
        <PaginationItem>
          <PaginationNext
            href={currentPage < maxPages ? createPageHref(currentPage + 1) : undefined}
            aria-disabled={currentPage >= maxPages}
            className={
              currentPage >= maxPages
                ? "pointer-events-none opacity-50"
                : undefined
            }
          />
        </PaginationItem>
      </PaginationContent>
      <p className="text-muted-foreground ml-1 text-xs">
        {totalRecords.toLocaleString()} records
      </p>
    </Pagination>
  );
}
