"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Tabs
 *
 * Mobile first: the tab bar fills the width and scrolls sideways when there are
 * more tabs than fit (the active tab scrolls into view), with 44px touch targets.
 * From the md breakpoint (768px) up it shrinks to fit its tabs.
 * size="sm" makes a compact control, about 32px tall, for small segment switches
 * such as a chart card's Total / New toggle. Set it on Tabs or on TabsList.
 * The active pill (segmented) or line (underline) slides to the tab you pick.
 * active="primary" (default) fills the active pill with the primary colour;
 * active="surface" keeps the raised neutral pill. shape="pill" makes the track and pill fully round.
 * A number after the label goes in TabsCount: <TabsTrigger value="unpaid">Unpaid <TabsCount>{12}</TabsCount></TabsTrigger>
 * Built on Base UI Tabs.
 *
 * <Tabs defaultValue="account">
 *   <TabsList>
 *     <TabsTrigger value="account">Account</TabsTrigger>
 *     <TabsTrigger value="password">Password</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="account">...</TabsContent>
 * </Tabs>
 *
 * @see https://orbit.bintangyoga.dev/docs/components/tabs
 */

/** `className` as a plain string, so it can be merged with cn() */
type WithClassName<P> = Omit<P, "className"> & { className?: string };

type TabsSize = "md" | "sm";
type TabsActive = "primary" | "surface";
type TabsShape = "rounded" | "pill";

/** Sets the shared control radius for this component only (global: [data-orbit-shape="pill"]) */
const SHAPE_CLASS: Record<TabsShape, string> = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)]",
  pill: "[--orbit-control-radius:9999px]",
};

/** The size set on Tabs, read by TabsList when it has no size of its own */
const TabsSizeContext = React.createContext<TabsSize | undefined>(undefined);
const TabsOptionsContext = React.createContext<{ active?: TabsActive; shape?: TabsShape }>({});

const Tabs = React.forwardRef<
  HTMLDivElement,
  WithClassName<TabsPrimitive.Root.Props> & {
    /** "md" (default): 44px tabs on phones, 36px from md up. "sm": a compact 32px control. */
    size?: TabsSize;
    /** Segmented only. "primary" (default): the active pill takes the primary colour. "surface": the raised neutral pill. */
    active?: TabsActive;
    /** "rounded" (default, follows --orbit-radius) or "pill" (fully round). Without it, --orbit-shape decides. */
    shape?: TabsShape;
  }
>(({ className, size, active, shape, ...props }, ref) => (
  <TabsSizeContext.Provider value={size}>
    <TabsOptionsContext.Provider value={{ active, shape }}>
      <TabsPrimitive.Root ref={ref} data-slot="tabs" data-size={size} className={className} {...props} />
    </TabsOptionsContext.Provider>
  </TabsSizeContext.Provider>
));
Tabs.displayName = "Tabs";

const tabsListVariants = cva(
  [
    "group/tabs-list relative flex w-full items-center gap-1 overflow-x-auto overscroll-x-contain",
    "snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    "md:w-fit",
  ].join(" "),
  {
    variants: {
      variant: {
        // Glass track with a raised glass pill on the active tab
        segmented: [
          "border border-[var(--orbit-border)]",
          "bg-[color-mix(in_srgb,var(--orbit-muted)_60%,transparent)] backdrop-blur-xl",
        ].join(" "),
        // Text tabs with a gradient line under the active one
        underline: "gap-0 border-b border-[var(--orbit-border)]",
      },
      size: {
        md: "",
        // sm: a smaller gap between the tabs
        sm: "gap-0.5",
      },
    },
    compoundVariants: [
      // md: 3px between the track's edge and the active pill
      { variant: "segmented", size: "md", className: "rounded-[calc(var(--orbit-control-radius,var(--orbit-radius))+0.1875rem)] p-[3px]" },
      // sm: a 2px gap around the 26px pill, so the control is 32px tall with its border
      { variant: "segmented", size: "sm", className: "rounded-[calc(var(--orbit-control-radius,var(--orbit-radius))+0.125rem)] p-0.5" },
      { variant: "underline", size: "sm", className: "gap-0" },
    ],
    defaultVariants: {
      variant: "segmented",
      size: "md",
    },
  }
);

// useLayoutEffect warns during server rendering in older React; the effect only matters in the browser
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * Moves the indicator (the pill or the line) under the active tab. It reads the
 * active tab's box and sets the indicator's transform and width, and CSS
 * transitions do the sliding. Re-measures when the active tab changes and when
 * the list or a tab changes size (fonts loading, rotating the phone).
 */
