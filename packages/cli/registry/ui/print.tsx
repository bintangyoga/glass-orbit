"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Print
 *
 * Layouts for paper: premium code cards, packing slips, shipping labels. Each
 * PrintArea shows a preview on screen and prints alone, at its real size.
 *
 * <PrintArea id="slip-1042" pageSize="A6">
 *   <PrintPage>
 *     <h1>Pesanan #1042</h1>
 *     ...
 *   </PrintPage>
 * </PrintArea>
 * <Button onClick={() => printArea("slip-1042")}>Cetak</Button>
 *
 * Code cards, many to a sheet, with dashed cut lines:
 *
 * <PrintArea id="codes" pageSize="A4" margin={10}>
 *   <PrintPage>
 *     <PrintGrid columns={2} rows={4} cutMarks>
 *       {codes.map((c) => <div key={c}>{c}</div>)}
 *     </PrintGrid>
 *   </PrintPage>
 * </PrintArea>
 *
 * pageSize is "A4", "A5", "A6", "label" (100 × 150 mm, the usual thermal shipping
 * label) or { width, height } in millimetres, used as given; `orientation` turns
 * it and `margin` (mm) sets the space around the content. printArea(id) prints just that area:
 * it sets the paper size for the printer dialog, hides the rest of the app (the
 * `print` styles) and cleans up after. The browser's own Print prints the page as
 * usual. On screen the preview shrinks to fit its container, so an A4 sheet fits
 * on a phone; preview={false} shows nothing on screen. Pages are always light with
 * black text, whatever the theme, because that is what prints well. Put each sheet
 * in a PrintPage. Content that would be cut off at the paper's edge runs on to further
 * sheets, and the preview shows it all, with a hint. PrintAvoidBreak keeps a block on
 * one sheet then. A PrintGrid with `rows` and more cards than fit fills more sheets.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/print
 */

export type PrintPageSize = "A4" | "A5" | "A6" | "label" | { width: number; height: number };

const SIZES: Record<Exclude<PrintPageSize, object>, { width: number; height: number }> = {
  A4: { width: 210, height: 297 },
  A5: { width: 148, height: 210 },
  A6: { width: 105, height: 148 },
  label: { width: 100, height: 150 },
};

/** Millimetres to CSS pixels (96 per inch). */
export const MM_TO_PX = 96 / 25.4;

/** The page's width and height in millimetres, turned for landscape. */
export function resolvePageSize(size: PrintPageSize, orientation: "portrait" | "landscape" = "portrait") {
  const base = typeof size === "string" ? SIZES[size] : size;
  const [short, long] = base.width <= base.height ? [base.width, base.height] : [base.height, base.width];
  return orientation === "landscape" ? { width: long, height: short } : { width: short, height: long };
}

/** The @page rule for a size, e.g. "@page { size: 105mm 148mm; margin: 0; }". */
export function pageRule(size: PrintPageSize, orientation: "portrait" | "landscape" = "portrait") {
  const { width, height } = resolvePageSize(size, orientation);
  return `@page { size: ${width}mm ${height}mm; margin: 0; }`;
}

/**
 * The styles printArea() adds while it prints. They are here, not in the `print` styles,
 * so they always match this file: the CLI adds those to an app only once.
 */
export function printStyles(size: PrintPageSize, orientation: "portrait" | "landscape", margin: number) {
  const { width, height } = resolvePageSize(size, orientation);
  return `${pageRule(size, orientation)}
@page orbit-run-on { size: ${width}mm ${height}mm; margin: ${margin}mm 0; }
/* Laid out off screen, so each page can measure whether its content fits */
@media screen {
  .orbit-print-root[data-print-id] { display: block; position: fixed; top: 0; left: -10000px; visibility: hidden; }
}
@media print {
  .orbit-print-root thead { display: table-header-group; break-inside: avoid; }
  .orbit-print-root tr, .orbit-print-root img { break-inside: avoid; }
}
/* Without this the page's padding is not repeated on each sheet, so the paper's own margin does it */
@supports not (box-decoration-break: clone) {
  @media print {
    .orbit-print-root .orbit-print-page[data-overfull] {
      page: orbit-run-on; min-height: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important;
    }
  }
}`;
}

