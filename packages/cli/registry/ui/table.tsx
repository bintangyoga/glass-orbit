"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowDown, ArrowUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";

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
 * Mobile first, three layouts for phones:
 * - layout="scroll" (default): the table keeps its columns and scrolls sideways.
 * - layout="stack": each row becomes a card, and each cell shows its `label`
 *   in front of it.
 * - layout="collapse": each row becomes a short item that shows only its
 *   summary columns (`summaryColumns`, default the first one) and a chevron.
 *   Several summary columns sit side by side on that one line. Tapping the
 *   item or the chevron opens the other cells under it, one line each, with
 *   their `label`. Long lists stay short.
 * From the md breakpoint (768px) up all three are a normal table.
 *
 * In "stack" and "collapse" each cell's content is wrapped in one span, so a
 * value with a button (a code with a copy button) stays together.
 * `cellOverflow` says what a value too long for its line does on phones:
 * "scroll" (default for "collapse") keeps it on one line and lets it scroll
 * sideways inside its cell, "truncate" cuts it with an ellipsis, and "wrap"
 * (default for "stack") lets it run onto more lines.
 *
 * "stack" and "collapse" have no header row on phones, so put sorting and
 * select-all in a TableMobileToolbar above the table (it shows below 768px
 * only). TableSortItem takes the same `sort` and `onClick` as the column's
 * TableSortButton:
 *
 * <TableMobileToolbar>
 *   <TableSelectAll><Checkbox checked={all} onCheckedChange={selectAll} /> Select all</TableSelectAll>
 *   <TableSortMenu>
 *     <TableSortItem sort={sort.email} onClick={() => toggle("email")}>Email</TableSortItem>
 *   </TableSortMenu>
 * </TableMobileToolbar>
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
 * While the table is wider than its card, the card takes keyboard focus so the
 * arrow keys can scroll it. It is named after the table: its aria-label or
 * aria-labelledby, else its TableCaption, else `scrollLabel`.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/table
 */

type Layout = "scroll" | "stack" | "collapse";
type CellOverflow = "scroll" | "truncate" | "wrap";

interface TableContextValue {
  layout: Layout;
  cellOverflow: CellOverflow;
  summaryColumns: number[];
  detailsLabels: { expand: string; collapse: string };
}
const TableContext = React.createContext<TableContextValue>({
  layout: "scroll",
  cellOverflow: "wrap",
  summaryColumns: [0],
  detailsLabels: { expand: "Show details", collapse: "Hide details" },
});
const useLayout = () => React.useContext(TableContext).layout;

type Section = "head" | "body" | "foot";
const SectionContext = React.createContext<Section>("body");

/** Set by a collapsible TableRow for each of its cells. */
interface CellContextValue {
  index: number;
  summary: boolean;
  open: boolean;
  id?: string;
}
const CellContext = React.createContext<CellContextValue | null>(null);

const PHONE_QUERY = "(max-width: 767.98px)";
const INTERACTIVE =
  "a,button,input,select,textarea,label,summary,[role=button],[role=checkbox],[role=link],[role=menuitem],[role=switch],[contenteditable=true]";

