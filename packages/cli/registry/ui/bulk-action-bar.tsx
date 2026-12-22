"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit BulkActionBar
 *
 * The bar that comes up when rows of a table are selected, with what can be done
 * to all of them at once:
 *
 * <BulkActionBar
 *   count={selected.length}
 *   onClear={() => setSelected([])}
 *   label={(n) => `${n} pesanan dipilih`}
 * >
 *   <Button size="sm" variant="outline">Cetak resi</Button>
 *   <Button size="sm">Tandai dikirim</Button>
 * </BulkActionBar>
 *
 * It shows while `count` is above 0 and slides away when it drops to 0, keeping
 * the last count on screen while it leaves. Mobile first: on phones it is a glass
 * bar across the bottom, clear of the home indicator, and actions that don't fit
 * beside the count go on rows below it, so every one is in view and at least 44px
 * tall; pass aboveBottomNavigation when the page has a
 * BottomNavigation so it sits on top of it. From the md breakpoint (768px) up it
 * floats as a pill at the bottom centre. position="inline" puts it in the flow
 * instead (sticky to the bottom of its scrolling parent), for a table in a card.
 *
 * The count is read to screen readers as it changes (a polite live region), the
 * bar is a labelled region, Escape inside it clears the selection, and the clear
 * button has a label ("Clear selection"). While hidden it is out of the tab order;
 * if focus was in the bar when it closed, it goes back to where it was before.
 * Motion uses the sheet duration and easing and stops with reduced motion.
 * glass={false} gives a solid bar.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/bulk-action-bar
 */

export interface BulkActionBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** How many rows are selected. The bar shows while it is above 0. */
  count: number;
  /** Clears the selection (the X button and Escape). Leave out to hide the X. */
  onClear?: () => void;
  /** The words for the count. Default `${n} selected`. */
  label?: (count: number) => React.ReactNode;
  /** The words read to screen readers, if they differ from `label`. Default the label. */
  announcement?: (count: number) => string;
  /** Label of the clear button. Default "Clear selection". */
  clearLabel?: string;
  /** Accessible name of the bar. Default "Bulk actions". */
  "aria-label"?: string;
  /** "fixed" (default) at the bottom of the screen, or "inline" in the flow. */
  position?: "fixed" | "inline";
  /** The page has a BottomNavigation: sit on top of it on phones. */
  aboveBottomNavigation?: boolean;
  /** Glass (default) or solid. */
  glass?: boolean;
  /** The actions, usually small buttons. */
  children?: React.ReactNode;
}

const defaultLabel = (n: number) => `${n} selected`;

/**
 * Focuses the first element that is still on the page and takes focus. Returns it,
 * or null when none did (rows that were deleted, a menu that has closed).
 */