/**
 * Sheets a page's content takes when the paper's edge would cut it off, or 0 when it fits.
 * `limit` is the page's height and `natural` the height it takes when it may grow, in CSS pixels;
 * `height` and `margin` are the paper's, in millimetres. An estimate: blocks kept whole can add a sheet.
 */
export function sheetsNeeded(limit: number, natural: number, height: number, margin: number) {
  const edge = margin * MM_TO_PX;
  // The bottom margin still prints, so only content past it is cut. 2px is rounding.
  if (natural - edge <= limit + 2) return 0;
  const perSheet = height * MM_TO_PX - 2 * edge;
  return perSheet > 0 ? Math.max(1, Math.ceil((natural - 2 * edge - 2) / perSheet)) : 1;
}

// ── Which area is printing (one at a time) ──
type Listener = () => void;
let activeId: string | null = null;
const listeners = new Set<Listener>();
const areas = new Map<string, { size: PrintPageSize; orientation: "portrait" | "landscape"; margin: number }>();

function setActive(id: string | null) {
  activeId = id;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useActivePrintId() {
  return React.useSyncExternalStore(
    subscribe,
    () => activeId,
    () => null
  );
}

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/**
 * Prints one PrintArea by its id. Resolves when the print dialog closes.
 * Waits for the area's images to load first, so a logo or a QR code is not blank.
 */
export async function printArea(id: string) {
  if (typeof window === "undefined") return;
  const area = areas.get(id);
  if (!area) throw new Error(`glass-orbit: no PrintArea with id "${id}".`);
  const html = document.documentElement;
  const style = document.createElement("style");
  style.setAttribute("data-orbit-print-page", "");
  style.textContent = printStyles(area.size, area.orientation, area.margin);

  try {
    document.head.appendChild(style);
    setActive(id);
    await nextFrame();
    const root = document.querySelector<HTMLElement>(`.orbit-print-root[data-print-id="${CSS.escape(id)}"]`);
    const images = root ? Array.from(root.querySelectorAll("img")) : [];
    await Promise.all(
      images
        .filter((img) => !img.complete)
        .map((img) => new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }))
    );
    await document.fonts?.ready;
    // Time for the pages to measure again with their images and fonts
    await nextFrame();

    html.setAttribute("data-orbit-printing", "");
    window.print();
    // window.print() blocks in most browsers; afterprint covers the rest.
    await new Promise<void>((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.removeEventListener("afterprint", finish);
        resolve();
      };
      window.addEventListener("afterprint", finish);
      setTimeout(finish, 1000);
    });
  } finally {
    html.removeAttribute("data-orbit-printing");
    style.remove();
    setActive(null);
  }
}

// ── Context ──
interface PrintContextValue {
  width: number;
  height: number;
  margin: number;
  mode: "screen" | "print";
  /** Tells the preview how many sheets a page takes (0 when it goes away). */
  report?: (page: string, sheets: number) => void;
}
const PrintContext = React.createContext<PrintContextValue>({
  width: SIZES.A4.width,
  height: SIZES.A4.height,
  margin: 0,
  mode: "screen",
});

export interface PrintAreaProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "id"> {
  /** The name printArea() uses. */
  id: string;
  /** Default "A4". */
  pageSize?: PrintPageSize;
  /** Default "portrait". A custom { width, height } is used as given unless you set this. */
  orientation?: "portrait" | "landscape";
  /** Space around the content of each page, in millimetres. Default 8. */
  margin?: number;
  /** Show the pages on screen, shrunk to fit. Default true. */
  preview?: boolean;
  /**
   * Text under the preview when content does not fit its sheet and runs on to the next.
   * Gets the number of sheets, an estimate. Set to null to hide it.
   */
  runOnHint?: ((sheets: number) => React.ReactNode) | null;
  /** Accessible name of the preview, e.g. "Packing slip preview". */
  "aria-label"?: string;
}