const tableContainerVariants = cva("group/table relative w-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]", {
  variants: {
    variant: {
      glass: [
        "rounded-[calc(var(--orbit-radius)*1.5)] border border-[var(--orbit-border)]",
        "bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-xl",
        "shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-shadow,#000)_5%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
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
        "max-md:min-w-0 max-md:!border-0 max-md:!bg-transparent max-md:!shadow-none max-md:!backdrop-blur-none md:overflow-x-auto",
      collapse:
        "max-md:min-w-0 max-md:!border-0 max-md:!bg-transparent max-md:!shadow-none max-md:!backdrop-blur-none md:overflow-x-auto",
    },
  },
  defaultVariants: { variant: "glass", layout: "scroll" },
});

export interface TableProps
  extends React.TableHTMLAttributes<HTMLTableElement>,
    VariantProps<typeof tableContainerVariants> {
  /** Class for the wrapper that draws the card and scrolls. */
  containerClassName?: string;
  /**
   * layout="collapse" only: the columns (0-based, counted like the cells of a
   * row) that stay visible on phones while a row is closed. Default [0].
   * A TableCell's own `summary` prop wins over this.
   */
  summaryColumns?: number[];
  /** layout="collapse" only: names of the chevron button. Default "Show details" and "Hide details". */
  detailsLabels?: { expand?: string; collapse?: string };
  /**
   * layout="stack" and "collapse", on phones: what a value too long for its
   * line does. "scroll" keeps it on one line and scrolls it sideways inside its
   * cell, "truncate" cuts it with an ellipsis, "wrap" runs it onto more lines.
   * Default "scroll" for "collapse" and "wrap" for "stack".
   */
  cellOverflow?: CellOverflow;
  /**
   * Read to screen readers for the card while it scrolls sideways, when the table
   * has no aria-label, aria-labelledby or TableCaption. Default "Table".
   */
  scrollLabel?: string;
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

/** Whether a box scrolls sideways: it is a scroller and its content is wider than it is. */
export function scrollsSideways(box: { scrollWidth: number; clientWidth: number }, overflowX: string) {
  return (overflowX === "auto" || overflowX === "scroll") && box.scrollWidth - box.clientWidth > 1;
}

/** Null while everything fits, else the caption's text ("" without a caption). */
function useScrollCaption(
  containerRef: React.RefObject<HTMLDivElement | null>,
  tableRef: React.RefObject<HTMLTableElement | null>
) {
  const [caption, setCaption] = React.useState<string | null>(null);
  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    const table = tableRef.current;
    if (!container || !table) return;
    const measure = () =>
      setCaption(
        scrollsSideways(container, getComputedStyle(container).overflowX)
          ? (table.caption?.textContent ?? "").trim()
          : null
      );
    measure();
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resize?.observe(container);
    resize?.observe(table);
    return () => resize?.disconnect();
  }, [containerRef, tableRef]);
  return caption;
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
    // Stacked and collapsible rows on phones are cards: nothing to pin.
    layout !== "scroll" &&
      "max-md:static max-md:z-auto max-md:[background:none] max-md:backdrop-blur-none max-md:after:hidden"
  );
}

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  (
    {
      className,
      containerClassName,
      variant,
      layout,
      summaryColumns,
      detailsLabels,
      cellOverflow,
      scrollLabel = "Table",
      ...props
    },
    ref
  ) => {
    const resolved: Layout = layout ?? "scroll";
    const overflow: CellOverflow = cellOverflow ?? (resolved === "collapse" ? "scroll" : "wrap");
    const summaryKey = (summaryColumns ?? [0]).join(",");
    const expand = detailsLabels?.expand ?? "Show details";
    const collapse = detailsLabels?.collapse ?? "Hide details";
    const context = React.useMemo<TableContextValue>(
      () => ({
        layout: resolved,
        cellOverflow: overflow,
        summaryColumns: summaryKey ? summaryKey.split(",").map(Number) : [],
        detailsLabels: { expand, collapse },
      }),
      [resolved, overflow, summaryKey, expand, collapse]
    );
    const containerRef = React.useRef<HTMLDivElement>(null);
    const tableRef = React.useRef<HTMLTableElement>(null);
    React.useImperativeHandle(ref, () => tableRef.current as HTMLTableElement);
    useStickyColumns(containerRef, tableRef);
    const caption = useScrollCaption(containerRef, tableRef);
    const labelledBy = props["aria-labelledby"];
    const scrollProps =
      caption === null
        ? undefined
        : {
            role: "region",
            tabIndex: 0,
            "aria-labelledby": labelledBy,
            "aria-label": labelledBy ? undefined : props["aria-label"] || caption || scrollLabel,
          };
    return (
      <TableContext.Provider value={context}>
        <div
          ref={containerRef}
          data-slot="table-container"
          className={cn(tableContainerVariants({ variant, layout: resolved }), containerClassName)}
          {...scrollProps}
        >
          <table
            ref={tableRef}
            data-slot="table"
            data-layout={resolved}
            className={cn(
              "w-full caption-bottom border-separate border-spacing-0 text-sm text-[var(--orbit-foreground)]",
              resolved !== "scroll" && "max-md:block max-md:w-full max-md:min-w-0",
              className
            )}
            {...props}
          />
        </div>
      </TableContext.Provider>
    );
  }
);
Table.displayName = "Table";

