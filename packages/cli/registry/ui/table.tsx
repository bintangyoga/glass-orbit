"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Table
 *
 * Plain, composable table parts (no data library). Bring your own sorting,
 * filtering and paging; pair it with Pagination (glass-orbit add pagination).
 *
 * <Table layout="stack">
 *   <TableHeader>
 *     <TableRow>
 *       <TableHead sort={sort.email}>
 *         <TableSortButton sort={sort.email} onClick={() => toggle("email")}>Email</TableSortButton>
 *       </TableHead>
 *       <TableHead>Status</TableHead>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell label="Email">dina@example.com</TableCell>
 *       <TableCell label="Status"><Badge variant="success">Active</Badge></TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 *
 * Mobile first, two layouts for phones:
 * - layout="scroll" (default): the table keeps its columns and scrolls sideways.
 * - layout="stack": each row becomes a card, and each cell shows its `label`
 *   in front of it. From the md breakpoint (768px) up both are a normal table.
 *
 * variant="glass" (default) puts it on a glass card, "solid" turns the glass off,
 * "plain" draws no card (when it already sits in one).
 *
 * Sticky columns: give a column's TableHead and its TableCells the same
 * `sticky="left"` or `sticky="right"`, and it stays put while the rest scrolls
 * sideways. Several pinned columns line up next to each other (the offsets are
 * measured for you), and the inner edge gets a soft shadow only while columns
 * slide underneath. Pinned cells use --orbit-table-sticky-bg as their background;
 * set it on containerClassName when the table sits on another surface
 * (variant="plain"). With layout="stack" columns are not pinned on phones.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/table
 */

type Layout = "scroll" | "stack";
const LayoutContext = React.createContext<Layout>("scroll");

const tableContainerVariants = cva("group/table relative w-full", {
  variants: {
    variant: {
      glass: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)]",
        "bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-xl",
        "shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-shadow,#000)_5%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        // Rim (depth styles; border colours, since the table scrolls), neutral so rows stay calm
        "orbit-rim-edge [--orbit-rim-strength:20%]",
        // Pinned cells: the card's glass tint over the page colour, fully opaque,
        // so text sliding underneath never shows through.
        "[--orbit-table-sticky-bg:color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),var(--orbit-background,#fff))]",
      ].join(" "),
      solid: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)] bg-[var(--orbit-card,var(--orbit-popover))]",
        "[--orbit-table-sticky-bg:var(--orbit-card,var(--orbit-popover))]",
      ].join(" "),
      // No card of its own: pinned cells default to the card colour; override
      // --orbit-table-sticky-bg to match the surface the table sits on.
      plain: "[--orbit-table-sticky-bg:var(--orbit-card,var(--orbit-popover))]",
    },
    layout: {
      scroll: "overflow-x-auto overscroll-x-contain",
      // The cards bring their own surface on phones.
      stack:
        "max-md:!border-0 max-md:!bg-transparent max-md:!shadow-none max-md:!backdrop-blur-none md:overflow-x-auto",
    },
  },
  defaultVariants: { variant: "glass", layout: "scroll" },
});

export interface TableProps
  extends React.TableHTMLAttributes<HTMLTableElement>,
    VariantProps<typeof tableContainerVariants> {
  /** Class for the wrapper that draws the card and scrolls. */
  containerClassName?: string;
}

type Sticky = "left" | "right";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

function toggleData(el: HTMLElement, name: string, on: boolean) {
  if (on) el.setAttribute(name, "");
  else el.removeAttribute(name);
}

/** Walks a row's cells with their column index (colSpan counted). */
function forEachCell(row: HTMLTableRowElement, fn: (cell: HTMLTableCellElement, column: number) => void) {
  let column = 0;
  for (const cell of Array.from(row.cells)) {
    fn(cell, column);
    column += cell.colSpan || 1;
  }
}

/**
 * Lines up pinned columns and tracks the sideways scroll.
 *
 * - Each pinned cell gets --orbit-sticky-offset: the widths of the pinned
 *   columns before it on its side, so several pinned columns sit side by side.
 * - The innermost pinned column on each side gets data-sticky-edge.
 * - The container gets data-overflow-left / data-overflow-right while columns
 *   are hidden under that edge, which shows the edge shadow.
 */
