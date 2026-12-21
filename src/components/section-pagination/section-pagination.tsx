"use client";

import { useSearchParams } from "next/navigation";
import { FC, useEffect, useState } from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { pageWindow } from "@/lib/pagination";
import { cn } from "@/lib/utils";

export interface SectionPaginationProps {
  currentPage: number;
  totalPages: number;
  nextPage?: number | null;
  prevPage?: number | null;
  scrollId?: string; // ID of the element to scroll to after pagination change
  className?: string;
}

export const SectionPagination: FC<SectionPaginationProps> = ({
  currentPage,
  totalPages,
  nextPage,
  prevPage,
  scrollId,
  className,
}) => {
  const searchParams = useSearchParams();

  const [firstRender, setFirstRender] = useState(true);

  useEffect(() => {
    // Ensure this effect runs only after the first render
    if (firstRender) {
      setFirstRender(false);
      return;
    }

    if (scrollId) {
      const params = new URLSearchParams(searchParams.toString());

      if (params.get("page")) {
        document.getElementById(scrollId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollId, searchParams]);

  const createQueryString = (page: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page);

    return "?" + params.toString();
  };

  const prevPageUrl =
    prevPage && prevPage > 0 ? createQueryString(prevPage.toString()) : "#";

  const nextPageUrl =
    nextPage && nextPage <= totalPages
      ? createQueryString(nextPage.toString())
      : "#";

  // Phones fit the ends and the current page; wider screens add a page on
  // each side. Each list is shown only where it fits.
  const windows = [
    { siblings: 0, compact: true, className: "sm:hidden" },
    { siblings: 1, compact: false, className: "max-sm:hidden" },
  ];

  return (
    <Pagination className={cn(className)}>
      {windows.map(({ siblings, compact, className: visibility }) => (
        <PaginationContent key={siblings} className={visibility}>
          <PaginationItem>
            <PaginationPrevious
              href={prevPageUrl}
              disabled={prevPageUrl.includes("#")}
              size={compact ? "icon" : "default"}
              className={cn(compact && "size-8")}
            />
          </PaginationItem>
          {pageWindow(currentPage, totalPages, siblings).map((page, index) =>
            page === "gap" ? (
              <PaginationItem key={`gap-${index}`}>
                <PaginationEllipsis className={cn(compact && "w-6")} />
              </PaginationItem>
            ) : (
              <PaginationItem key={page}>
                <PaginationLink
                  isActive={page === currentPage}
                  href={createQueryString(page.toString())}
                  className={cn("tabular-nums", compact && "size-8")}
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            ),
          )}
          <PaginationItem>
            <PaginationNext
              href={nextPageUrl}
              disabled={nextPageUrl.includes("#")}
              size={compact ? "icon" : "default"}
              className={cn(compact && "size-8")}
            />
          </PaginationItem>
        </PaginationContent>
      ))}
    </Pagination>
  );
};