const defaultRunOnHint = (sheets: number) =>
  `Some content does not fit on one sheet and runs on to the next: about ${sheets} sheets in all.`;

const PrintArea = React.forwardRef<HTMLDivElement, PrintAreaProps>(
  (
    {
      id,
      pageSize = "A4",
      orientation: orientationProp,
      margin = 8,
      preview = true,
      runOnHint = defaultRunOnHint,
      className,
      children,
      ...props
    },
    ref
  ) => {
    // A 150 × 100 label is wider than tall because that is how it was given
    const orientation =
      orientationProp ?? (typeof pageSize === "object" && pageSize.width > pageSize.height ? "landscape" : "portrait");
    const { width, height } = resolvePageSize(pageSize, orientation);
    const active = useActivePrintId();
    const [scale, setScale] = React.useState(1);
    const [sheets, setSheets] = React.useState<Record<string, number>>({});
    const frame = React.useRef<HTMLDivElement | null>(null);

    React.useEffect(() => {
      areas.set(id, { size: pageSize, orientation, margin });
      return () => {
        areas.delete(id);
      };
    }, [id, pageSize, orientation, margin]);

    // Shrink the preview to the container's width
    React.useEffect(() => {
      const node = frame.current;
      if (!node || typeof ResizeObserver === "undefined") return;
      const pagePx = width * MM_TO_PX;
      const update = () => setScale(Math.min(1, node.clientWidth / pagePx));
      update();
      const observer = new ResizeObserver(update);
      observer.observe(node);
      return () => observer.disconnect();
    }, [width]);

    const report = React.useCallback(
      (page: string, count: number) =>
        setSheets((all) => ((all[page] ?? 0) === count ? all : { ...all, [page]: count })),
      []
    );
    const counts = Object.values(sheets);
    const runsOn = counts.some((count) => count > 1);

    const screenValue = React.useMemo(
      () => ({ width, height, margin, mode: "screen" as const, report }),
      [width, height, margin, report]
    );
    const printValue = React.useMemo(() => ({ width, height, margin, mode: "print" as const }), [width, height, margin]);

    const setRefs = (node: HTMLDivElement | null) => {
      frame.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <>
        {preview && (
          <div
            ref={setRefs}
            role="figure"
            data-slot="print-area"
            data-print-id={id}
            className={cn("w-full", className)}
            {...props}
          >
            <div
              className="origin-top-left"
              style={{
                width: `${width}mm`,
                transform: scale < 1 ? `scale(${scale})` : undefined,
                // Keep the layout height in step with the shrunk pages
                marginBottom: scale < 1 ? `calc(var(--orbit-print-preview-height, 0px) * ${scale - 1})` : undefined,
              }}
            >
              <PreviewHeight>
                <PrintContext.Provider value={screenValue}>
                  <div className="flex flex-col gap-4">{children}</div>
                </PrintContext.Provider>
              </PreviewHeight>
            </div>
            {runsOn && runOnHint && (
              <p
                role="status"
                data-slot="print-run-on-hint"
                className="mt-2 text-xs text-[var(--orbit-muted-foreground)]"
              >
                {runOnHint(counts.reduce((sum, count) => sum + count, 0))}
              </p>
            )}
          </div>
        )}
        {active === id &&
          typeof document !== "undefined" &&
          createPortal(
            <div className="orbit-print-root" data-print-id={id}>
              <PrintContext.Provider value={printValue}>{children}</PrintContext.Provider>
            </div>,
            document.body
          )}
      </>
    );
  }
);
PrintArea.displayName = "PrintArea";

