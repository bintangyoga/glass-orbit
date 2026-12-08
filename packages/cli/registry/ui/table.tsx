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
 * @see https://orbitdesign.vercel.app/docs/components/table
 */

type Layout = "scroll" | "stack";
const LayoutContext = React.createContext<Layout>("scroll");

const tableContainerVariants = cva("relative w-full", {
  variants: {
    variant: {
      glass: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)]",
        "bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-xl",
        "shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-shadow,#000)_5%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
      ].join(" "),
      solid:
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)] bg-[var(--orbit-card,var(--orbit-popover))]",
      plain: "",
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

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerClassName, variant, layout, ...props }, ref) => {
    const resolved: Layout = layout ?? "scroll";
    return (
      <LayoutContext.Provider value={resolved}>
        <div
          data-slot="table-container"
          className={cn(tableContainerVariants({ variant, layout: resolved }), containerClassName)}
        >
          <table
            ref={ref}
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
          "[tbody>&]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_3%,transparent)]",
          "data-[state=selected]:bg-[color-mix(in_srgb,var(--orbit-primary)_8%,transparent)]",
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
}

/**
 * Column heading. The header row reads as a soft gray band with rounded ends.
 */
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, sort, scope = "col", ...props }, ref) => (
    <th
      ref={ref}
      scope={scope}
      data-slot="table-head"
      data-sort={sort || undefined}
      aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : undefined}
      className={cn(
        "h-10 whitespace-nowrap px-3 text-left align-middle text-xs font-medium text-[var(--orbit-muted-foreground)]",
        "bg-[color-mix(in_srgb,var(--orbit-foreground)_4%,transparent)]",
        "first:rounded-l-[var(--orbit-radius)] first:pl-4 last:rounded-r-[var(--orbit-radius)] last:pr-4",
        "[&:has([role=checkbox])]:w-10",
        className
      )}
      {...props}
    />
  )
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
          "-mx-1.5 inline-flex h-8 items-center gap-1 rounded-[calc(var(--orbit-radius)*0.75)] px-1.5 font-medium outline-none",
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
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, label, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <td
        ref={ref}
        data-slot="table-cell"
        data-label={label}
        className={cn(
          "h-14 border-b border-[var(--orbit-border)] px-3 align-middle first:pl-4 last:pr-4",
          "[&:has([role=checkbox])]:w-10",
          layout === "stack" && [
            "max-md:flex max-md:h-auto max-md:min-h-6 max-md:items-center max-md:justify-between max-md:gap-4 max-md:border-0 max-md:p-0 max-md:text-right",
            "max-md:before:shrink-0 max-md:before:text-left max-md:before:text-[var(--orbit-muted-foreground)] max-md:before:content-[attr(data-label)]",
          ],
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
