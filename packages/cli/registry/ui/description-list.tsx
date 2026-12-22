"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit DescriptionList
 *
 * Labels with their values: an order, a customer, a shipping address, a total.
 *
 * <DescriptionList>
 *   <DescriptionItem>
 *     <DescriptionTerm>Order ID</DescriptionTerm>
 *     <DescriptionDetails copyValue="ORD-8F2K-1042" />
 *   </DescriptionItem>
 *   <DescriptionItem>
 *     <DescriptionTerm>Customer</DescriptionTerm>
 *     <DescriptionDetails><a href="/customers/7">Maya Collins</a></DescriptionDetails>
 *   </DescriptionItem>
 * </DescriptionList>
 *
 * Mobile first: the label sits above its value, one pair under the other. From the md
 * breakpoint (768px) up, layout="rows" (default) puts the labels in a column on the left
 * (176px, change it with --orbit-description-label) and layout="grid" shows two pairs side
 * by side; span="full" gives a pair the whole width there. align="end" is for totals: label
 * and value stay on one line on phones too, and `total` on an item makes it the bold last line.
 *
 * It has no surface of its own. Straight inside a Card the lines between rows run from edge
 * to edge; inside CardContent, or on the page, they are as wide as the list.
 *
 * Anything goes in DescriptionDetails: text, a Badge, a link. `copyValue` adds a copy button
 * and shows the value itself when there are no children. An empty value shows a dash, which
 * screen readers hear as `emptyLabel` ("Not set").
 *
 * @see https://orbit.bintangyoga.dev/docs/components/description-list
 */

export interface DescriptionListLabels {
  /** Start of the copy button's name; the term follows: "Copy Order ID". */
  copy: string;
  copied: string;
  /** Shown when the browser does not allow copying. */
  copyFailed: string;
}

const LABELS: DescriptionListLabels = { copy: "Copy", copied: "Copied", copyFailed: "Could not copy" };

interface ListContextValue {
  layout: "rows" | "grid";
  align: "start" | "end";
  emptyLabel: string;
  labels: DescriptionListLabels;
}
const ListContext = React.createContext<ListContextValue>({
  layout: "rows",
  align: "start",
  emptyLabel: "Not set",
  labels: LABELS,
});

/** The id of the pair's label, which names the copy button. */
const TermContext = React.createContext<string | undefined>(undefined);

const descriptionListVariants = cva(
  [
    "m-0 w-full min-w-0 text-[var(--orbit-foreground)]",
    // Straight inside a Card: rows take the card's own side padding, so lines reach its edges
    "[--orbit-description-px:0px]",
    "max-sm:[[data-slot=card]>&]:[--orbit-description-px:1rem] sm:[[data-slot=card]>&]:[--orbit-description-px:1.5rem]",
  ].join(" "),
  {
    variants: {
      layout: { rows: "", grid: "grid gap-x-6 gap-y-4 px-[var(--orbit-description-px)] md:grid-cols-2" },
      align: { start: "", end: "" },
    },
    compoundVariants: [
      {
        layout: "rows",
        align: "start",
        className: [
          "[[data-slot=card]>&:not(:first-child)]:border-t [[data-slot=card]>&]:border-[var(--orbit-border)]",
          // The rows bring their own space, so the card's top and bottom padding goes
          "max-sm:[[data-slot=card]>&:first-child]:-mt-4 sm:[[data-slot=card]>&:first-child]:-mt-6",
          "max-sm:[[data-slot=card]>&:last-child]:-mb-4 sm:[[data-slot=card]>&:last-child]:-mb-6",
        ].join(" "),
      },
      {
        layout: "rows",
        align: "end",
        className: "max-sm:[[data-slot=card]>&:last-child]:-mb-1.5 sm:[[data-slot=card]>&:last-child]:-mb-3.5",
      },
    ],
    defaultVariants: { layout: "rows", align: "start" },
  }
);

export interface DescriptionListProps
  extends React.HTMLAttributes<HTMLDListElement>,
    Omit<VariantProps<typeof descriptionListVariants>, "layout" | "align"> {
  /** From 768px up: labels in a column on the left ("rows", default) or two pairs side by side ("grid"). */
  layout?: "rows" | "grid";
  /** "end" puts the value at the far end of the label's line, for totals. With layout="rows" only. */
  align?: "start" | "end";
  /** What screen readers hear for an empty value. Default "Not set". */
  emptyLabel?: string;
  /** Words of the copy button. */
  labels?: Partial<DescriptionListLabels>;
}