const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => {
    const layout = useLayout();
    return (
      <SectionContext.Provider value="head">
        <thead
          ref={ref}
          data-slot="table-header"
          className={cn(
            // On stacked and collapsible phone layouts the labels move into each cell.
            layout !== "scroll" && "max-md:sr-only",
            className
          )}
          {...props}
        />
      </SectionContext.Provider>
    );
  }
);
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => {
    const layout = useLayout();
    return (
      <SectionContext.Provider value="body">
        <tbody
          ref={ref}
          data-slot="table-body"
          className={cn(
            "[&>tr:last-child>td]:border-b-0",
            layout === "stack" && "max-md:flex max-md:min-w-0 max-md:flex-col max-md:gap-3",
            layout === "collapse" && "max-md:flex max-md:min-w-0 max-md:flex-col max-md:gap-2",
            className
          )}
          {...props}
        />
      </SectionContext.Provider>
    );
  }
);
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => {
    const layout = useLayout();
    return (
      <SectionContext.Provider value="foot">
        <tfoot
          ref={ref}
          data-slot="table-footer"
          className={cn(
            "font-medium [&>tr>td]:border-b-0 [&>tr>td]:border-t [&>tr>td]:border-[var(--orbit-border)]",
            layout !== "scroll" && "max-md:block max-md:pt-3",
            className
          )}
          {...props}
        />
      </SectionContext.Provider>
    );
  }
);
TableFooter.displayName = "TableFooter";

