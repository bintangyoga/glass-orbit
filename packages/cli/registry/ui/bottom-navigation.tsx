"use client";

import * as React from "react";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit BottomNavigation
 *
 * The tab bar at the bottom of a phone screen, for the 3 to 5 places people go
 * most. Mobile first: it sits on the bottom edge and pads itself for the home
 * indicator and the sides of the notch (--orbit-safe-bottom / -left / -right from
 * the webview helpers, falling back to env(safe-area-inset-*)). From the md
 * breakpoint (768px) up it is hidden by default, because a Sidebar takes over
 * there; desktop="visible" keeps it.
 *
 * <BottomNavigation aria-label="Main">
 *   <BottomNavigationItem active render={<a href="/" />}>
 *     <BottomNavigationIcon><House /></BottomNavigationIcon>
 *     <BottomNavigationLabel>Home</BottomNavigationLabel>
 *   </BottomNavigationItem>
 *   <BottomNavigationItem render={<a href="/codes" />}>
 *     <BottomNavigationIcon>
 *       <Ticket />
 *       <BottomNavigationBadge>3</BottomNavigationBadge>
 *     </BottomNavigationIcon>
 *     <BottomNavigationLabel>Codes</BottomNavigationLabel>
 *   </BottomNavigationItem>
 * </BottomNavigation>
 * <BottomNavigationSpacer />  // keeps the end of the page clear of the bar
 *
 * Items render a <button> unless you pass `render` (a link, or your router's Link).
 * `active` marks the current page (aria-current="page") and grows the pill behind
 * the icon with the press motion, so data-orbit-motion="bouncy" gives it a small
 * overshoot. variant="floating" turns the bar into a glass pill above the home
 * indicator. glass={false} turns the glass off.
 *
 * While it is fixed it keeps its height in --orbit-bottom-navigation-height on <html>
 * (unset where the bar is hidden), and Toast reads it to sit above the bar.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/bottom-navigation
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

/**
 * Keeps a pill under the active item and slides it to the new one.
 * `target` is a selector for the active element inside the container. Changes of
 * the active item (a MutationObserver on data-active) animate; resizes (the rail
 * folding, the window) only follow, without animation.
 */
const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

interface IndicatorBox {
  left: number;
  top: number;
  width: number;
  height: number;
  animate: boolean;
}

function useSlidingIndicator<T extends HTMLElement>(target: string, measureOf?: (active: HTMLElement) => HTMLElement | null) {
  const ref = React.useRef<T | null>(null);
  const [box, setBox] = React.useState<IndicatorBox | null>(null);
  useIsoLayoutEffect(() => {
    const container = ref.current;
    if (!container) return;
    const measure = (animate: boolean) => {
      const active = container.querySelector<HTMLElement>(target);
      const el = active && (measureOf ? measureOf(active) : active);
      if (!el) {
        setBox(null);
        return;
      }
      const c = container.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const next = {
        left: r.left - c.left + container.scrollLeft - container.clientLeft,
        top: r.top - c.top + container.scrollTop - container.clientTop,
        width: r.width,
        height: r.height,
      };
      setBox((prev) =>
        prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
          ? prev
          : { ...next, animate: animate && prev !== null }
      );
    };
    measure(false);
    const mutations = new MutationObserver(() => measure(true));
    mutations.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-active"] });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure(false));
    resize?.observe(container);
    return () => {
      mutations.disconnect();
      resize?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return { ref, box };
}

// The fixed bars on the page and their heights; the tallest one is published.
const fixedBars = new Map<HTMLElement, number>();

function publishHeights() {
  const height = Math.max(0, ...Array.from(fixedBars.values()));
  const { style } = document.documentElement;
  if (height > 0) style.setProperty("--orbit-bottom-navigation-height", `${height}px`);
  else style.removeProperty("--orbit-bottom-navigation-height");
}

/** Keeps --orbit-bottom-navigation-height on <html> while the bar is fixed. A hidden bar counts as 0. */
function usePublishHeight(enabled: boolean) {
  const ref = React.useRef<HTMLElement | null>(null);
  useIsoLayoutEffect(() => {
    const bar = ref.current;
    if (!enabled || !bar) return;
    const measure = () => {
      fixedBars.set(bar, bar.offsetHeight);
      publishHeights();
    };
    measure();
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    resize?.observe(bar, { box: "border-box" });
    return () => {
      resize?.disconnect();
      fixedBars.delete(bar);
      publishHeights();
    };
  }, [enabled]);
  return ref;
}

// Class names are written out in full (no string building), so Tailwind can find them.
const GLASS_SURFACE = [
  "bg-[color-mix(in_srgb,var(--orbit-card)_72%,transparent)] backdrop-blur-xl backdrop-saturate-150",
  // Glass off, on this bar (glass={false}) or on any parent (data-orbit-glass="off", e.g. on <html>)
  "data-[orbit-glass=off]:bg-[var(--orbit-card)] data-[orbit-glass=off]:backdrop-blur-none",
  "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
].join(" ");

const bottomNavigationVariants = cva("group/bottom-nav z-40 text-[var(--orbit-foreground)]", {
  variants: {
    variant: {
      bar: [
        "border-t border-[var(--orbit-border)]",
        GLASS_SURFACE,
        "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        "pb-[var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px))] pl-[var(--orbit-safe-left,env(safe-area-inset-left,0px))] pr-[var(--orbit-safe-right,env(safe-area-inset-right,0px))]",
      ].join(" "),
      floating:
        "pointer-events-none pb-[max(0.75rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))] pl-[calc(0.75rem+var(--orbit-safe-left,env(safe-area-inset-left,0px)))] pr-[calc(0.75rem+var(--orbit-safe-right,env(safe-area-inset-right,0px)))]",
    },
    position: {
      fixed: "fixed inset-x-0 bottom-0",
      sticky: "sticky bottom-0",
      static: "relative",
    },
    desktop: {
      hidden: "md:hidden",
      visible: "",
    },
  },
  defaultVariants: { variant: "bar", position: "fixed", desktop: "hidden" },
});

const listVariants = cva("flex h-16 items-stretch", {
  variants: {
    variant: {
      bar: "px-2 md:mx-auto md:max-w-lg",
      floating: [
        "pointer-events-auto mx-auto max-w-lg rounded-3xl border border-[var(--orbit-border)] px-1.5",
        GLASS_SURFACE,
        "shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_30%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
      ].join(" "),
    },
  },
  defaultVariants: { variant: "bar" },
});

export interface BottomNavigationProps
  extends WithClassName<React.ComponentPropsWithoutRef<"nav">>,
    VariantProps<typeof bottomNavigationVariants> {
  /** Glass surface (default) or solid. */
  glass?: boolean;
  /** Classes for the row that holds the items (the pill when floating). */
  listClassName?: string;
}

const BottomNavigation = React.forwardRef<HTMLElement, BottomNavigationProps>(
  ({ className, listClassName, variant, position = "fixed", desktop, glass = true, children, ...props }, forwardedRef) => {
    const barRef = usePublishHeight(position === "fixed");
    const ref = React.useCallback(
      (node: HTMLElement | null) => {
        barRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [barRef, forwardedRef]
    );
    // The pill behind the active icon slides from item to item.
    const { ref: listRef, box } = useSlidingIndicator<HTMLDivElement>(
      '[data-slot="bottom-navigation-item"][data-active]',
      (item) => item.querySelector<HTMLElement>('[data-slot="bottom-navigation-icon"]')
    );
    return (
      <nav
        ref={ref}
        data-slot="bottom-navigation"
        data-variant={variant ?? "bar"}
        data-orbit-glass={glass ? undefined : "off"}
        className={cn(bottomNavigationVariants({ variant, position, desktop }), className)}
        {...props}
      >
        <div data-slot="bottom-navigation-list" className={cn(listVariants({ variant }), "relative", listClassName)} ref={listRef}>
          {box && (
            <span
              aria-hidden
              data-slot="bottom-navigation-indicator"
              data-animate={box.animate ? "true" : undefined}
              className={cn(
                "pointer-events-none absolute left-0 top-0 rounded-full",
                "bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)]",
                "data-[animate=true]:transition-transform data-[animate=true]:duration-[var(--orbit-duration-press,200ms)]",
                "data-[animate=true]:ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))] motion-reduce:transition-none"
              )}
              style={{ width: box.width, height: box.height, transform: `translate(${box.left}px, ${box.top}px)` }}
            />
          )}
          {children}
        </div>
      </nav>
    );
  }
);
BottomNavigation.displayName = "BottomNavigation";

// ── Item ──
export interface BottomNavigationItemProps extends Omit<useRender.ComponentProps<"button">, "ref"> {
  /** The current page: highlighted, and announced as aria-current="page". */
  active?: boolean;
}

const BottomNavigationItem = React.forwardRef<HTMLElement, BottomNavigationItemProps>(
  ({ className, active = false, render, ...props }, ref) =>
    useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        ...(render ? {} : { type: "button" as const }),
        "data-slot": "bottom-navigation-item",
        "data-active": active ? "" : undefined,
        "aria-current": active ? ("page" as const) : undefined,
        className: cn(
          "group/item relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 cursor-[var(--orbit-cursor,pointer)]",
          "text-xs font-medium text-[var(--orbit-muted-foreground)] no-underline outline-none select-none",
          "[-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]",
          "transition-colors duration-200 hover:text-[var(--orbit-foreground)]",
          "data-[active]:font-semibold data-[active]:text-[var(--orbit-foreground)]",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_60%,transparent)]",
          "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
          className
        ),
        ...props,
      },
    })
);
BottomNavigationItem.displayName = "BottomNavigationItem";

