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

/** The size set on Tabs, read by TabsList when it has no size of its own */
const TabsSizeContext = React.createContext<TabsSize | undefined>(undefined);

const Tabs = React.forwardRef<
  HTMLDivElement,
  WithClassName<TabsPrimitive.Root.Props> & {
    /** "md" (default): 44px tabs on phones, 36px from md up. "sm": a compact 32px control. */
    size?: TabsSize;
  }
>(({ className, size, ...props }, ref) => (
  <TabsSizeContext.Provider value={size}>
    <TabsPrimitive.Root ref={ref} data-slot="tabs" data-size={size} className={className} {...props} />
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
        // p-1.5 leaves a clear gap between the track's edge and the active pill
        segmented: [
          "border border-[var(--orbit-border)]",
          "bg-[color-mix(in_srgb,var(--orbit-muted)_60%,transparent)] backdrop-blur-xl",
          // A recessed track (depth styles)
          "orbit-sunken",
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
      { variant: "segmented", size: "md", className: "rounded-[calc(var(--orbit-radius)+0.375rem)] p-1.5" },
      // sm: a 3px gap around the 24px pill, so the control is 32px tall with its border
      { variant: "segmented", size: "sm", className: "rounded-[calc(var(--orbit-radius)+0.1875rem)] p-[3px]" },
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
  WithClassName<TabsPrimitive.List.Props> & VariantProps<typeof tabsListVariants>
>(({ className, variant = "segmented", size: sizeProp, activateOnFocus = true, children, ...props }, forwardedRef) => {
  const sizeFromTabs = React.useContext(TabsSizeContext);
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
      // Until the indicator is placed (server render, first paint), the active tab
      // paints its own pill or line, so nothing jumps.
      data-indicator={ready ? "ready" : undefined}
      data-static={ready ? undefined : variant}
      className={cn(tabsListVariants({ variant, size }), className)}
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
          "group-data-[variant=segmented]/tabs-list:rounded-[var(--orbit-radius)]",
          "group-data-[variant=segmented]/tabs-list:bg-[color-mix(in_srgb,var(--orbit-popover)_92%,transparent)]",
          "group-data-[variant=segmented]/tabs-list:shadow-[0_0_0_1px_color-mix(in_srgb,var(--orbit-border)_80%,transparent),0_2px_10px_-3px_color-mix(in_srgb,var(--orbit-shadow,#000)_28%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
          // underline: a gradient line along the bottom of the active tab
          "group-data-[variant=underline]/tabs-list:after:absolute group-data-[variant=underline]/tabs-list:after:inset-x-3",
          "group-data-[variant=underline]/tabs-list:after:bottom-0 group-data-[variant=underline]/tabs-list:after:h-0.5",
          "group-data-[variant=underline]/tabs-list:after:rounded-full group-data-[variant=underline]/tabs-list:after:bg-gradient-to-r",
          "group-data-[variant=underline]/tabs-list:after:from-[var(--orbit-gradient-highlight)]",
          "group-data-[variant=underline]/tabs-list:after:to-[var(--orbit-gradient)]",
          // segmented: the pill is 3D like a Button, in the surface colour (depth styles)
          variant === "segmented" &&
            "border orbit-volume [--orbit-volume-base:var(--orbit-popover)] [--orbit-volume-border:var(--orbit-border)] [--orbit-volume-glow:0%]",
          variant === "segmented" && (size === "sm" ? "[font-size:0.5rem]" : "[font-size:0.75rem]")
        )}
      />
      {children}
    </TabsPrimitive.List>
  );
});
TabsList.displayName = "TabsList";

const TabsTrigger = React.forwardRef<HTMLButtonElement, WithClassName<TabsPrimitive.Tab.Props>>(
  ({ className, onFocus, onBlur, onPointerDown, onKeyDown, ...props }, ref) => (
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
      "relative inline-flex min-h-11 min-w-fit flex-1 shrink-0 snap-start items-center justify-center gap-2 cursor-[var(--orbit-cursor,pointer)]",
      "whitespace-nowrap px-4 text-sm font-medium transition-colors duration-200",
      "text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
      // Keyboard focus ring drawn inside the tab, so it never covers the track's padding
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]",
      "data-[pointer]:focus-visible:ring-0 [-webkit-tap-highlight-color:transparent]",
      "disabled:pointer-events-none disabled:opacity-50",
      "md:min-h-9 md:flex-none",
      "[&_svg]:size-4 [&_svg]:shrink-0",
      // sm: 24px pill (32px with the track) or 32px text tab, smaller text, tighter padding.
      // The same height on phones too: it is meant for small secondary switches.
      "group-data-[size=sm]/tabs-list:min-h-6 group-data-[size=sm]/tabs-list:gap-1.5 group-data-[size=sm]/tabs-list:px-3",
      "group-data-[size=sm]/tabs-list:text-xs group-data-[size=sm]/tabs-list:[&_svg]:size-3.5",
      "group-data-[size=sm]/tabs-list:group-data-[variant=underline]/tabs-list:min-h-8",
      "z-10 data-[active]:text-[var(--orbit-foreground)]",
      // segmented
      "group-data-[variant=segmented]/tabs-list:rounded-[var(--orbit-radius)]",
      // Before the sliding indicator is placed, the active tab draws its own pill or line
      "group-data-[static=segmented]/tabs-list:data-[active]:bg-[color-mix(in_srgb,var(--orbit-popover)_92%,transparent)]",
      "group-data-[static=segmented]/tabs-list:data-[active]:shadow-[0_0_0_1px_color-mix(in_srgb,var(--orbit-border)_80%,transparent),0_2px_10px_-3px_color-mix(in_srgb,var(--orbit-shadow,#000)_28%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
      "group-data-[static=underline]/tabs-list:data-[active]:after:absolute group-data-[static=underline]/tabs-list:data-[active]:after:inset-x-3",
      "group-data-[static=underline]/tabs-list:data-[active]:after:bottom-0 group-data-[static=underline]/tabs-list:data-[active]:after:h-0.5",
      "group-data-[static=underline]/tabs-list:data-[active]:after:rounded-full group-data-[static=underline]/tabs-list:data-[active]:after:bg-gradient-to-r",
      "group-data-[static=underline]/tabs-list:data-[active]:after:from-[var(--orbit-gradient-highlight)]",
      "group-data-[static=underline]/tabs-list:data-[active]:after:to-[var(--orbit-gradient)]",
      className
    )}
    {...props}
  />
  )
);
TabsTrigger.displayName = "TabsTrigger";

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

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