function useStickyColumns(
  containerRef: React.RefObject<HTMLDivElement | null>,
  tableRef: React.RefObject<HTMLTableElement | null>
) {
  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    const table = tableRef.current;
    if (!container || !table) return;

    let pinned = false;
    let frame = 0;

    const updateScroll = () => {
      if (!pinned) {
        toggleData(container, "data-overflow-left", false);
        toggleData(container, "data-overflow-right", false);
        return;
      }
      const max = container.scrollWidth - container.clientWidth;
      // Right-to-left pages report negative scrollLeft values.
      const x = Math.abs(container.scrollLeft);
      toggleData(container, "data-overflow-left", x > 0.5);
      toggleData(container, "data-overflow-right", x < max - 0.5);
    };

    const layout = () => {
      frame = 0;
      const rows = Array.from(table.rows);
      // Measure on the first row that pins something (usually the header).
      const reference = rows.find((row) => row.querySelector(":scope > [data-sticky]"));
      pinned = Boolean(reference);
      if (!reference) {
        updateScroll();
        return;
      }

      const cells: { cell: HTMLTableCellElement; column: number; side: Sticky }[] = [];
      forEachCell(reference, (cell, column) => {
        const side = cell.dataset.sticky;
        if (side === "left" || side === "right") cells.push({ cell, column, side });
      });

      const offsets = new Map<string, number>();
      let left = 0;
      for (const { cell, column, side } of cells) {
        if (side !== "left") continue;
        offsets.set(`left:${column}`, left);
        left += cell.getBoundingClientRect().width;
      }
      let right = 0;
      for (const { cell, column, side } of [...cells].reverse()) {
        if (side !== "right") continue;
        offsets.set(`right:${column}`, right);
        right += cell.getBoundingClientRect().width;
      }
      const leftEdge = Math.max(-1, ...cells.filter((c) => c.side === "left").map((c) => c.column));
      const rightEdge = Math.min(Infinity, ...cells.filter((c) => c.side === "right").map((c) => c.column));

      for (const row of rows) {
        forEachCell(row, (cell, column) => {
          const side = cell.dataset.sticky;
          if (side !== "left" && side !== "right") {
            if (cell.hasAttribute("data-sticky-edge")) cell.removeAttribute("data-sticky-edge");
            return;
          }
          cell.style.setProperty("--orbit-sticky-offset", `${offsets.get(`${side}:${column}`) ?? 0}px`);
          const edge = side === "left" ? column === leftEdge : column === rightEdge;
          if (edge) cell.setAttribute("data-sticky-edge", side);
          else cell.removeAttribute("data-sticky-edge");
        });
      }
      updateScroll();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(layout);
    };

    layout();
    container.addEventListener("scroll", updateScroll, { passive: true });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    resize?.observe(container);
    resize?.observe(table);
    // Rows come and go, and columns get pinned or unpinned.
    const mutations =
      typeof MutationObserver === "undefined" ? null : new MutationObserver(schedule);
    mutations?.observe(table, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-sticky"] });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      container.removeEventListener("scroll", updateScroll);
      resize?.disconnect();
      mutations?.disconnect();
    };
  }, [containerRef, tableRef]);
}

/**
 * Classes for a pinned cell (TableHead or TableCell with `sticky`).
 * The edge shadow is an ::after just outside the innermost pinned column.
 */