const CARD = [
  "max-md:rounded-[calc(var(--orbit-radius)*1.25)] max-md:border max-md:border-[var(--orbit-border)]",
  "max-md:bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] max-md:backdrop-blur-xl",
  "max-md:shadow-[0_1px_2px_color-mix(in_srgb,var(--orbit-shadow,#000)_5%,transparent)]",
  "max-md:[tbody>&]:hover:bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
];

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** layout="collapse": whether the row's details are open on phones (controlled). */
  open?: boolean;
  /** layout="collapse": open on first render. Default false. */
  defaultOpen?: boolean;
  /** layout="collapse": called when the row opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, style, open: openProp, defaultOpen = false, onOpenChange, onClick, children, ...props }, ref) => {
    const { layout, summaryColumns, detailsLabels } = React.useContext(TableContext);
    const section = React.useContext(SectionContext);
    const collapsible = layout === "collapse" && section === "body";
    const baseId = React.useId();
    const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
    const open = openProp ?? uncontrolled;
    const setOpen = (next: boolean) => {
      if (openProp === undefined) setUncontrolled(next);
      onOpenChange?.(next);
    };

    let content: React.ReactNode = children;
    const detailIds: string[] = [];
    let summaryCount = 0;
    if (collapsible) {
      const cells = React.Children.toArray(children);
      content = cells.map((child, index) => {
        const props = React.isValidElement<{ summary?: boolean; id?: string }>(child) ? child.props : undefined;
        const summary = props?.summary ?? summaryColumns.includes(index);
        const id = summary ? undefined : props?.id ?? `${baseId}-cell-${index}`;
        if (id) detailIds.push(id);
        else summaryCount += 1;
        return (
          <CellContext.Provider
            key={React.isValidElement(child) && child.key != null ? child.key : index}
            value={{ index, summary, open, id }}
          >
            {child}
          </CellContext.Provider>
        );
      });
    }
    const hasDetails = collapsible && detailIds.length > 0;
    // One line on phones: the first summary column takes the room that is left,
    // the others take what they need (up to a share of the row), then the chevron.
    const others = Math.max(summaryCount - 1, 0);
    const rowStyle: React.CSSProperties | undefined = collapsible
      ? ({
          "--orbit-table-summary-columns": [
            summaryCount > 0 ? "minmax(0,1fr)" : null,
            ...Array.from({ length: others }, () => `fit-content(${Math.floor(60 / others)}%)`),
            hasDetails ? "auto" : null,
          ]
            .filter(Boolean)
            .join(" ") || "minmax(0,1fr)",
          ...style,
        } as React.CSSProperties)
      : style;

    const handleClick = (event: React.MouseEvent<HTMLTableRowElement>) => {
      onClick?.(event);
      if (!hasDetails || event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      // Tapping the summary opens the row on phones; controls inside it keep working.
      if (!target.closest("[data-summary]") || target.closest(INTERACTIVE)) return;
      if (typeof window === "undefined" || !window.matchMedia(PHONE_QUERY).matches) return;
      if (window.getSelection?.()?.toString()) return;
      setOpen(!open);
    };

    return (
      <tr
        ref={ref}
        data-slot="table-row"
        data-open={hasDetails ? String(open) : undefined}
        onClick={hasDetails ? handleClick : onClick}
        style={rowStyle}
        className={cn(
          "transition-colors duration-150",
          // The tint is a variable so pinned cells, which paint their own background, follow it.
          "bg-[var(--orbit-table-row-tint)] [--orbit-table-row-tint:transparent]",
          "[tbody>&]:hover:[--orbit-table-row-tint:color-mix(in_srgb,var(--orbit-foreground)_3%,transparent)]",
          "data-[state=selected]:[--orbit-table-row-tint:color-mix(in_srgb,var(--orbit-primary)_8%,transparent)]",
          layout === "stack" && ["max-md:relative max-md:flex max-md:min-w-0 max-md:flex-col max-md:gap-2 max-md:p-4", ...CARD],
          layout === "collapse" &&
            section === "body" && [
              // Summary cells side by side on the first line, the chevron at its end,
              // details full width below, one line each.
              "max-md:relative max-md:grid max-md:min-w-0 max-md:grid-cols-[var(--orbit-table-summary-columns)] max-md:items-center max-md:gap-x-3 max-md:gap-y-2 max-md:px-4 max-md:py-3",
              hasDetails && "max-md:cursor-[var(--orbit-cursor,pointer)]",
              ...CARD,
            ],
          layout === "collapse" && section !== "body" && "max-md:flex max-md:min-w-0 max-md:flex-col max-md:gap-2 max-md:p-4",
          className
        )}
        {...props}
      >
        {content}
        {hasDetails && (
          <td data-slot="table-row-toggle" className="hidden max-md:row-start-1 max-md:flex max-md:self-center max-md:[grid-column:-2/-1]">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailIds.join(" ")}
              aria-label={open ? detailsLabels.collapse : detailsLabels.expand}
              onClick={(event) => {
                event.stopPropagation();
                setOpen(!open);
              }}
              className={cn(
                "-my-2.5 -mr-2.5 inline-flex size-11 items-center justify-center rounded-[var(--orbit-radius)] outline-none",
                "text-[var(--orbit-muted-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                "cursor-[var(--orbit-cursor,pointer)]"
              )}
            >
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-4 transition-transform duration-[var(--orbit-duration-fast,150ms)] motion-reduce:transition-none",
                  open && "rotate-180"
                )}
              />
            </button>
          </td>
        )}
      </tr>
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
    const layout = useLayout();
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
          "-mx-1.5 inline-flex h-11 min-w-11 items-center gap-1 rounded-[calc(var(--orbit-radius)*0.75)] px-1.5 font-medium outline-none cursor-[var(--orbit-cursor,pointer)] md:h-8 md:min-w-0",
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

/**
 * Sorting and select-all for phones, above a table with layout="stack" or "collapse",
 * where the header row doesn't show. Hidden from 768px up.
 */
const TableMobileToolbar = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="table-mobile-toolbar"
      className={cn("mb-2 flex min-h-11 w-full items-center gap-3 md:hidden", className)}
      {...props}
    />
  )
);
TableMobileToolbar.displayName = "TableMobileToolbar";