const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(
  ({ className, layout = "rows", align = "start", emptyLabel = "Not set", labels, ...props }, ref) => {
    const { copy = LABELS.copy, copied = LABELS.copied, copyFailed = LABELS.copyFailed } = labels ?? {};
    const value = React.useMemo<ListContextValue>(
      () => ({ layout, align: layout === "rows" ? align : "start", emptyLabel, labels: { copy, copied, copyFailed } }),
      [layout, align, emptyLabel, copy, copied, copyFailed]
    );
    return (
      <ListContext.Provider value={value}>
        <dl
          ref={ref}
          data-slot="description-list"
          data-layout={layout}
          data-align={value.align}
          className={cn(descriptionListVariants({ layout, align: value.align }), className)}
          {...props}
        />
      </ListContext.Provider>
    );
  }
);
DescriptionList.displayName = "DescriptionList";

export interface DescriptionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** layout="grid": "full" gives the pair the whole width from 768px up. */
  span?: "auto" | "full";
  /** align="end": the bold last line, with a line above it. */
  total?: boolean;
}

/** One label with its value (or values). */
const DescriptionItem = React.forwardRef<HTMLDivElement, DescriptionItemProps>(
  ({ className, span = "auto", total = false, ...props }, ref) => {
    const { layout, align } = React.useContext(ListContext);
    return (
      <TermContext.Provider value={React.useId()}>
        <div
          ref={ref}
          data-slot="description-item"
          data-total={total || undefined}
          className={cn(
            "min-w-0 border-[var(--orbit-border)]",
            layout === "grid" && span === "full" && "md:col-span-2",
            layout === "rows" && "px-[var(--orbit-description-px)]",
            layout === "rows" &&
              align === "start" && [
                "py-3 [&:not(:first-child)]:border-t",
                "md:grid md:grid-cols-[var(--orbit-description-label,11rem)_minmax(0,1fr)] md:gap-x-6",
              ],
            align === "end" && "flex justify-between gap-4 py-2.5",
            align === "end" && total && "font-semibold [&:not(:first-child)]:border-t",
            className
          )}
          {...props}
        />
      </TermContext.Provider>
    );
  }
);
DescriptionItem.displayName = "DescriptionItem";

const DescriptionTerm = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, children, ...props }, ref) => {
    const { layout, align } = React.useContext(ListContext);
    const termId = React.useContext(TermContext);
    return (
      <dt
        ref={ref}
        data-slot="description-term"
        className={cn(
          "min-w-0 text-[var(--orbit-muted-foreground)] [overflow-wrap:anywhere]",
          align === "end" ? "text-sm leading-5" : "text-[13px] leading-4 md:leading-[18px]",
          layout === "rows" && align === "start" && "md:col-start-1 md:text-sm md:leading-5",
          "[[data-total]>&]:text-[var(--orbit-foreground)]",
          className
        )}
        {...props}
      >
        <span id={termId}>{children}</span>
      </dt>
    );
  }
);
DescriptionTerm.displayName = "DescriptionTerm";

/** Links inside a value. Links that are components of their own (a Button) keep their look. */
const LINKS = [
  "[&_a:not([data-slot])]:rounded-[4px] [&_a:not([data-slot])]:font-medium [&_a:not([data-slot])]:underline-offset-2",
  "[&_a:not([data-slot])]:text-[color-mix(in_srgb,var(--orbit-primary)_70%,var(--orbit-foreground))]",
  "[&_a:not([data-slot]):hover]:underline",
  "[&_a:not([data-slot]):focus-visible]:outline-none [&_a:not([data-slot]):focus-visible]:ring-2 [&_a:not([data-slot]):focus-visible]:ring-[var(--orbit-ring)]",
  "[&_a:not([data-slot]):focus-visible]:ring-offset-2 [&_a:not([data-slot]):focus-visible]:ring-offset-[var(--orbit-background)]",
  // 44px to tap on phones: the 22px line plus 11px above and below, nothing drawn
  "[&_a:not([data-slot])]:relative max-md:[&_a:not([data-slot])::after]:absolute max-md:[&_a:not([data-slot])::after]:inset-x-0",
  "max-md:[&_a:not([data-slot])::after]:-inset-y-[11px] max-md:[&_a:not([data-slot])::after]:content-['']",
  // Several links in one value can be on lines below each other: no reach over the next one
  "max-md:[&:has(a~a)_a:not([data-slot])::after]:inset-y-0",
].join(" ");