function stickyClasses(sticky: Sticky | undefined, layout: Layout, head: boolean) {
  if (!sticky) return undefined;
  return cn(
    "sticky",
    sticky === "left" ? "left-[var(--orbit-sticky-offset,0px)]" : "right-[var(--orbit-sticky-offset,0px)]",
    head ? "z-20" : "z-10",
    // Its own background, so the columns sliding underneath stay hidden. The row
    // tint (hover, selected) and, on headers, the gray band are layered on top.
    head
      ? "[background:linear-gradient(color-mix(in_srgb,var(--orbit-foreground)_4%,transparent),color-mix(in_srgb,var(--orbit-foreground)_4%,transparent)),var(--orbit-table-sticky-bg)]"
      : "[background:linear-gradient(var(--orbit-table-row-tint,transparent),var(--orbit-table-row-tint,transparent)),var(--orbit-table-sticky-bg)]",
    // Edge: hairline plus a soft shadow, shown only while columns are hidden under it.
    "after:pointer-events-none after:absolute after:inset-y-0 after:w-3 after:opacity-0 after:content-['']",
    "after:transition-opacity after:duration-150 motion-reduce:after:transition-none",
    "after:from-[color-mix(in_srgb,var(--orbit-shadow,#000)_calc(var(--orbit-inner-shadow,0.1)*80%),transparent)] after:to-transparent",
    "data-[sticky-edge=left]:after:left-full data-[sticky-edge=left]:after:border-l data-[sticky-edge=left]:after:border-[var(--orbit-border)] data-[sticky-edge=left]:after:bg-gradient-to-r",
    "data-[sticky-edge=right]:after:right-full data-[sticky-edge=right]:after:border-r data-[sticky-edge=right]:after:border-[var(--orbit-border)] data-[sticky-edge=right]:after:bg-gradient-to-l",
    "group-data-[overflow-left]/table:data-[sticky-edge=left]:after:opacity-100",
    "group-data-[overflow-right]/table:data-[sticky-edge=right]:after:opacity-100",
    // Stacked rows on phones are cards: nothing to pin.
    layout === "stack" &&
      "max-md:static max-md:z-auto max-md:[background:none] max-md:backdrop-blur-none max-md:after:hidden"
  );
}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerClassName, variant, layout, ...props }, ref) => {
    const resolved: Layout = layout ?? "scroll";
    const containerRef = React.useRef<HTMLDivElement>(null);
    const tableRef = React.useRef<HTMLTableElement>(null);
    React.useImperativeHandle(ref, () => tableRef.current as HTMLTableElement);
    useStickyColumns(containerRef, tableRef);
    return (
      <LayoutContext.Provider value={resolved}>
        <div
          ref={containerRef}
          data-slot="table-container"
          className={cn(tableContainerVariants({ variant, layout: resolved }), containerClassName)}
        >
          <table
            ref={tableRef}
            data-slot="table"
            data-layout={resolved}
            className={cn(
              "w-full caption-bottom border-separate border-spacing-0 text-sm text-[var(--orbit-foreground)]",
              resolved === "stack" && "max-md:block",
              className
            )}
            {...props}
          />
        </div>
      </LayoutContext.Provider>
    );
  }
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <thead
        ref={ref}
        data-slot="table-header"
        className={cn(
          // On a stacked phone layout the labels move into each cell.
          layout === "stack" && "max-md:sr-only",
          className
        )}
        {...props}
      />
    );
  }
);
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <tbody
        ref={ref}
        data-slot="table-body"
        className={cn(
          "[&>tr:last-child>td]:border-b-0",
          layout === "stack" && "max-md:flex max-md:flex-col max-md:gap-3",
          className
        )}
        {...props}
      />
    );
  }
);
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <tfoot
        ref={ref}
        data-slot="table-footer"
        className={cn(
          "font-medium [&>tr>td]:border-b-0 [&>tr>td]:border-t [&>tr>td]:border-[var(--orbit-border)]",
          layout === "stack" && "max-md:block max-md:pt-3",
          className
        )}
        {...props}
      />
    );
  }
);
TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <tr
        ref={ref}
        data-slot="table-row"
        className={cn(
          "transition-colors duration-150",
          // The tint is a variable so pinned cells, which paint their own background, follow it.
          "bg-[var(--orbit-table-row-tint)] [--orbit-table-row-tint:transparent]",
          "[tbody>&]:hover:[--orbit-table-row-tint:color-mix(in_srgb,var(--orbit-foreground)_3%,transparent)]",
          "data-[state=selected]:[--orbit-table-row-tint:color-mix(in_srgb,var(--orbit-primary)_8%,transparent)]",
          layout === "stack" && [
            "max-md:relative max-md:flex max-md:flex-col max-md:gap-2 max-md:p-4",
            "max-md:rounded-[calc(var(--orbit-radius)*1.25)] max-md:border max-md:border-[var(--orbit-border)]",
            "max-md:bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] max-md:backdrop-blur-xl",
            "max-md:shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-shadow,#000)_5%,transparent)]",
            "max-md:[tbody>&]:hover:bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
          ],
          className
        )}
        {...props}
      />
    );
  }
);
TableRow.displayName = "TableRow";

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** The column's sort state; sets aria-sort for screen readers. */
  sort?: "asc" | "desc" | false;
  /** Pin this column to the left or right edge. Give its TableCells the same value. */
  sticky?: Sticky;
}