/** A 44px tall label for the select-all checkbox: put your checkbox and its words inside. */
const TableSelectAll = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      data-slot="table-select-all"
      className={cn(
        "inline-flex min-h-11 min-w-0 items-center gap-3 text-sm font-medium text-[var(--orbit-foreground)] cursor-[var(--orbit-cursor,pointer)]",
        className
      )}
      {...props}
    />
  )
);
TableSelectAll.displayName = "TableSelectAll";

const DEFAULT_SORT_LABELS = { asc: "ascending", desc: "descending" };
const SortLabelsContext = React.createContext(DEFAULT_SORT_LABELS);

export interface TableSortMenuProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The button's words while nothing is sorted, and the title of the sheet. Default "Sort". */
  label?: string;
  /** Text of the button that closes the sheet. Default "Cancel". */
  cancelLabel?: string;
  /** Read to screen readers after the sorted column. Default "ascending" and "descending". */
  sortLabels?: { asc: string; desc: string };
  /** One TableSortItem per sortable column. */
  children?: React.ReactNode;
}

/**
 * The column headers' sorting as a button that opens a sheet. The button shows the
 * sorted column and its direction, read from the TableSortItems right inside it.
 */
const TableSortMenu = React.forwardRef<HTMLButtonElement, TableSortMenuProps>(
  (
    { className, label = "Sort", cancelLabel = "Cancel", sortLabels = DEFAULT_SORT_LABELS, children, ...props },
    ref
  ) => {
    const active = React.Children.toArray(children).find(
      (child): child is React.ReactElement<TableSortItemProps> =>
        React.isValidElement<TableSortItemProps>(child) && Boolean(child.props.sort)
    )?.props;
    const Icon = active?.sort === "asc" ? ArrowUp : active?.sort === "desc" ? ArrowDown : ChevronsUpDown;
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={ref}
          data-slot="table-sort-menu"
          className={cn(
            "ml-auto inline-flex h-11 min-w-11 max-w-full items-center gap-2 px-4 text-sm font-medium outline-none cursor-[var(--orbit-cursor,pointer)]",
            "rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[var(--orbit-border)] text-[var(--orbit-foreground)]",
            "bg-[color-mix(in_srgb,var(--orbit-card,var(--orbit-popover))_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
            "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:pointer-events-none disabled:opacity-50",
            className
          )}
          {...props}
        >
          {active ? (
            <>
              <span className="sr-only">{label}: </span>
              <span className="truncate">{active.children}</span>
              <span className="sr-only">, {sortLabels[active.sort as "asc" | "desc"]}</span>
            </>
          ) : (
            <span className="truncate">{label}</span>
          )}
          <Icon className={cn("size-4 shrink-0", !active && "opacity-50")} aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent title={label} cancelLabel={cancelLabel}>
          <SortLabelsContext.Provider value={sortLabels}>{children}</SortLabelsContext.Provider>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
);
TableSortMenu.displayName = "TableSortMenu";

export interface TableSortItemProps {
  /** Current sort of this column: the same value as its TableSortButton. */
  sort?: "asc" | "desc" | false;
  /** Sorts by this column or turns the order around: the same handler as its TableSortButton. */
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  /** The column's name. */
  children?: React.ReactNode;
}

/** A column in TableSortMenu. */
const TableSortItem = React.forwardRef<HTMLDivElement, TableSortItemProps>(
  ({ sort, onClick, className, children, ...props }, ref) => {
    const labels = React.useContext(SortLabelsContext);
    const Icon = sort === "asc" ? ArrowUp : sort === "desc" ? ArrowDown : null;
    return (
      <DropdownMenuItem
        ref={ref}
        data-sort={sort || undefined}
        onSelect={() => onClick?.()}
        className={cn(sort && "font-semibold", className)}
        {...props}
      >
        <span className="min-w-0 flex-1">
          {children}
          {sort && <span className="sr-only">, {labels[sort]}</span>}
        </span>
        {Icon && <Icon aria-hidden className="text-[var(--orbit-primary)]" />}
      </DropdownMenuItem>
    );
  }
);
TableSortItem.displayName = "TableSortItem";

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  /** Column name shown in front of the value when layout="stack" or "collapse" on phones. */
  label?: string;
  /** Pin this column to the left or right edge, like its TableHead. */
  sticky?: Sticky;
  /**
   * layout="collapse": keep this cell in the row's summary on phones (true) or
   * move it into the details (false). Overrides the Table's summaryColumns.
   */
  summary?: boolean;
}

