"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { mergeProps } from "@base-ui/react/merge-props";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Pagination
 *
 * Composable page links. Works with buttons (state in React) or real links
 * (pass `render={<a href="?page=2" />}`, or your router's Link).
 *
 * const pages = getPageRange({ page, pageCount });
 *
 * <Pagination>
 *   <PaginationContent pageCount={pageCount}>
 *     <PaginationItem>
 *       <PaginationPrevious disabled={page === 1} onClick={() => setPage(page - 1)} />
 *     </PaginationItem>
 *     {pages.map((p, i) =>
 *       p === "ellipsis" ? (
 *         <PaginationItem key={`e${i}`}><PaginationEllipsis /></PaginationItem>
 *       ) : (
 *         <PaginationItem key={p}>
 *           <PaginationLink isActive={p === page} onClick={() => setPage(p)}>{p}</PaginationLink>
 *         </PaginationItem>
 *       )
 *     )}
 *     <PaginationItem>
 *       <PaginationNext disabled={page === pageCount} onClick={() => setPage(page + 1)} />
 *     </PaginationItem>
 *   </PaginationContent>
 * </Pagination>
 *
 * Mobile first: 44px tap targets on phones, 36px from the md breakpoint (768px)
 * up. Previous and Next show their label only from sm up. With `pageCount` on
 * PaginationContent, phones show previous, "2 / 9", next instead of every number.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/pagination
 */

const PAGINATION_SHAPE = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)]",
  pill: "[--orbit-control-radius:9999px]",
} as const;

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  /** "rounded" (default, follows --orbit-radius) or "pill". Without it, --orbit-shape decides. */
  shape?: "rounded" | "pill";
  /** Name for screen readers. Default: "Pagination" */
  "aria-label"?: string;
}

const Pagination = ({ className, shape, "aria-label": label = "Pagination", ...props }: PaginationProps) => (
  <nav
    aria-label={label}
    data-slot="pagination"
    className={cn("flex w-full justify-center", shape && PAGINATION_SHAPE[shape], className)}
    {...props}
  />
);
Pagination.displayName = "Pagination";

/** The page count from PaginationContent, for the "2 / 9" of the current page on phones */
const PageCountContext = React.createContext<number | undefined>(undefined);

export interface PaginationContentProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Number of pages. Below 768px only previous, "2 / 9" and next show, so the bar always fits. */
  pageCount?: number;
}

const PaginationContent = React.forwardRef<HTMLUListElement, PaginationContentProps>(
  ({ className, pageCount, ...props }, ref) => (
    <PageCountContext.Provider value={pageCount}>
      <ul
        ref={ref}
        data-slot="pagination-content"
        className={cn(
          "flex flex-row items-center gap-1",
          // Phone form: hide the gaps and every page but the current one
          pageCount != null && [
            "max-md:[&>li:has([data-slot=pagination-ellipsis])]:hidden",
            "max-md:[&>li:has([data-slot=pagination-link]:not([data-active]):not([data-step]))]:hidden",
          ],
          className
        )}
        {...props}
      />
    </PageCountContext.Provider>
  )
);
PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<HTMLLIElement, React.LiHTMLAttributes<HTMLLIElement>>(
  ({ className, ...props }, ref) => (
    <li ref={ref} data-slot="pagination-item" className={className} {...props} />
  )
);
PaginationItem.displayName = "PaginationItem";