function useTabsIndicator(
  listRef: React.RefObject<HTMLDivElement | null>,
  indicatorRef: React.RefObject<HTMLSpanElement | null>
) {
  const [ready, setReady] = React.useState(false);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;

    let frame = 0;
    const measure = () => {
      const active = list.querySelector<HTMLElement>('[role="tab"][data-active]');
      if (!active) {
        indicator.style.opacity = "0";
        return;
      }
      indicator.style.opacity = "";
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
    };

    // First placement without animation, then turn transitions on.
    measure();
    setReady(true);
    frame = window.requestAnimationFrame(() => {
      indicator.dataset.animate = "";
    });

    const resizes = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : undefined;
    const observeTabs = () => list.querySelectorAll('[role="tab"]').forEach((tab) => resizes?.observe(tab));
    resizes?.observe(list);
    observeTabs();

    // A tab became active, or tabs were added or removed
    const mutations = new MutationObserver(() => {
      observeTabs();
      measure();
    });
    mutations.observe(list, { subtree: true, attributes: true, attributeFilter: ["data-active"], childList: true });

    return () => {
      window.cancelAnimationFrame(frame);
      mutations.disconnect();
      resizes?.disconnect();
      delete indicator.dataset.animate;
    };
  }, [listRef, indicatorRef]);

  return ready;
}

const TabsList = React.forwardRef<
  HTMLDivElement,
  WithClassName<TabsPrimitive.List.Props> &
    VariantProps<typeof tabsListVariants> & {
      /** Segmented only: "primary" (default) or "surface". Set it on Tabs or here. */
      active?: TabsActive;
      /** "rounded" or "pill". Set it on Tabs or here. */
      shape?: TabsShape;
    }