// ── Icon, with the pill behind it ──
const BottomNavigationIcon = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<"span">>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="bottom-navigation-icon"
      className={cn(
        "relative flex h-[30px] w-14 shrink-0 items-center justify-center rounded-full",
        "transition-[background-color,color] duration-200",
        "group-active/item:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)]",
        "group-data-[active]/item:text-[var(--orbit-primary)]",
        "[&>svg]:relative [&>svg]:size-[22px] [&>svg]:shrink-0",
        className
      )}
      {...props}
    />
  )
);
BottomNavigationIcon.displayName = "BottomNavigationIcon";

// ── Label ──
const BottomNavigationLabel = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<"span">>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="bottom-navigation-label"
      className={cn("max-w-full truncate leading-4", className)}
      {...props}
    />
  )
);
BottomNavigationLabel.displayName = "BottomNavigationLabel";

// ── Badge ──
export interface BottomNavigationBadgeProps extends React.ComponentPropsWithoutRef<"span"> {
  /** Counts above this show as "99+". Default: 99 */
  max?: number;
}

/**
 * A count (children) or, with no children, a dot. Put it inside BottomNavigationIcon.
 * Screen readers do not get the count from the badge alone, so say it in the item's
 * aria-label too, for example aria-label="Codes, 3 new".
 */