const LINK_BASE = [
  "inline-flex h-11 min-w-11 select-none items-center justify-center gap-1 rounded-[var(--orbit-control-radius,var(--orbit-radius))] px-3 text-sm font-medium tabular-nums cursor-[var(--orbit-cursor,pointer)]",
  "md:h-9 md:min-w-9 md:px-2.5",
  "text-[var(--orbit-foreground)] outline-none transition-[background-color,color,transform] duration-150 active:scale-[0.97]",
  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  "aria-disabled:pointer-events-none aria-disabled:opacity-40",
  "data-[active]:bg-[var(--orbit-primary)] data-[active]:text-[var(--orbit-primary-foreground)] data-[active]:hover:bg-[var(--orbit-primary)]",
  "motion-reduce:transition-none motion-reduce:active:scale-100",
  "[&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

export interface PaginationLinkProps
  extends Omit<useRender.ComponentProps<"button">, "className"> {
  className?: string;
  /** The current page. */
  isActive?: boolean;
  /** Turns it off (sets aria-disabled and ignores clicks, also when rendered as a link). */
  disabled?: boolean;
}

/** A page button. Use `render={<a href="..." />}` to make it a link. */
const PaginationLink = React.forwardRef<HTMLElement, PaginationLinkProps>(
  ({ className, isActive, disabled, render, onClick, ...props }, ref) => {
    const pageCount = React.useContext(PageCountContext);
    const defaultProps: React.HTMLAttributes<HTMLElement> & Record<string, unknown> = {
      "data-slot": "pagination-link",
      "data-active": isActive ? "" : undefined,
      "aria-current": isActive ? "page" : undefined,
      "aria-disabled": disabled || undefined,
      className: cn(LINK_BASE, className),
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        (onClick as React.MouseEventHandler<HTMLElement> | undefined)?.(event);
      },
    };
    if (!render) defaultProps.type = "button";
    if (isActive && pageCount != null) {
      defaultProps.children = (
        <>
          {props.children}
          <span className="md:hidden">/ {pageCount}</span>
        </>
      );
    }
    return useRender({
      defaultTagName: "button",
      render,
      ref,
      props: mergeProps<"button">(props, defaultProps as never),
    });
  }
);
PaginationLink.displayName = "PaginationLink";

export interface PaginationStepProps extends PaginationLinkProps {
  /** Text next to the arrow (visible from sm up, always read by screen readers). */
  label?: string;
}

const PaginationPrevious = React.forwardRef<HTMLElement, PaginationStepProps>(
  ({ className, label = "Previous", children, ...props }, ref) => (
    <PaginationLink ref={ref} data-step="previous" aria-label={label} className={cn("sm:pl-2", className)} {...props}>
      {children ?? (
        <>
          <ChevronLeft aria-hidden />
          <span className="hidden sm:inline">{label}</span>
        </>
      )}
    </PaginationLink>
  )
);
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = React.forwardRef<HTMLElement, PaginationStepProps>(
  ({ className, label = "Next", children, ...props }, ref) => (
    <PaginationLink ref={ref} data-step="next" aria-label={label} className={cn("sm:pr-2", className)} {...props}>
      {children ?? (
        <>
          <span className="hidden sm:inline">{label}</span>
          <ChevronRight aria-hidden />
        </>
      )}
    </PaginationLink>
  )
);
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => (
  <span
    aria-hidden
    data-slot="pagination-ellipsis"
    className={cn(
      "flex h-11 w-8 items-center justify-center text-[var(--orbit-muted-foreground)] md:h-9",
      className
    )}
    {...props}
  >
    <Ellipsis className="size-4" />
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

/** "Page 2 of 9" or "Showing 11–20 of 184"; put your own words in children. */
const PaginationSummary = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p
    data-slot="pagination-summary"
    aria-live="polite"
    className={cn("text-sm tabular-nums text-[var(--orbit-muted-foreground)]", className)}
    {...props}
  />
);
PaginationSummary.displayName = "PaginationSummary";

/**
 * Which page numbers to show: always the first and last, `siblings` pages on each
 * side of the current one, and "ellipsis" for the gaps. The list keeps the same
 * length while you page, so the buttons don't jump around.
 *
 * getPageRange({ page: 5, pageCount: 20 }) // [1, "ellipsis", 4, 5, 6, "ellipsis", 20]
 */
function getPageRange({
  page,
  pageCount,
  siblings = 1,
}: {
  page: number;
  pageCount: number;
  siblings?: number;
}): Array<number | "ellipsis"> {
  const total = Math.max(0, Math.floor(pageCount));
  if (total === 0) return [];
  const current = Math.min(Math.max(1, Math.floor(page)), total);
  const slots = siblings * 2 + 5; // first, last, current, two ellipses, siblings
  const range = (from: number, to: number) =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  if (total <= slots) return range(1, total);

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeftGap = left > 3;
  const showRightGap = right < total - 2;

  if (!showLeftGap && showRightGap) {
    return [...range(1, 3 + siblings * 2), "ellipsis", total];
  }
  if (showLeftGap && !showRightGap) {
    return [1, "ellipsis", ...range(total - (2 + siblings * 2), total)];
  }
  return [1, "ellipsis", ...range(left, right), "ellipsis", total];
}

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
  PaginationSummary,
  getPageRange,
};