/** Writes its own height to --orbit-print-preview-height on the parent, so the shrunk preview takes the right room. */
function PreviewHeight({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const node = ref.current;
    const parent = node?.parentElement;
    if (!node || !parent || typeof ResizeObserver === "undefined") return;
    const update = () => parent.style.setProperty("--orbit-print-preview-height", `${node.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref}>{children}</div>;
}

/** Height of the content on one sheet, for a grid placed straight in a PrintPage. */
const SHEET_HEIGHT = "--orbit-print-sheet";

const isGrid = (node: React.ReactNode): node is React.ReactElement<PrintGridProps> =>
  React.isValidElement(node) && node.type === PrintGrid;

/** A lone grid with set rows and more cards than fit becomes one full grid per sheet, so cells keep their size. */
function splitGrid(children: React.ReactNode): React.ReactNode[] {
  const nodes = React.Children.toArray(children);
  const grid = nodes[0];
  if (nodes.length !== 1 || !isGrid(grid) || !grid.props.rows) return [children];
  const perSheet = grid.props.rows * (grid.props.columns ?? 2);
  const cards = React.Children.toArray(grid.props.children);
  if (cards.length <= perSheet) return [children];
  return Array.from({ length: Math.ceil(cards.length / perSheet) }, (_, i) =>
    React.cloneElement(grid, undefined, cards.slice(i * perSheet, (i + 1) * perSheet))
  );
}

/** One sheet of paper, or more when its content does not fit. */
const PrintPage = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, id, ...props }, ref) => (
    <>
      {splitGrid(children).map((part, i) => (
        <Sheet key={i} ref={i === 0 ? ref : undefined} id={i === 0 ? id : undefined} {...props}>
          {part}
        </Sheet>
      ))}
    </>
  )
);
PrintPage.displayName = "PrintPage";

/**
 * Exactly the paper's height while the content fits. Content that would be cut off at the
 * edge makes it grow instead: it then breaks across sheets in print, each with its margin.
 */
const Sheet = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, children, ...props }, ref) => {
    const { width, height, margin, mode, report } = React.useContext(PrintContext);
    const page = React.useRef<HTMLDivElement | null>(null);
    React.useImperativeHandle(ref, () => page.current as HTMLDivElement, []);
    const key = React.useId();
    const [sheets, setSheets] = React.useState(0);
    const exact = typeof style?.height === "number" ? `${style.height}px` : (style?.height ?? `${height}mm`);

    const measure = React.useCallback(() => {
      const node = page.current;
      if (!node || node.offsetHeight === 0) return;
      const saved = node.style.cssText;
      const marks = node.querySelectorAll<HTMLElement>("[data-slot=print-sheet-end]");
      marks.forEach((mark) => (mark.hidden = true));
      node.style.overflow = "hidden";
      node.style.minHeight = "0";
      node.style.height = exact;
      const limit = node.offsetHeight;
      const cut = node.scrollHeight > node.clientHeight + 2;
      // Its height in the flow, so a decoration that bleeds off the edge does not count
      node.style.height = "auto";
      const natural = node.offsetHeight;
      node.style.cssText = saved;
      marks.forEach((mark) => (mark.hidden = false));
      setSheets(cut ? sheetsNeeded(limit, natural, height, margin) : 0);
    }, [exact, height, margin]);

    // After every render, and when something inside changes by itself
    React.useEffect(measure);
    React.useEffect(() => {
      const node = page.current;
      if (!node || typeof ResizeObserver === "undefined") return;
      const resize = new ResizeObserver(measure);
      resize.observe(node);
      const mutation = new MutationObserver(measure);
      mutation.observe(node, { childList: true, characterData: true, subtree: true });
      node.addEventListener("load", measure, true);
      void document.fonts?.ready.then(measure);
      return () => {
        resize.disconnect();
        mutation.disconnect();
        node.removeEventListener("load", measure, true);
      };
    }, [measure]);

    React.useEffect(() => {
      report?.(key, Math.max(1, sheets));
      return () => report?.(key, 0);
    }, [report, key, sheets]);

    // The page's own height or padding can differ from the paper's: then a grid uses 100% of it
    const sheetHeight =
      style?.height === undefined && style?.padding === undefined ? `${height - 2 * margin}mm` : undefined;

    // With dangerouslySetInnerHTML React allows no children at all
    const content = props.dangerouslySetInnerHTML ? undefined : (
      <>
        {React.Children.map(children, (child) =>
          sheetHeight && isGrid(child)
            ? React.cloneElement(child, {
                style: { [SHEET_HEIGHT]: sheetHeight, ...child.props.style } as React.CSSProperties,
              })
            : child
        )}
        {mode === "screen" &&
          Array.from({ length: Math.max(0, sheets - 1) }, (_, i) => (
            <div
              key={i}
              aria-hidden="true"
              data-slot="print-sheet-end"
              className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-[rgb(0_0_0/0.35)]"
              style={{ top: `${margin + (i + 1) * (height - 2 * margin)}mm` }}
            />
          ))}
      </>
    );

    return (
      <div
        ref={page}
        data-slot="print-page"
        data-overfull={sheets > 0 ? "" : undefined}
        className={cn(
          "orbit-print-page relative box-border overflow-hidden bg-white text-black [color-scheme:light]",
          "font-[system-ui,sans-serif] text-[10pt] leading-snug",
          mode === "screen" &&
            "rounded-[2px] shadow-[0_1px_3px_rgb(0_0_0/0.12),0_8px_24px_-8px_rgb(0_0_0/0.18)] ring-1 ring-black/5",
          className
        )}
        style={{
          width: `${width}mm`,
          height: `${height}mm`,
          padding: `${margin}mm`,
          ...style,
          ...(sheets > 0 && {
            height: "auto",
            minHeight: exact,
            overflow: "visible",
            breakInside: "auto",
            boxDecorationBreak: "clone",
          }),
        }}
        {...props}
      >
        {content}
      </div>
    );
  }
);
Sheet.displayName = "PrintSheet";

export interface PrintGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Cards across. Default 2. */
  columns?: number;
  /** Cards down on one sheet; more cards go on further sheets. Default: as many rows as the cards need. */
  rows?: number;
  /** Space between cards in millimetres. Default 0 with cut marks, 4 without. */
  gap?: number;
  /** Dashed lines to cut along. */
  cutMarks?: boolean;
}

/** Cards in a grid on one sheet, e.g. 8 code cards on A4. */
const PrintGrid = React.forwardRef<HTMLDivElement, PrintGridProps>(
  ({ className, columns = 2, rows, gap, cutMarks = false, style, children, ...props }, ref) => {
    const space = gap ?? (cutMarks ? 0 : 4);
    // Next to other content a grid can't be split into sheets, so it grows by whole rows of the same height
    const needed = Math.ceil(React.Children.toArray(children).length / columns);
    const down = rows && Math.max(rows, needed);
    return (
      <div
        ref={ref}
        data-slot="print-grid"
        className={cn("grid w-full", rows ? "h-[var(--orbit-print-sheet,100%)]" : "h-full", className)}
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridTemplateRows: down ? `repeat(${down}, minmax(0, 1fr))` : undefined,
          height:
            rows && down && down > rows
              ? `calc((var(--orbit-print-sheet, 100%) + ${space}mm) * ${down / rows} - ${space}mm)`
              : undefined,
          gap: `${space}mm`,
          ...style,
        }}
        {...props}
      >
        {React.Children.map(children, (child) =>
          child == null ? null : (
            <div
              data-slot="print-grid-cell"
              className={cn(
                "orbit-print-avoid-break relative min-h-0 min-w-0 overflow-hidden",
                cutMarks && "outline outline-1 outline-dashed outline-[rgb(0_0_0/0.35)] -outline-offset-[0.5px]"
              )}
            >
              {child}
            </div>
          )
        )}
      </div>
    );
  }
);
PrintGrid.displayName = "PrintGrid";

/** Keeps a block (a table row, an address) on one sheet when content runs onto the next. */
const PrintAvoidBreak = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="print-avoid-break" className={cn("orbit-print-avoid-break", className)} {...props} />
  )
);
PrintAvoidBreak.displayName = "PrintAvoidBreak";

export { PrintArea, PrintAvoidBreak, PrintGrid, PrintPage };