const BottomNavigationBadge = React.forwardRef<HTMLSpanElement, BottomNavigationBadgeProps>(
  ({ className, children, max = 99, ...props }, ref) => {
    const hasCount = children !== undefined && children !== null && children !== false;
    const content = typeof children === "number" && children > max ? `${max}+` : children;
    return (
      <span
        ref={ref}
        aria-hidden
        data-slot="bottom-navigation-badge"
        data-dot={hasCount ? undefined : ""}
        className={cn(
          "absolute rounded-full bg-[var(--orbit-destructive)] text-[var(--orbit-destructive-foreground)]",
          "ring-[1.5px] ring-[var(--orbit-background)]",
          hasCount
            ? "left-[calc(50%+4px)] -top-0.5 flex h-4 min-w-4 items-center justify-center px-1 text-[11px] leading-none font-semibold tabular-nums"
            : "left-[calc(50%+8px)] top-0.5 size-2",
          className
        )}
        {...props}
      >
        {hasCount ? content : null}
      </span>
    );
  }
);
BottomNavigationBadge.displayName = "BottomNavigationBadge";

// ── Spacer ──
const spacerVariants = cva("shrink-0", {
  variants: {
    variant: {
      bar: "h-[calc(4rem+1px+var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))]",
      floating: "h-[calc(4rem+max(0.75rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))+0.75rem)]",
    },
    desktop: { hidden: "md:hidden", visible: "" },
  },
  defaultVariants: { variant: "bar", desktop: "hidden" },
});

export interface BottomNavigationSpacerProps
  extends React.ComponentPropsWithoutRef<"div">,
    VariantProps<typeof spacerVariants> {}

/**
 * Empty space as tall as a fixed BottomNavigation, so the end of the page can scroll
 * out from under it. Give it the same variant and desktop as the bar.
 */
const BottomNavigationSpacer = React.forwardRef<HTMLDivElement, BottomNavigationSpacerProps>(
  ({ className, variant, desktop, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden
      data-slot="bottom-navigation-spacer"
      className={cn(spacerVariants({ variant, desktop }), className)}
      {...props}
    />
  )
);
BottomNavigationSpacer.displayName = "BottomNavigationSpacer";

export {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationIcon,
  BottomNavigationLabel,
  BottomNavigationBadge,
  BottomNavigationSpacer,
  bottomNavigationVariants,
};