export function focusFirstAvailable<T extends Pick<HTMLElement, "isConnected" | "focus" | "ownerDocument">>(
  elements: T[]
) {
  for (const element of elements) {
    if (!element.isConnected) continue;
    element.focus({ preventScroll: true });
    if (element.ownerDocument.activeElement === (element as unknown)) return element;
  }
  return null;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

const BulkActionBar = React.forwardRef<HTMLDivElement, BulkActionBarProps>(
  (
    {
      className,
      count,
      onClear,
      label = defaultLabel,
      announcement,
      clearLabel = "Clear selection",
      "aria-label": ariaLabel = "Bulk actions",
      position = "fixed",
      aboveBottomNavigation = false,
      glass = true,
      onKeyDown,
      onFocus,
      children,
      ...props
    },
    ref
  ) => {
    const open = count > 0;
    // Keep the last count while the bar slides away, so it never reads "0 selected".
    const lastCount = React.useRef(count);
    if (open) lastCount.current = count;
    const shown = open ? count : lastCount.current;

    const barRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => barRef.current as HTMLDivElement);

    // Where focus came from, latest first: a closing bar would drop focus to the top of the page
    const cameFrom = React.useRef<HTMLElement[]>([]);
    const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      const from = event.relatedTarget;
      const bar = barRef.current;
      if (!(from instanceof HTMLElement) || !bar || bar.contains(from) || !bar.contains(event.target)) return;
      cameFrom.current = [from, ...cameFrom.current.filter((element) => element !== from)].slice(0, 5);
    };
    useIsomorphicLayoutEffect(() => {
      if (open) return;
      if (barRef.current?.contains(document.activeElement)) focusFirstAvailable(cameFrom.current);
      cameFrom.current = [];
    }, [open]);

    const spoken = open
      ? announcement
        ? announcement(count)
        : (() => {
            const text = label(count);
            return typeof text === "string" || typeof text === "number" ? String(text) : undefined;
          })()
      : "";

    return (
      <>
        {/* Says the count out loud as it changes, also while the bar is hidden */}
        <span role="status" aria-live="polite" className="sr-only">
          {spoken}
        </span>
        <div
          ref={barRef}
          role="region"
          aria-label={ariaLabel}
          aria-hidden={open ? undefined : true}
          data-slot="bulk-action-bar"
          data-open={open ? "true" : "false"}
          data-position={position}
          data-orbit-glass={glass ? undefined : "off"}
          onFocus={handleFocus}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key === "Escape" && onClear && !event.defaultPrevented) {
              event.preventDefault();
              onClear();
            }
          }}
          className={cn(
            "z-40 flex flex-wrap items-center gap-2 border border-[var(--orbit-border)] text-[var(--orbit-foreground)] md:flex-nowrap",
            "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-2xl backdrop-saturate-150",
            "data-[orbit-glass=off]:bg-[var(--orbit-popover)] data-[orbit-glass=off]:backdrop-blur-none",
            "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
            "shadow-[0_12px_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
            // Slide and fade; hidden bars leave the tab order (visibility)
            "transition-[transform,opacity,visibility] duration-[var(--orbit-duration-sheet,320ms)] ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))] motion-reduce:transition-none",
            "data-[open=false]:invisible data-[open=false]:pointer-events-none data-[open=false]:opacity-0 data-[open=false]:translate-y-[calc(100%+1.5rem)]",
            position === "fixed" && [
              // Phone: a bar across the bottom
              "fixed inset-x-0 rounded-t-[calc(var(--orbit-radius)*1.5)] border-b-0 px-3 pt-2",
              aboveBottomNavigation
                ? "bottom-[calc(4rem+1px+var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))] pb-2"
                : "bottom-0 pb-[max(0.5rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))]",
              "pl-[max(0.75rem,var(--orbit-safe-left,env(safe-area-inset-left,0px)))] pr-[max(0.75rem,var(--orbit-safe-right,env(safe-area-inset-right,0px)))]",
              // Desktop: a floating pill
              "md:inset-x-auto md:bottom-6 md:left-1/2 md:max-w-[calc(100%-3rem)] md:-translate-x-1/2 md:rounded-full md:border-b md:py-1.5 md:pl-2 md:pr-1.5",
              "md:data-[open=false]:-translate-x-1/2",
            ],
            position === "inline" &&
              "sticky bottom-3 mx-auto w-fit max-w-full rounded-[calc(var(--orbit-radius)*1.5)] px-2 py-1.5 md:rounded-full",
            className
          )}
          {...props}
        >
          {onClear && (
            <button
              type="button"
              aria-label={clearLabel}
              tabIndex={open ? undefined : -1}
              onClick={onClear}
              data-slot="bulk-action-bar-clear"
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--orbit-muted-foreground)] md:size-9",
                "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
              )}
            >
              <X aria-hidden className="size-5 md:size-4" />
            </button>
          )}
          <span
            data-slot="bulk-action-bar-count"
            className="shrink-0 whitespace-nowrap pr-1 text-sm font-semibold tabular-nums"
          >
            {label(shown)}
          </span>
          {children != null && (
            <div
              data-slot="bulk-action-bar-actions"
              className={cn(
                "flex min-w-0 items-center gap-2",
                // Phone: beside the count when they fit, else on rows of their own that fill the width
                "max-md:flex-auto max-md:flex-wrap max-md:[&>*]:min-h-11 max-md:[&>*]:min-w-11 max-md:[&>*]:grow",
                "md:-my-1 md:ml-2 md:overflow-x-auto md:py-1 md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden md:[&>*]:shrink-0"
              )}
            >
              {children}
            </div>
          )}
        </div>
      </>
    );
  }
);
BulkActionBar.displayName = "BulkActionBar";

export { BulkActionBar };
