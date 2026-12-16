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
 * label) or { width, height } in millimetres; `orientation` turns it and `margin`
 * (mm) sets the space around the content. printArea(id) prints just that area:
 * it sets the paper size for the printer dialog, hides the rest of the app (the
 * `print` styles) and cleans up after. The browser's own Print prints the page as
 * usual. On screen the preview shrinks to fit its container, so an A4 sheet fits
 * on a phone; preview={false} shows nothing on screen. Pages are always light with
 * black text, whatever the theme, because that is what prints well. Put each sheet
 * in a PrintPage; PrintAvoidBreak keeps a block on one sheet when content runs on.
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

// ── Which area is printing (one at a time) ──
type Listener = () => void;
let activeId: string | null = null;
const listeners = new Set<Listener>();
const areas = new Map<string, { size: PrintPageSize; orientation: "portrait" | "landscape" }>();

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
  style.textContent = pageRule(area.size, area.orientation);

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

  document.head.appendChild(style);
  html.setAttribute("data-orbit-printing", "");
  try {
    window.print();
  } finally {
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
    html.removeAttribute("data-orbit-printing");
    style.remove();
    setActive(null);
  }
}

// ── Context ──
const PrintContext = React.createContext<{ width: number; height: number; margin: number; mode: "screen" | "print" }>({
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
  orientation?: "portrait" | "landscape";
  /** Space around the content of each page, in millimetres. Default 8. */
  margin?: number;
  /** Show the pages on screen, shrunk to fit. Default true. */
  preview?: boolean;
  /** Accessible name of the preview, e.g. "Packing slip preview". */
  "aria-label"?: string;
}

const PrintArea = React.forwardRef<HTMLDivElement, PrintAreaProps>(
  (
    { id, pageSize = "A4", orientation = "portrait", margin = 8, preview = true, className, children, ...props },
    ref
  ) => {
    const { width, height } = resolvePageSize(pageSize, orientation);
    const active = useActivePrintId();
    const [scale, setScale] = React.useState(1);
    const frame = React.useRef<HTMLDivElement | null>(null);

    React.useEffect(() => {
      areas.set(id, { size: pageSize, orientation });
      return () => {
        areas.delete(id);
      };
    }, [id, pageSize, orientation]);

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

    const screenValue = React.useMemo(() => ({ width, height, margin, mode: "screen" as const }), [width, height, margin]);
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

/** One sheet of paper. */
const PrintPage = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, style, ...props }, ref) => {
    const { width, height, margin, mode } = React.useContext(PrintContext);
    return (
      <div
        ref={ref}
        data-slot="print-page"
        className={cn(
          "orbit-print-page relative box-border overflow-hidden bg-white text-black [color-scheme:light]",
          "font-[system-ui,sans-serif] text-[10pt] leading-snug",
          mode === "screen" &&
            "rounded-[2px] shadow-[0_1px_3px_rgb(0_0_0/0.12),0_8px_24px_-8px_rgb(0_0_0/0.18)] ring-1 ring-black/5",
          className
        )}
        style={{ width: `${width}mm`, height: `${height}mm`, padding: `${margin}mm`, ...style }}
        {...props}
      />
    );
  }
);
PrintPage.displayName = "PrintPage";

export interface PrintGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Cards across. Default 2. */
  columns?: number;
  /** Cards down. Default: as many as fit. */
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
    return (
      <div
        ref={ref}
        data-slot="print-grid"
        className={cn("grid size-full", className)}
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gridTemplateRows: rows ? `repeat(${rows}, minmax(0, 1fr))` : undefined,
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