>(({ className, variant = "segmented", size: sizeProp, active: activeProp, shape: shapeProp, activateOnFocus = true, children, ...props }, forwardedRef) => {
  const sizeFromTabs = React.useContext(TabsSizeContext);
  const options = React.useContext(TabsOptionsContext);
  const active = activeProp ?? options.active ?? "primary";
  const shape = shapeProp ?? options.shape;
  const size = sizeProp ?? sizeFromTabs ?? "md";
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const indicatorRef = React.useRef<HTMLSpanElement | null>(null);
  const ref = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );
  const ready = useTabsIndicator(listRef, indicatorRef);

  return (
    <TabsPrimitive.List
      ref={ref}
      // Arrow keys pick the tab they land on, as before (Base UI's default waits for Enter)
      activateOnFocus={activateOnFocus}
      data-slot="tabs-list"
      data-variant={variant}
      data-size={size}
      data-accent={active}
      // Until the indicator is placed (server render, first paint), the active tab
      // paints its own pill or line, so nothing jumps.
      data-indicator={ready ? "ready" : undefined}
      data-static={ready ? undefined : variant}
      className={cn(tabsListVariants({ variant, size }), shape && SHAPE_CLASS[shape], className)}
      {...props}
    >
      <span
        ref={indicatorRef}
        aria-hidden
        data-slot="tabs-indicator"
        className={cn(
          "pointer-events-none absolute left-0 top-0 z-0 opacity-0",
          "group-data-[indicator=ready]/tabs-list:opacity-100",
          // Sliding: transform for position, width for tabs of different sizes
          // Timing from --orbit-ease-tabs / --orbit-duration-tabs (see the motion styles)
          "data-[animate]:transition-[transform,width,height] data-[animate]:duration-[var(--orbit-duration-tabs,300ms)]",
          "data-[animate]:ease-[var(--orbit-ease-tabs,cubic-bezier(0.32,0.72,0,1))] motion-reduce:data-[animate]:transition-none",
          // segmented: a raised glass pill behind the active tab, with a hairline edge so
          // it stands apart from the track in light mode too
          "group-data-[variant=segmented]/tabs-list:rounded-[var(--orbit-control-radius,var(--orbit-radius))]",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=surface]/tabs-list:bg-[var(--orbit-popover)]",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=surface]/tabs-list:shadow-[0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_22%,var(--orbit-border)),0_2px_10px_-3px_color-mix(in_srgb,var(--orbit-shadow,#000)_28%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
          // primary: filled with the primary colour, the Default Button's sheen and a soft lift
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:bg-[var(--orbit-primary)]",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:[background-image:linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_22%,transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_14%,transparent))]",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:shadow-[0_0_0_1px_color-mix(in_srgb,var(--orbit-gradient-shadow)_30%,var(--orbit-primary)),0_2px_8px_-2px_color-mix(in_srgb,var(--orbit-primary)_45%,transparent)]",
          // the Default Button's shine lines along the top and bottom edge
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:[--orbit-btn-shine-inset:max(12%,min(var(--orbit-control-radius,var(--orbit-radius)),1.25rem))]",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:pointer-events-none group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:absolute group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:inset-x-[var(--orbit-btn-shine-inset)] group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:inset-y-0",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_60%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(60%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:bg-[length:100%_1px] group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:bg-[position:top,bottom] group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:after:bg-no-repeat",
          // underline: a gradient line along the bottom of the active tab
          "group-data-[variant=underline]/tabs-list:after:absolute group-data-[variant=underline]/tabs-list:after:inset-x-3",
          "group-data-[variant=underline]/tabs-list:after:bottom-0 group-data-[variant=underline]/tabs-list:after:h-0.5",
          "group-data-[variant=underline]/tabs-list:after:rounded-full group-data-[variant=underline]/tabs-list:after:bg-gradient-to-r",
          "group-data-[variant=underline]/tabs-list:after:from-[var(--orbit-gradient-highlight)]",
          "group-data-[variant=underline]/tabs-list:after:to-[var(--orbit-gradient)]"
        )}
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = "TabsList";

/**
 * The active tab is semibold, which is wider than the regular weight. A text label is
 * drawn twice in one grid cell: the label, and an invisible semibold copy that reserves
 * the wider size, so the tab (and its neighbours) never change width when it becomes active.
 */
function ReserveBoldWidth({ children }: { children?: React.ReactNode }) {
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? (
      <span className="inline-grid">
        <span className="col-start-1 row-start-1">{child}</span>
        <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
          {child}
        </span>
      </span>
    ) : (
      child
    )
  );
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, WithClassName<TabsPrimitive.Tab.Props>>(
  ({ className, onFocus, onBlur, onPointerDown, onKeyDown, children, ...props }, ref) => (
  <TabsPrimitive.Tab
    ref={ref}
    data-slot="tabs-trigger"
    onPointerDown={(event) => {
      onPointerDown?.(event);
      // Focus that comes from a tap or click shows no ring (mobile Safari draws the
      // focus-visible ring after a tap, which looked like a stray color on the tab).
      event.currentTarget.dataset.pointer = "";
    }}
    onKeyDown={(event) => {
      onKeyDown?.(event);
      delete event.currentTarget.dataset.pointer;
    }}
    onBlur={(event) => {
      onBlur?.(event);
      delete event.currentTarget.dataset.pointer;
    }}
    onFocus={(event) => {
      onFocus?.(event);
      // Keyboard and tap focus both keep the active tab visible on narrow screens
      event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
    }}
    className={cn(
      "group/tabs-trigger relative inline-flex min-h-11 min-w-fit flex-1 shrink-0 snap-start items-center justify-center gap-2 cursor-[var(--orbit-cursor,pointer)]",
      "whitespace-nowrap px-4 text-sm font-medium transition-colors duration-200",
      "text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
      // Keyboard focus ring drawn inside the tab, so it never covers the track's padding
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]",
      // On the filled pill the ring takes the text colour, or it would be blue on blue
      "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:focus-visible:ring-[var(--orbit-primary-foreground)]",
      "data-[pointer]:focus-visible:!ring-0 [-webkit-tap-highlight-color:transparent]",
      // Base UI marks a disabled tab with data-disabled, not the disabled attribute
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      "md:min-h-9 md:flex-none",
      "[&_svg]:size-4 [&_svg]:shrink-0",
      // sm: 26px pill (32px with the track) or 32px text tab, smaller text, tighter padding.
      // The same height on phones too: it is meant for small secondary switches.
      "group-data-[size=sm]/tabs-list:min-h-[26px] group-data-[size=sm]/tabs-list:gap-1.5 group-data-[size=sm]/tabs-list:px-3",
      "group-data-[size=sm]/tabs-list:text-xs group-data-[size=sm]/tabs-list:[&_svg]:size-3.5",
      "group-data-[size=sm]/tabs-list:group-data-[variant=underline]/tabs-list:min-h-8",
      "z-10 data-[active]:font-semibold data-[active]:text-[var(--orbit-foreground)]",
      "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:text-[var(--orbit-primary-foreground)]",
      // segmented
      "group-data-[variant=segmented]/tabs-list:rounded-[var(--orbit-control-radius,var(--orbit-radius))]",
      // Before the sliding indicator is placed, the active tab draws its own pill or line
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:bg-[var(--orbit-primary)]",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:[background-image:linear-gradient(to_bottom,color-mix(in_srgb,var(--orbit-highlight)_22%,transparent),transparent_50%,color-mix(in_srgb,var(--orbit-highlight)_14%,transparent))]",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:shadow-[0_0_0_1px_color-mix(in_srgb,var(--orbit-gradient-shadow)_30%,var(--orbit-primary)),0_2px_8px_-2px_color-mix(in_srgb,var(--orbit-primary)_45%,transparent)]",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:[--orbit-btn-shine-inset:max(12%,min(var(--orbit-control-radius,var(--orbit-radius)),1.25rem))]",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:pointer-events-none group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:absolute group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:inset-x-[var(--orbit-btn-shine-inset)] group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:inset-y-0",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:bg-[linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_60%,transparent),transparent),linear-gradient(to_right,transparent,color-mix(in_srgb,var(--orbit-highlight)_calc(60%*var(--orbit-button-sheen-bottom,0.7)),transparent),transparent)]",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:bg-[length:100%_1px] group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:bg-[position:top,bottom] group-data-[static=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:data-[active]:after:bg-no-repeat",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=surface]/tabs-list:data-[active]:bg-[var(--orbit-popover)]",
      "group-data-[static=segmented]/tabs-list:group-data-[accent=surface]/tabs-list:data-[active]:shadow-[0_0_0_1px_color-mix(in_srgb,var(--orbit-foreground)_22%,var(--orbit-border)),0_2px_10px_-3px_color-mix(in_srgb,var(--orbit-shadow,#000)_28%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
      "group-data-[static=underline]/tabs-list:data-[active]:after:absolute group-data-[static=underline]/tabs-list:data-[active]:after:inset-x-3",
      "group-data-[static=underline]/tabs-list:data-[active]:after:bottom-0 group-data-[static=underline]/tabs-list:data-[active]:after:h-0.5",
      "group-data-[static=underline]/tabs-list:data-[active]:after:rounded-full group-data-[static=underline]/tabs-list:data-[active]:after:bg-gradient-to-r",
      "group-data-[static=underline]/tabs-list:data-[active]:after:from-[var(--orbit-gradient-highlight)]",
      "group-data-[static=underline]/tabs-list:data-[active]:after:to-[var(--orbit-gradient)]",
      className
    )}
    {...props}
  >
    <ReserveBoldWidth>{children}</ReserveBoldWidth>
  </TabsPrimitive.Tab>
  )
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsCountProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** The largest number shown as it is: above it the pill reads "99+". Default: 99 */
  max?: number;
  /** Words screen readers get after the number: label="unpaid orders" reads "128 unpaid orders". */
  label?: string;
}

/**
 * How many items wait behind a tab, in a small pill after its label. Screen readers get
 * the full number, also where the pill shows "99+". Renders nothing without children.
 */
const TabsCount = React.forwardRef<HTMLSpanElement, TabsCountProps>(
  ({ className, max = 99, label, children, ...props }, ref) => {
    if (children == null || typeof children === "boolean") return null;
    const isText = typeof children === "number" || typeof children === "string";
    const shown = typeof children === "number" && children > max ? `${max}+` : children;
    return (
      <span
        ref={ref}
        data-slot="tabs-count"
        className={cn(
          "inline-flex h-5 min-w-5 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-1.5",
          "text-xs font-semibold leading-none tabular-nums transition-colors duration-200",
          "group-data-[size=sm]/tabs-list:h-4 group-data-[size=sm]/tabs-list:min-w-4 group-data-[size=sm]/tabs-list:px-[5px] group-data-[size=sm]/tabs-list:text-[11px]",
          "bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] text-[color-mix(in_srgb,var(--orbit-muted-foreground)_75%,var(--orbit-foreground))]",
          // Active: a soft brand tint...
          "group-data-[active]/tabs-trigger:bg-[color-mix(in_srgb,var(--orbit-primary)_10%,transparent)] [.dark_&]:group-data-[active]/tabs-trigger:bg-[color-mix(in_srgb,var(--orbit-primary)_16%,transparent)]",
          "group-data-[active]/tabs-trigger:text-[color-mix(in_srgb,var(--orbit-primary)_75%,var(--orbit-foreground))]",
          // ...and on the pill filled with the primary colour, white with dark brand text in both themes
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:group-data-[active]/tabs-trigger:bg-white",
          "group-data-[variant=segmented]/tabs-list:group-data-[accent=primary]/tabs-list:group-data-[active]/tabs-trigger:text-[color-mix(in_srgb,var(--orbit-primary)_55%,black)]",
          className
        )}
        {...props}
      >
        {isText ? (
          <>
            <span aria-hidden>{shown}</span>
            <span className="sr-only">{`, ${children}${label ? ` ${label}` : ""}`}</span>
          </>
        ) : (
          <>
            {children}
            {label && <span className="sr-only">{` ${label}`}</span>}
          </>
        )}
      </span>
    );
  }
);
TabsCount.displayName = "TabsCount";

const TabsContent = React.forwardRef<HTMLDivElement, WithClassName<TabsPrimitive.Panel.Props>>(
  ({ className, ...props }, ref) => (
  <TabsPrimitive.Panel
    ref={ref}
    data-slot="tabs-content"
    className={cn(
      "mt-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] rounded-[var(--orbit-radius)]",
      className
    )}
    {...props}
  />
  )
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsCount, TabsContent, tabsListVariants };