/**
 * Column heading. The header row reads as a soft gray band with rounded ends.
 */
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, sort, sticky, scope = "col", ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <th
        ref={ref}
        scope={scope}
        data-slot="table-head"
        data-sticky={sticky}
        data-sort={sort || undefined}
        aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : undefined}
        className={cn(
          "h-10 whitespace-nowrap px-3 text-left align-middle text-xs font-medium text-[var(--orbit-muted-foreground)]",
          // Pinned headers paint the same band over their own background (see stickyClasses).
          !sticky && "bg-[color-mix(in_srgb,var(--orbit-foreground)_4%,transparent)]",
          "first:rounded-l-[var(--orbit-radius)] first:pl-4 last:rounded-r-[var(--orbit-radius)] last:pr-4",
          "[&:has([role=checkbox])]:w-10",
          stickyClasses(sticky, layout, true),
          className
        )}
        {...props}
      />
    );
  }
);
TableHead.displayName = "TableHead";

export interface TableSortButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Current sort of this column. Usually the same value as the TableHead's `sort`. */
  sort?: "asc" | "desc" | false;
}

/** A sortable column label: put it inside TableHead and toggle sort in onClick. */
const TableSortButton = React.forwardRef<HTMLButtonElement, TableSortButtonProps>(
  ({ className, sort, children, type = "button", ...props }, ref) => {
    const Icon = sort === "asc" ? ArrowUp : sort === "desc" ? ArrowDown : ChevronsUpDown;
    return (
      <button
        ref={ref}
        type={type}
        data-slot="table-sort-button"
        className={cn(
          "-mx-1.5 inline-flex h-8 items-center gap-1 rounded-[calc(var(--orbit-radius)*0.75)] px-1.5 font-medium outline-none cursor-[var(--orbit-cursor,pointer)]",
          "hover:text-[var(--orbit-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
          sort && "text-[var(--orbit-foreground)]",
          className
        )}
        {...props}
      >
        {children}
        <Icon className={cn("size-3.5 shrink-0", !sort && "opacity-50")} aria-hidden />
      </button>
    );
  }
);
TableSortButton.displayName = "TableSortButton";

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Column name shown in front of the value when layout="stack" on phones. */
  label?: string;
  /** Pin this column to the left or right edge, like its TableHead. */
  sticky?: Sticky;
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, label, sticky, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <td
        ref={ref}
        data-slot="table-cell"
        data-label={label}
        data-sticky={sticky}
        className={cn(
          "h-14 border-b border-[var(--orbit-border)] px-3 align-middle first:pl-4 last:pr-4",
          "[&:has([role=checkbox])]:w-10",
          layout === "stack" && [
            "max-md:flex max-md:h-auto max-md:min-h-6 max-md:items-center max-md:justify-between max-md:gap-4 max-md:border-0 max-md:p-0 max-md:text-right",
            "max-md:before:shrink-0 max-md:before:text-left max-md:before:text-[var(--orbit-muted-foreground)] max-md:before:content-[attr(data-label)]",
          ],
          stickyClasses(sticky, layout, false),
          className
        )}
        {...props}
      />
    );
  }
);
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
  ({ className, ...props }, ref) => (
    <caption
      ref={ref}
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-[var(--orbit-muted-foreground)]", className)}
      {...props}
    />
  )
);
TableCaption.displayName = "TableCaption";

/** A full-width row for "No codes found" and loading states. */
const TableEmpty = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement> & { colSpan: number }
>(({ className, colSpan, children, ...props }, ref) => (
  <tr ref={ref} data-slot="table-empty" className={className} {...props}>
    <td
      colSpan={colSpan}
      className="h-32 px-4 text-center text-sm text-[var(--orbit-muted-foreground)] max-md:block max-md:h-auto max-md:py-10"
    >
      {children}
    </td>
  </tr>
));
TableEmpty.displayName = "TableEmpty";

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableSortButton,
  TableCell,
  TableCaption,
  TableEmpty,
};