/** The value span of a stacked or collapsible cell on phones. */
function valueClasses(overflow: CellOverflow, summary: boolean) {
  if (overflow === "scroll")
    return [
      // One line; anything longer scrolls sideways inside the cell. The small
      // padding keeps focus rings of buttons inside from being clipped.
      "max-md:-m-1 max-md:flex max-md:items-center max-md:gap-x-2 max-md:overflow-x-auto max-md:overscroll-x-contain max-md:whitespace-nowrap max-md:p-1",
      "max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden max-md:[&>*]:shrink-0",
    ];
  if (overflow === "truncate") return "max-md:block max-md:truncate";
  return [
    "max-md:[overflow-wrap:anywhere]",
    summary
      ? "max-md:block"
      : "max-md:inline-flex max-md:flex-wrap max-md:items-center max-md:justify-end max-md:gap-x-2 max-md:gap-y-1",
  ];
}

const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, label, sticky, summary: _summary, id, children, ...props }, ref) => {
    const { layout, cellOverflow } = React.useContext(TableContext);
    const cell = React.useContext(CellContext);
    const summary = layout === "collapse" && cell?.summary === true;
    const detail = layout === "collapse" && cell !== null && !cell.summary;
    const wrap = layout !== "scroll";
    return (
      <td
        ref={ref}
        id={detail ? cell?.id : id}
        data-slot="table-cell"
        data-label={label}
        data-sticky={sticky}
        data-summary={summary ? "" : undefined}
        className={cn(
          "h-14 border-b border-[var(--orbit-border)] px-3 align-middle first:pl-4 last:pr-4",
          // Not on stacked phone rows, where a cell is a full-width line
          wrap ? "md:[&:has([role=checkbox])]:w-10" : "[&:has([role=checkbox])]:w-10",
          // Stacked cell and collapsible detail: label on the left, value on the right.
          (layout === "stack" || detail || (layout === "collapse" && !cell)) && [
            "max-md:flex max-md:h-auto max-md:min-h-6 max-md:min-w-0 max-md:items-center max-md:justify-between max-md:gap-4 max-md:border-0 max-md:p-0 max-md:first:pl-0 max-md:last:pr-0 max-md:text-right",
            "max-md:before:shrink-0 max-md:before:text-left max-md:before:text-[var(--orbit-muted-foreground)] max-md:before:content-[attr(data-label)]",
          ],
          detail && [
            "max-md:[grid-column:1/-1]",
            !cell?.open && "max-md:hidden",
          ],
          // Summary: the value alone, on the left, in front of the details.
          summary &&
            "max-md:row-start-1 max-md:block max-md:h-auto max-md:min-w-0 max-md:border-0 max-md:p-0 max-md:first:pl-0 max-md:last:pr-0 max-md:text-left",
          stickyClasses(sticky, layout, false),
          className
        )}
        {...props}
      >
        {wrap ? (
          <span
            data-slot="table-cell-value"
            data-overflow={cellOverflow}
            className={cn("md:contents max-md:min-w-0", valueClasses(cellOverflow, summary))}
          >
            {children}
          </span>
        ) : (
          children
        )}
      </td>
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

export type { Layout as TableLayout, CellOverflow as TableCellOverflow };

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableSortButton,
  TableMobileToolbar,
  TableSelectAll,
  TableSortMenu,
  TableSortItem,
  TableCell,
  TableCaption,
  TableEmpty,
};