/** True for a value that would show nothing. */
const isEmpty = (value: React.ReactNode): boolean =>
  value == null || value === "" || typeof value === "boolean" || (Array.isArray(value) && value.every(isEmpty));

export interface DescriptionDetailsProps extends React.HTMLAttributes<HTMLElement> {
  /** Adds a button that copies this text, and shows it when there are no children. */
  copyValue?: string | null;
  /** What screen readers hear when the value is empty. Default: the list's `emptyLabel`. */
  emptyLabel?: string;
}

const DescriptionDetails = React.forwardRef<HTMLElement, DescriptionDetailsProps>(
  ({ className, copyValue, emptyLabel, children, ...props }, ref) => {
    const list = React.useContext(ListContext);
    const value = isEmpty(children) ? copyValue : children;
    return (
      <dd
        ref={ref}
        data-slot="description-details"
        className={cn(
          "m-0 min-w-0 [overflow-wrap:anywhere]",
          // A badge is a little taller than the line; it must not make the row taller
          "[&>[data-slot=badge]]:-my-0.5 [&>[data-slot=badge]]:align-middle",
          list.align === "end"
            ? "max-w-[70%] shrink-0 text-right text-sm leading-5 tabular-nums"
            : "mt-0.5 text-[15px] leading-[22px] md:text-sm md:leading-5",
          list.layout === "rows" && list.align === "start" && "md:col-start-2 md:mt-0",
          list.layout === "grid" && "md:mt-1",
          LINKS,
          className
        )}
        {...props}
      >
        {isEmpty(value) ? (
          <>
            <span aria-hidden data-slot="description-empty" className="text-[var(--orbit-muted-foreground)]">
              –
            </span>
            <span className="sr-only">{emptyLabel ?? list.emptyLabel}</span>
          </>
        ) : (
          value
        )}
        {copyValue ? <CopyButton value={copyValue} /> : null}
      </dd>
    );
  }
);
DescriptionDetails.displayName = "DescriptionDetails";

/** How long the check and "Copied" stay. */
const COPIED_MS = 2000;

function CopyButton({ value }: { value: string }) {
  const { labels, align } = React.useContext(ListContext);
  const termId = React.useContext(TermContext);
  const id = React.useId();
  const [state, setState] = React.useState<"idle" | "copied" | "failed">("idle");
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // No clipboard here: an http page, or a web view that does not allow it
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), COPIED_MS);
  };

  const Icon = state === "copied" ? Check : Copy;
  return (
    <>
      <button
        type="button"
        id={id}
        data-slot="description-copy"
        data-state={state}
        aria-label={labels.copy}
        // Named by itself and the term: "Copy" + "Order ID"
        aria-labelledby={termId ? `${id} ${termId}` : undefined}
        onClick={copy}
        className={cn(
          "relative -my-1 ml-2 inline-flex size-7 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-[calc(var(--orbit-radius)*0.75)] align-middle",
          "text-[var(--orbit-muted-foreground)] transition-colors motion-reduce:transition-none",
          "hover:bg-[var(--orbit-secondary)] hover:text-[var(--orbit-foreground)]",
          "focus-visible:text-[var(--orbit-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
          "focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--orbit-background)]",
          // 44px to tap on phones, nothing drawn
          "after:absolute after:-inset-2 md:after:hidden",
          state === "copied" && SUCCESS
        )}
      >
        <Icon aria-hidden className="size-4" />
      </button>
      <span
        role="status"
        className={cn(
          "font-medium",
          state === "failed" ? "text-[color-mix(in_srgb,var(--orbit-destructive)_75%,var(--orbit-foreground))]" : SUCCESS,
          // At the end of the line the words would push the value aside; the check says it
          align === "end" ? "sr-only" : state !== "idle" && "ml-1.5"
        )}
      >
        {state === "copied" ? labels.copied : state === "failed" ? labels.copyFailed : null}
      </span>
    </>
  );
}

const SUCCESS =
  "text-[color-mix(in_srgb,var(--orbit-success,#169a4f)_72%,var(--orbit-foreground))] [.dark_&]:text-[color-mix(in_srgb,var(--orbit-success,#169a4f)_88%,var(--orbit-foreground))]";

export { DescriptionList, DescriptionItem, DescriptionTerm, DescriptionDetails, descriptionListVariants };
