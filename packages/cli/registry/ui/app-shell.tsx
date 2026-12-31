"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useRender } from "@base-ui/react/use-render";
import { ChevronRight, Menu, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsiblePanel } from "./collapsible";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./popover";
import { Skeleton } from "./skeleton";
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "./tooltip";

/**
 * glass-orbit AppShell
 *
 * The frame of a dashboard: a sidebar, a top bar and the page.
 *
 * <AppShell>
 *   <Sidebar>
 *     <SidebarHeader>Toko</SidebarHeader>
 *     <SidebarContent>
 *       <SidebarGroup>
 *         <SidebarGroupLabel>Jualan</SidebarGroupLabel>
 *         <SidebarItem active icon={<House />} render={<a href="/" />}>Ringkasan</SidebarItem>
 *         <SidebarItem icon={<Package />} render={<a href="/produk" />}>Produk</SidebarItem>
 *       </SidebarGroup>
 *     </SidebarContent>
 *     <SidebarFooter><SidebarCollapseButton /></SidebarFooter>
 *   </Sidebar>
 *   <AppShellBody>
 *     <AppShellHeader>
 *       <SidebarTrigger />
 *       <h1>Ringkasan</h1>
 *     </AppShellHeader>
 *     <AppShellMain>...</AppShellMain>
 *     <BottomNavigationSpacer />
 *     <BottomNavigation>...</BottomNavigation>
 *   </AppShellBody>
 * </AppShell>
 *
 * Mobile first. On phones the sidebar is a drawer from the left, opened from the
 * top bar with SidebarTrigger; it closes when someone picks an item, taps outside
 * or presses Escape, and focus goes back to the trigger.
 * Pair it with BottomNavigation for the 3 to 5 places people go most, and a
 * BottomNavigationSpacer so the end of the page scrolls clear of the bar.
 * From the md breakpoint (768px) up the sidebar is a fixed rail of 248px that
 * SidebarCollapseButton folds to 76px (icons only, with the label kept for screen
 * readers and as a tooltip). The drawer and the rail share the same children.
 *
 * `defaultCollapsed`, or `collapsed` with `onCollapsedChange` to keep it yourself
 * (for example in localStorage). `open` and `onOpenChange` control the phone drawer.
 * Items render a <button> unless you pass `render` (a link, or your router's Link);
 * `active` marks the current page (aria-current="page"). The top bar keeps clear of
 * the notch (--orbit-safe-top) and the drawer of the home indicator. Motion uses the
 * sheet duration and easing and stops with reduced motion. glass={false} on
 * AppShell (or data-orbit-glass="off" on a parent) gives solid surfaces.
 *
 * On Sidebar, `variant` is "sidebar" (default), "floating" or "inset", `side` is "left"
 * (default) or "right", and Ctrl+B (Cmd+B on a Mac) folds it; shortcut={false} turns that off.
 * The floating sidebar and the inset page are cards: no drop shadow unless --orbit-card-shadow is set.
 *
 * More parts, each optional:
 *
 * <SidebarSub defaultOpen>
 *   <SidebarSubTrigger icon={<Package />}>Products</SidebarSubTrigger>
 *   <SidebarSubContent>
 *     <SidebarSubItem active render={<a href="/products" />}>All products</SidebarSubItem>
 *   </SidebarSubContent>
 * </SidebarSub>
 *
 * <SidebarItemRow>
 *   <SidebarItem icon={<ShoppingBag />}>Orders</SidebarItem>
 *   <SidebarItemAction aria-label="New order"><Plus /></SidebarItemAction>
 * </SidebarItemRow>
 *
 * <SidebarGroupAction aria-label="New project"><Plus /></SidebarGroupAction>  after a SidebarGroupLabel
 * <SidebarItemSkeleton />  while the menu loads
 * <SidebarRail />  last in Sidebar: the edge folds it with a click (desktop)
 *
 * @see https://orbit.bintangyoga.dev/docs/components/app-shell
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** True from 768px up. The first paint (and the server) is the phone form. */
function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  );
}

// Class names written out in full, so Tailwind finds them.
const GLASS_SURFACE = [
  "bg-[color-mix(in_srgb,var(--orbit-card)_72%,transparent)] backdrop-blur-xl backdrop-saturate-150",
  "[[data-orbit-glass=off]_&]:bg-[var(--orbit-card)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
].join(" ");

const MOTION = [
  "duration-[var(--orbit-duration-sheet,320ms)] ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
  "motion-reduce:transition-none",
].join(" ");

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
      // The first one on screen: an active item in a closed submenu has no size
      const active = Array.from(container.querySelectorAll<HTMLElement>(target)).find((el) => el.getClientRects().length > 0);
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
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => measure(false));
    // The groups too: a submenu that opens moves the items below it
    const watch = () => [container, ...Array.from(container.children)].forEach((el) => resize?.observe(el));
    const mutations = new MutationObserver(() => {
      watch();
      measure(true);
    });
    mutations.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-active", "hidden"] });
    watch();
    return () => {
      mutations.disconnect();
      resize?.disconnect();
    };
  }, [target]);
  return { ref, box };
}

function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const r of refs) {
      if (typeof r === "function") r(node);
      else if (r) (r as React.MutableRefObject<T | null>).current = node;
    }
  };
}

// ── Context ──
interface AppShellContextValue {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  isDesktop: boolean;
  drawerId: string;
  glass: boolean;
}

const AppShellContext = React.createContext<AppShellContextValue | null>(null);

type SidebarSide = "left" | "right";

interface SidebarPlace {
  /** The desktop rail, the phone drawer, or the panel a submenu opens beside the folded rail. */
  place: "rail" | "drawer" | "flyout";
  collapsed: boolean;
  side: SidebarSide;
  shortcut: string | false;
}

/** Where the sidebar's children are drawn. */
const SidebarPlaceContext = React.createContext<SidebarPlace>({ place: "rail", collapsed: false, side: "left", shortcut: false });

function useAppShell() {
  const ctx = React.useContext(AppShellContext);
  if (!ctx) throw new Error("glass-orbit: Sidebar parts need to be inside <AppShell>.");
  return ctx;
}

/** Read and change the sidebar from anywhere inside AppShell. */
function useSidebar() {
  const { collapsed, setCollapsed, open, setOpen, isDesktop } = useAppShell();
  /** Folds or unfolds the rail; on phones it opens or closes the drawer. */
  const toggle = () => (isDesktop ? setCollapsed(!collapsed) : setOpen(!open));
  return { collapsed, setCollapsed, open, setOpen, isDesktop, toggle };
}

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/** Ctrl+key, or Cmd+key on a Mac, runs `onPress`. */
function useShortcut(key: string | false, onPress: () => void) {
  const latest = React.useRef(onPress);
  React.useEffect(() => {
    latest.current = onPress;
  });
  React.useEffect(() => {
    if (!key) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = isMac() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      if (!mod || event.altKey || event.shiftKey || event.repeat || event.defaultPrevented) return;
      if (event.key.toLowerCase() !== key.toLowerCase()) return;
      // In a rich text editor the same keys make text bold
      if ((event.target as HTMLElement | null)?.isContentEditable) return;
      event.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key]);
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : own;
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [current, set] as const;
}

// ── AppShell ──
export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The rail starts folded to icons (desktop). */
  defaultCollapsed?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** The phone drawer is open. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Glass surfaces (default) or solid. */
  glass?: boolean;
}

const AppShell = React.forwardRef<HTMLDivElement, AppShellProps>(
  (
    {
      className,
      defaultCollapsed = false,
      collapsed: collapsedProp,
      onCollapsedChange,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      glass = true,
      ...props
    },
    ref
  ) => {
    const isDesktop = useIsDesktop();
    const [collapsed, setCollapsed] = useControllable(collapsedProp, defaultCollapsed, onCollapsedChange);
    const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
    const drawerId = React.useId();

    // The drawer is a phone thing: close it when the screen grows past 768px.
    React.useEffect(() => {
      if (isDesktop && open) setOpen(false);
    }, [isDesktop, open, setOpen]);

    const value = React.useMemo(
      () => ({ collapsed, setCollapsed, open, setOpen, isDesktop, drawerId, glass }),
      [collapsed, setCollapsed, open, setOpen, isDesktop, drawerId, glass]
    );

    return (
      <AppShellContext.Provider value={value}>
        <div
          ref={ref}
          data-slot="app-shell"
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(
            "flex min-h-[var(--orbit-viewport-height,100dvh)] w-full bg-[var(--orbit-background)] text-[var(--orbit-foreground)]",
            // Inset: a slightly darker page, so the content reads as a card on it
            "md:[&:has([data-slot=sidebar][data-variant=inset])]:bg-[var(--orbit-sidebar-inset,color-mix(in_srgb,var(--orbit-foreground)_4%,var(--orbit-background)))]",
            "[.dark_&]:md:[&:has([data-slot=sidebar][data-variant=inset])]:bg-[var(--orbit-sidebar-inset,color-mix(in_srgb,#000_50%,var(--orbit-background)))]",
            className
          )}
          {...props}
        />
      </AppShellContext.Provider>
    );
  }
);
AppShell.displayName = "AppShell";

// ── Sidebar ──
export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  /** Accessible name of the navigation. Default "Main". */
  "aria-label"?: string;
  /** Label of the drawer's close button. Default "Close menu". */
  closeLabel?: string;
  /** Desktop look: flush with the page (default), a floating card, or "inset", where the content is the card. */
  variant?: "sidebar" | "floating" | "inset";
  /** Which edge it sits on; the phone drawer comes from the same edge. Default "left". */
  side?: SidebarSide;
  /** Folds the rail with Ctrl or Cmd and this key; opens the drawer on phones. Default "b", false turns it off. */
  shortcut?: string | false;
}

const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  (
    {
      className,
      children,
      "aria-label": label = "Main",
      closeLabel = "Close menu",
      variant = "sidebar",
      side = "left",
      shortcut = "b",
      ...props
    },
    ref
  ) => {
    const { collapsed, open, setOpen, drawerId, glass } = useAppShell();
    const { toggle } = useSidebar();
    useShortcut(shortcut, toggle);
    const right = side === "right";
    const railPlace = React.useMemo<SidebarPlace>(() => ({ place: "rail", collapsed, side, shortcut }), [collapsed, side, shortcut]);
    const drawerPlace = React.useMemo<SidebarPlace>(() => ({ place: "drawer", collapsed: false, side, shortcut }), [side, shortcut]);
    return (
      <>
        {/* Desktop rail (hidden on phones with CSS, so the first paint never jumps) */}
        <aside
          ref={ref}
          data-slot="sidebar"
          data-collapsed={collapsed ? "true" : "false"}
          data-variant={variant}
          data-side={side}
          className={cn(
            "group/sidebar sticky top-0 z-30 hidden h-[var(--orbit-viewport-height,100dvh)] shrink-0 flex-col md:flex",
            "transition-[width]",
            // Floating: 10px of room around the card
            variant === "floating"
              ? "w-[268px] p-2.5 data-[collapsed=true]:w-[96px]"
              : "w-[248px] data-[collapsed=true]:w-[76px]",
            MOTION,
            variant === "sidebar" && [right ? "border-l" : "border-r", "border-[var(--orbit-border)]", GLASS_SURFACE],
            right && "order-last",
            variant !== "floating" &&
              (right
                ? "pr-[var(--orbit-safe-right,env(safe-area-inset-right,0px))]"
                : "pl-[var(--orbit-safe-left,env(safe-area-inset-left,0px))]"),
            className
          )}
          {...props}
        >
          <nav
            aria-label={label}
            className={cn(
              "flex min-h-0 flex-1 flex-col",
              variant === "floating" && [
                "relative rounded-[calc(var(--orbit-radius)*1.75)] border border-[var(--orbit-border)]",
                "shadow-[0_8px_24px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_calc(var(--orbit-card-shadow,0%)*1.2),transparent)]",
                GLASS_SURFACE,
              ]
            )}
          >
            <SidebarPlaceContext.Provider value={railPlace}>{children}</SidebarPlaceContext.Provider>
          </nav>
        </aside>

        {/* Phone drawer */}
        <DialogPrimitive.Root open={open} onOpenChange={(next) => setOpen(next)}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Backdrop
              data-slot="sidebar-overlay"
              className="orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.50))] backdrop-blur-[4px] md:hidden"
            />
            <DialogPrimitive.Popup
              id={drawerId}
              aria-label={label}
              data-slot="sidebar-drawer"
              // The drawer is drawn in <body>, outside AppShell, so it carries the mark itself
              data-orbit-glass={glass ? undefined : "off"}
              data-side={side}
              className={cn(
                "group/sidebar fixed inset-y-0 z-50 flex w-[min(85vw,320px)] flex-col border-[var(--orbit-border)] md:hidden",
                right
                  ? "right-0 rounded-l-[calc(var(--orbit-radius)*1.5)] border-l"
                  : "left-0 rounded-r-[calc(var(--orbit-radius)*1.5)] border-r",
                "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.94)*100%),transparent)] backdrop-blur-2xl backdrop-saturate-150",
                "data-[orbit-glass=off]:bg-[var(--orbit-popover)] data-[orbit-glass=off]:backdrop-blur-none",
                "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
                "pt-[var(--orbit-safe-top,env(safe-area-inset-top,0px))] pb-[var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px))]",
                "transition-transform",
                right
                  ? [
                      "shadow-[-8px_0_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent)]",
                      "pr-[var(--orbit-safe-right,env(safe-area-inset-right,0px))]",
                      "data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
                    ]
                  : [
                      "shadow-[8px_0_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent)]",
                      "pl-[var(--orbit-safe-left,env(safe-area-inset-left,0px))]",
                      "data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
                    ],
                MOTION,
                "focus:outline-none"
              )}
            >
              <DialogPrimitive.Close
                aria-label={closeLabel}
                className={cn(
                  "absolute right-2 top-[calc(var(--orbit-safe-top,env(safe-area-inset-top,0px))+0.5rem)] z-10",
                  "flex size-11 items-center justify-center rounded-full text-[var(--orbit-muted-foreground)]",
                  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
                )}
              >
                <X aria-hidden className="size-5" />
              </DialogPrimitive.Close>
              <nav aria-label={label} className="flex min-h-0 flex-1 flex-col">
                <SidebarPlaceContext.Provider value={drawerPlace}>{children}</SidebarPlaceContext.Provider>
              </nav>
            </DialogPrimitive.Popup>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      </>
    );
  }
);
Sidebar.displayName = "Sidebar";

const SidebarHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const { place } = React.useContext(SidebarPlaceContext);
    return (
      <div
        ref={ref}
        data-slot="sidebar-header"
        className={cn(
          "flex min-h-14 shrink-0 items-center gap-2 px-4 font-semibold",
          // Room for the drawer's close button
          place === "drawer" && "pr-14",
          "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-2",
          className
        )}
        {...props}
      />
    );
  }
);
SidebarHeader.displayName = "SidebarHeader";

const ACTIVE_ITEM = ["item", "sub-trigger", "sub-item"].map((slot) => `[data-slot="sidebar-${slot}"][data-active="true"]`).join(",");

const SidebarContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, forwardedRef) => {
    const { ref, box } = useSlidingIndicator<HTMLDivElement>(ACTIVE_ITEM);
    return (
      <div
        ref={mergeRefs(ref, forwardedRef)}
        data-slot="sidebar-content"
        className={cn(
          "relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-3 py-2",
          // The sliding pill draws the active background, so the active item itself stays clear.
          "[--orbit-sidebar-active-bg:transparent]",
          className
        )}
        {...props}
      >
        {box && (
          <span
            aria-hidden
            data-slot="sidebar-indicator"
            data-animate={box.animate ? "true" : undefined}
            className={cn(
              "pointer-events-none absolute left-0 top-0 rounded-[var(--orbit-radius)]",
              "bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)]",
              "data-[animate=true]:transition-[transform,width,height] data-[animate=true]:duration-[var(--orbit-duration-sheet,320ms)]",
              "data-[animate=true]:ease-[var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))] motion-reduce:transition-none"
            )}
            style={{ width: box.width, height: box.height, transform: `translate(${box.left}px, ${box.top}px)` }}
          />
        )}
        {children}
      </div>
    );
  }
);
SidebarContent.displayName = "SidebarContent";

const SidebarFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="sidebar-footer"
      className={cn("flex shrink-0 flex-col gap-1 border-t border-[var(--orbit-border)] p-3", className)}
      {...props}
    />
  )
);
SidebarFooter.displayName = "SidebarFooter";

/** The id that a SidebarGroupLabel takes, so its group is named by it. */
const SidebarGroupContext = React.createContext<string | undefined>(undefined);

const SidebarGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const labelId = React.useId();
    return (
      <SidebarGroupContext.Provider value={labelId}>
        <div
          ref={ref}
          role="group"
          // Your own aria-label wins; without a SidebarGroupLabel the reference is ignored
          aria-labelledby={props["aria-label"] ? undefined : labelId}
          data-slot="sidebar-group"
          className={cn(
            "relative flex flex-col gap-0.5",
            // Phones: with a SidebarGroupAction the label is as tall as its 44px button
            "max-md:[&:has(>[data-slot=sidebar-group-action])>[data-slot=sidebar-group-label]]:flex max-md:[&:has(>[data-slot=sidebar-group-action])>[data-slot=sidebar-group-label]]:min-h-11 max-md:[&:has(>[data-slot=sidebar-group-action])>[data-slot=sidebar-group-label]]:items-center max-md:[&:has(>[data-slot=sidebar-group-action])>[data-slot=sidebar-group-label]]:py-0",
            "[&:has(>[data-slot=sidebar-group-action])>[data-slot=sidebar-group-label]]:pr-11",
            className
          )}
          {...props}
        />
      </SidebarGroupContext.Provider>
    );
  }
);
SidebarGroup.displayName = "SidebarGroup";

const SidebarGroupLabel = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const id = React.useContext(SidebarGroupContext);
    return (
      <div
        ref={ref}
        id={id}
        data-slot="sidebar-group-label"
        className={cn(
          "px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-[var(--orbit-muted-foreground)]",
          // Folded rail: no room for words, screen readers still hear the group
          "group-data-[collapsed=true]/sidebar:sr-only",
          className
        )}
        {...props}
      />
    );
  }
);
SidebarGroupLabel.displayName = "SidebarGroupLabel";

const smallAction = cn(
  "absolute z-[1] inline-flex items-center justify-center rounded-[calc(var(--orbit-radius)*0.75)] size-11",
  "text-[var(--orbit-muted-foreground)] outline-none transition-[background-color,color,opacity] duration-[var(--orbit-duration-press,200ms)]",
  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] hover:text-[var(--orbit-foreground)]",
  "data-[popup-open]:bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] data-[popup-open]:text-[var(--orbit-foreground)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] motion-reduce:transition-none",
  // Folded rail: icons only
  "group-data-[collapsed=true]/sidebar:hidden"
);

export type SidebarGroupActionProps = WithClassName<useRender.ComponentProps<"button">>;

/** A button at the end of a group's label, e.g. to add a project. Give it an aria-label. */
const SidebarGroupAction = React.forwardRef<HTMLButtonElement, SidebarGroupActionProps>(
  ({ className, render, ...props }, ref) =>
    useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        "data-slot": "sidebar-group-action",
        type: render ? undefined : "button",
        className: cn(smallAction, "right-0 top-0 md:right-1.5 md:top-0.5 md:size-7 [&_svg]:size-[18px] md:[&_svg]:size-4", className),
        ...props,
      },
    })
);
SidebarGroupAction.displayName = "SidebarGroupAction";

/** The look of a row in the menu, shared by SidebarItem, SidebarSubTrigger and SidebarSubItem. */
const itemClass = cn(
  "relative flex w-full min-h-11 items-center gap-3 rounded-[var(--orbit-radius)] px-3 text-left text-[15px] font-medium md:text-sm",
  "text-[var(--orbit-muted-foreground)] no-underline outline-none",
  "transition-[background-color,color] duration-[var(--orbit-duration-press,200ms)]",
  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  "data-[active=true]:bg-[var(--orbit-sidebar-active-bg,color-mix(in_srgb,var(--orbit-primary)_12%,transparent))] data-[active=true]:text-[var(--orbit-primary)]"
);

// SidebarItem and SidebarSubTrigger: the rows that stay, as icons, in the folded rail
const topItemClass = cn(
  itemClass,
  "md:min-h-10 [&_svg]:size-5 [&_svg]:shrink-0",
  "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0"
);

function ItemInside({ icon, badge, children }: { icon?: React.ReactNode; badge?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <>
      {icon != null && (
        <span aria-hidden data-slot="sidebar-item-icon" className="flex shrink-0 items-center justify-center">
          {icon}
        </span>
      )}
      <span data-slot="sidebar-item-label" className="min-w-0 flex-1 truncate group-data-[collapsed=true]/sidebar:sr-only">
        {children}
      </span>
      {badge != null && (
        <span
          data-slot="sidebar-item-badge"
          className={cn(
            "ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums",
            "bg-[var(--orbit-primary)] text-[var(--orbit-primary-foreground)]",
            "group-data-[collapsed=true]/sidebar:absolute group-data-[collapsed=true]/sidebar:right-2 group-data-[collapsed=true]/sidebar:top-1"
          )}
        >
          {badge}
        </span>
      )}
    </>
  );
}

export interface SidebarItemProps extends WithClassName<useRender.ComponentProps<"button">> {
  /** The current page (aria-current="page"). */
  active?: boolean;
  icon?: React.ReactNode;
  /** A count or a dot at the end, e.g. new orders. */
  badge?: React.ReactNode;
}

const SidebarItem = React.forwardRef<HTMLButtonElement, SidebarItemProps>(
  ({ className, active = false, icon, badge, render, children, onClick, ...props }, ref) => {
    const { setOpen } = useAppShell();
    const { place, collapsed } = React.useContext(SidebarPlaceContext);
    const label = typeof children === "string" ? children : undefined;
    return useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        "data-slot": "sidebar-item",
        "data-active": active ? "true" : undefined,
        "aria-current": active ? "page" : undefined,
        type: render ? undefined : "button",
        title: collapsed ? label : undefined,
        onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          // Picking a place on a phone closes the drawer
          if (place === "drawer" && !event.defaultPrevented) setOpen(false);
        },
        className: cn(topItemClass, className),
        children: (
          <ItemInside icon={icon} badge={badge}>
            {children}
          </ItemInside>
        ),
        ...props,
      },
    });
  }
);
SidebarItem.displayName = "SidebarItem";

// ── Action at the end of an item ──
/** Holds a SidebarItem (or SidebarSubTrigger) and the SidebarItemAction beside it. */
const SidebarItemRow = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => {
  const { collapsed } = React.useContext(SidebarPlaceContext);
  return (
    <div
      ref={ref}
      data-slot="sidebar-item-row"
      className={cn(
        "group/sidebar-row relative",
        // Room for the action, and the item stays lit while the pointer is on it
        !collapsed && "[&>button:first-child]:pr-12 [&>a:first-child]:pr-12 md:[&>button:first-child]:pr-10 md:[&>a:first-child]:pr-10",
        "[&:hover>:first-child:not([data-active=true])]:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
        className
      )}
      {...props}
    />
  );
});
SidebarItemRow.displayName = "SidebarItemRow";

export interface SidebarItemActionProps extends WithClassName<useRender.ComponentProps<"button">> {
  /** With a mouse, show it only while the row is hovered or focused. Touch screens always show it. */
  showOnHover?: boolean;
}

/** A second button on a row, e.g. the trigger of a DropdownMenu. Give it an aria-label. */
const SidebarItemAction = React.forwardRef<HTMLButtonElement, SidebarItemActionProps>(
  ({ className, render, showOnHover = false, ...props }, ref) =>
    useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        "data-slot": "sidebar-item-action",
        type: render ? undefined : "button",
        className: cn(
          smallAction,
          "right-0 top-0 md:right-1 md:top-1 md:size-8 [&_svg]:size-[18px]",
          showOnHover && [
            "[@media(hover:hover)]:opacity-0 group-hover/sidebar-row:opacity-100 group-focus-within/sidebar-row:opacity-100",
            "data-[popup-open]:opacity-100",
          ],
          className
        ),
        ...props,
      },
    })
);
SidebarItemAction.displayName = "SidebarItemAction";

// ── Loading ──
export interface SidebarItemSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A square where the icon will be. Default true. */
  icon?: boolean;
  /** Width of the label, e.g. "60%". Without it the rows differ a little by themselves. */
  labelWidth?: string;
}

/** The place of a SidebarItem that is still loading. Mark the group with aria-busy. */
const SidebarItemSkeleton = React.forwardRef<HTMLDivElement, SidebarItemSkeletonProps>(
  ({ className, icon = true, labelWidth, ...props }, ref) => {
    const { collapsed, place } = React.useContext(SidebarPlaceContext);
    const { glass } = useAppShell();
    const folded = place === "rail" && collapsed;
    return (
      <div
        ref={ref}
        aria-hidden
        data-slot="sidebar-item-skeleton"
        className={cn("group/skeleton flex min-h-11 items-center gap-3 px-3 md:min-h-10", folded && "justify-center px-0", className)}
        {...props}
      >
        {(icon || folded) && <Skeleton glass={glass} className="size-5 rounded-md" />}
        {!folded && (
          <Skeleton
            glass={glass}
            className="h-3 w-[56%] rounded-md group-[:nth-child(3n)]/skeleton:w-[44%] group-[:nth-child(3n+1)]/skeleton:w-[68%]"
            style={labelWidth ? { width: labelWidth } : undefined}
          />
        )}
      </div>
    );
  }
);
SidebarItemSkeleton.displayName = "SidebarItemSkeleton";

// ── Submenu ──
interface SidebarSubContextValue {
  open: boolean;
  toggle: () => void;
  /** In the folded rail the submenu opens in a panel beside the icon instead. */
  folded: boolean;
  title: string;
  closeFlyout: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  triggerId: string;
  panelId: string;
  /** One of its items is the current page. */
  current: boolean;
  addCurrent: () => () => void;
}

const SidebarSubContext = React.createContext<SidebarSubContextValue | null>(null);

function useSidebarSub() {
  const ctx = React.useContext(SidebarSubContext);
  if (!ctx) throw new Error("glass-orbit: SidebarSub parts need to be inside <SidebarSub>.");
  return ctx;
}

export interface SidebarSubProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Start open, for example when the current page is inside it. */
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** An item with items under it. In the folded rail they open in a panel beside the icon. */
const SidebarSub = React.forwardRef<HTMLDivElement, SidebarSubProps>(
  ({ className, defaultOpen = false, open: openProp, onOpenChange, ...props }, ref) => {
    const { place, collapsed } = React.useContext(SidebarPlaceContext);
    const folded = place === "rail" && collapsed;
    const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
    const [flyout, setFlyout] = React.useState(false);
    // Unfolding ends the panel, so it doesn't come back at the next fold
    if (flyout && !folded) setFlyout(false);
    const [title, setTitle] = React.useState("");
    const [currentCount, setCurrentCount] = React.useState(0);
    const triggerRef = React.useRef<HTMLButtonElement | null>(null);
    const triggerId = React.useId();
    const panelId = React.useId();

    const addCurrent = React.useCallback(() => {
      setCurrentCount((n) => n + 1);
      return () => setCurrentCount((n) => n - 1);
    }, []);

    const value = React.useMemo<SidebarSubContextValue>(
      () => ({
        open,
        toggle: () => setOpen(!open),
        folded,
        title,
        closeFlyout: () => setFlyout(false),
        triggerRef,
        triggerId,
        panelId,
        current: currentCount > 0,
        addCurrent,
      }),
      [open, setOpen, folded, title, triggerId, panelId, currentCount, addCurrent]
    );

    return (
      <SidebarSubContext.Provider value={value}>
        <Popover
          open={folded && flyout}
          onOpenChange={(next) => {
            setTitle(triggerRef.current?.querySelector('[data-slot="sidebar-item-label"]')?.textContent ?? "");
            setFlyout(next);
          }}
        >
          <Collapsible
            ref={ref}
            data-slot="sidebar-sub"
            open={open && !folded}
            className={className}
            {...props}
          />
        </Popover>
      </SidebarSubContext.Provider>
    );
  }
);
SidebarSub.displayName = "SidebarSub";

export interface SidebarSubTriggerProps extends WithClassName<React.ButtonHTMLAttributes<HTMLButtonElement>> {
  icon?: React.ReactNode;
  badge?: React.ReactNode;
}

const SidebarSubTrigger = React.forwardRef<HTMLButtonElement, SidebarSubTriggerProps>(
  ({ className, icon, badge, children, onClick, ...props }, ref) => {
    const { open, toggle, folded, triggerRef, triggerId, panelId, current } = useSidebarSub();
    const label = typeof children === "string" ? children : undefined;
    const mergedRef = React.useMemo(() => mergeRefs(triggerRef, ref), [triggerRef, ref]);
    return (
      <PopoverTrigger
        ref={mergedRef}
        id={triggerId}
        data-slot="sidebar-sub-trigger"
        // Closed or folded, it stands in for the current page inside it
        data-active={current && (folded || !open) ? "true" : undefined}
        title={folded ? label : undefined}
        onClick={(event) => {
          onClick?.(event);
          if (folded && !event.defaultPrevented) return;
          event.preventBaseUIHandler();
          if (!event.defaultPrevented) toggle();
        }}
        className={cn(topItemClass, open && !folded && "text-[var(--orbit-foreground)]", className)}
        {...(folded ? null : { "aria-expanded": open, "aria-controls": panelId, "aria-haspopup": undefined })}
        {...props}
      >
        <ItemInside icon={icon} badge={badge}>
          {children}
        </ItemInside>
        <ChevronRight
          aria-hidden
          data-slot="sidebar-sub-chevron"
          className={cn(
            "!size-4 text-[var(--orbit-muted-foreground)] transition-transform group-data-[collapsed=true]/sidebar:hidden",
            MOTION,
            open && "rotate-90"
          )}
        />
      </PopoverTrigger>
    );
  }
);
SidebarSubTrigger.displayName = "SidebarSubTrigger";

const SidebarSubContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { folded, title, triggerId, panelId } = useSidebarSub();
    const { glass } = useAppShell();
    const place = React.useContext(SidebarPlaceContext);
    const flyout = React.useMemo<SidebarPlace>(() => ({ ...place, place: "flyout", collapsed: false }), [place]);
    return (
      <>
        {/* Kept mounted, so the item knows when the current page is inside it */}
        <CollapsiblePanel
          ref={ref}
          keepMounted
          id={panelId}
          role="group"
          aria-labelledby={triggerId}
          className={cn(
            "relative flex flex-col gap-0.5 pl-8 pt-0.5",
            "before:absolute before:bottom-0 before:left-[21px] before:top-0.5 before:w-px before:bg-[var(--orbit-border)]",
            className
          )}
          {...props}
        >
          {children}
        </CollapsiblePanel>
        {folded && (
          <PopoverContent
            layout="popover"
            variant={glass ? "glass" : "solid"}
            data-orbit-glass={glass ? undefined : "off"}
            data-slot="sidebar-sub-flyout"
            side={place.side === "right" ? "left" : "right"}
            align="start"
            sideOffset={20}
            className="w-48 gap-0.5 p-1"
          >
            <PopoverTitle className="px-3 pb-1 pt-2 text-xs font-medium text-[var(--orbit-muted-foreground)] md:text-xs">{title}</PopoverTitle>
            <SidebarPlaceContext.Provider value={flyout}>{children}</SidebarPlaceContext.Provider>
          </PopoverContent>
        )}
      </>
    );
  }
);
SidebarSubContent.displayName = "SidebarSubContent";

export interface SidebarSubItemProps extends WithClassName<useRender.ComponentProps<"button">> {
  /** The current page (aria-current="page"). */
  active?: boolean;
  badge?: React.ReactNode;
}

const SidebarSubItem = React.forwardRef<HTMLButtonElement, SidebarSubItemProps>(
  ({ className, active = false, badge, render, children, onClick, ...props }, ref) => {
    const { setOpen } = useAppShell();
    const { addCurrent, closeFlyout } = useSidebarSub();
    const { place } = React.useContext(SidebarPlaceContext);
    useIsoLayoutEffect(() => (active ? addCurrent() : undefined), [active, addCurrent]);
    return useRender({
      defaultTagName: "button",
      render,
      ref,
      props: {
        "data-slot": "sidebar-sub-item",
        "data-active": active ? "true" : undefined,
        "aria-current": active ? "page" : undefined,
        type: render ? undefined : "button",
        onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (place === "drawer") setOpen(false);
          if (place === "flyout") closeFlyout();
        },
        className: cn(
          itemClass,
          "md:min-h-9 [&_svg]:size-4 [&_svg]:shrink-0",
          place === "flyout" && "text-[var(--orbit-popover-foreground)]",
          className
        ),
        children: <ItemInside badge={badge}>{children}</ItemInside>,
        ...props,
      },
    });
  }
);
SidebarSubItem.displayName = "SidebarSubItem";

const iconButton = cn(
  "inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--orbit-radius)] md:size-10",
  "text-[var(--orbit-muted-foreground)] outline-none",
  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  "[&_svg]:size-5"
);

export interface SidebarTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Default "Open menu". */
  label?: string;
}

/** Opens the drawer on phones. Hidden from 768px up, where the rail is always there. */
const SidebarTrigger = React.forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  ({ className, label = "Open menu", children, onClick, ...props }, ref) => {
    const { open, setOpen, drawerId } = useAppShell();
    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-trigger"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? drawerId : undefined}
        aria-haspopup="dialog"
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(true);
        }}
        className={cn(iconButton, "-ml-2 md:hidden", className)}
        {...props}
      >
        {children ?? <Menu aria-hidden />}
      </button>
    );
  }
);
SidebarTrigger.displayName = "SidebarTrigger";

export interface SidebarCollapseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Default { collapse: "Collapse sidebar", expand: "Expand sidebar" }. */
  labels?: { collapse: string; expand: string };
}

const COLLAPSE_LABELS = { collapse: "Collapse sidebar", expand: "Expand sidebar" };

/** "⌘B" on a Mac, "Ctrl+B" elsewhere. Drawn only in an open tooltip, so never on the server. */
function ShortcutHint({ shortcut }: { shortcut: string | false }) {
  if (!shortcut) return null;
  const key = shortcut.toUpperCase();
  return <TooltipShortcut>{isMac() ? `⌘${key}` : `Ctrl+${key}`}</TooltipShortcut>;
}

/** What the collapse button and the rail share: the label and the props for the keys. */
function useCollapse(labels: { collapse: string; expand: string }) {
  const { collapsed, setCollapsed } = useAppShell();
  const { shortcut, side, place } = React.useContext(SidebarPlaceContext);
  const label = collapsed ? labels.expand : labels.collapse;
  const keys = shortcut ? `Control+${shortcut.toUpperCase()} Meta+${shortcut.toUpperCase()}` : undefined;
  return { collapsed, setCollapsed, label, keys, shortcut, side, place };
}

/** Folds the desktop rail to icons and back. Not shown in the phone drawer. */
const SidebarCollapseButton = React.forwardRef<HTMLButtonElement, SidebarCollapseButtonProps>(
  ({ className, labels = COLLAPSE_LABELS, onClick, ...props }, ref) => {
    const { collapsed, setCollapsed, label, keys, shortcut, side, place } = useCollapse(labels);
    if (place === "drawer") return null;
    const right = side === "right";
    const Icon = right ? (collapsed ? PanelRightOpen : PanelRightClose) : collapsed ? PanelLeftOpen : PanelLeftClose;
    return (
      <Tooltip>
        <TooltipTrigger
          ref={ref}
          type="button"
          data-slot="sidebar-collapse-button"
          aria-label={label}
          aria-expanded={!collapsed}
          aria-keyshortcuts={keys}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) setCollapsed(!collapsed);
          }}
          className={cn(iconButton, right ? "self-start" : "self-end", "group-data-[collapsed=true]/sidebar:self-center", className)}
          {...props}
        >
          <Icon aria-hidden />
        </TooltipTrigger>
        <TooltipContent side={right ? "left" : "right"}>
          {label} <ShortcutHint shortcut={shortcut} />
        </TooltipContent>
      </Tooltip>
    );
  }
);
SidebarCollapseButton.displayName = "SidebarCollapseButton";

export type SidebarRailProps = SidebarCollapseButtonProps;

/**
 * Makes the sidebar's edge a handle: a line on hover, and a click folds or unfolds it.
 * For the mouse only (the keyboard has SidebarCollapseButton and the shortcut).
 */
const SidebarRail = React.forwardRef<HTMLButtonElement, SidebarRailProps>(
  ({ className, labels = COLLAPSE_LABELS, onClick, ...props }, ref) => {
    const { collapsed, setCollapsed, label, shortcut, side, place } = useCollapse(labels);
    if (place === "drawer") return null;
    const right = side === "right";
    return (
      <Tooltip trackCursorAxis="y" touch="off">
        <TooltipTrigger
          ref={ref}
          type="button"
          tabIndex={-1}
          data-slot="sidebar-rail"
          aria-label={label}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) setCollapsed(!collapsed);
          }}
          className={cn(
            // Mostly outside the edge, so it doesn't cover the menu's scrollbar
            "absolute inset-y-0 w-3 cursor-ew-resize outline-none",
            right ? "-left-2.5" : "-right-2.5",
            "after:absolute after:inset-y-0 after:w-0.5 after:bg-[var(--orbit-primary)] after:opacity-0 after:transition-opacity hover:after:opacity-100 motion-reduce:after:transition-none",
            right ? "after:right-px" : "after:left-px",
            // Clear of the card's round corners
            "group-data-[variant=floating]/sidebar:inset-y-4",
            className
          )}
          {...props}
        />
        <TooltipContent side={right ? "left" : "right"}>
          {label} <ShortcutHint shortcut={shortcut} />
        </TooltipContent>
      </Tooltip>
    );
  }
);
SidebarRail.displayName = "SidebarRail";

// ── Page column ──
const AppShellBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="app-shell-body"
      className={cn(
        "flex min-w-0 flex-1 flex-col",
        // Beside an inset sidebar the page is a card
        "md:[:has([data-slot=sidebar][data-variant=inset])>&]:my-2.5 md:[:has([data-slot=sidebar][data-variant=inset])>&]:rounded-[calc(var(--orbit-radius)*1.75)] md:[:has([data-slot=sidebar][data-variant=inset])>&]:border",
        "md:[:has([data-slot=sidebar][data-variant=inset])>&]:border-[var(--orbit-border)] md:[:has([data-slot=sidebar][data-variant=inset])>&]:bg-[var(--orbit-background)]",
        "md:[:has([data-slot=sidebar][data-variant=inset])>&]:shadow-[0_4px_16px_-8px_color-mix(in_srgb,var(--orbit-shadow,#000)_calc(var(--orbit-card-shadow,0%)*0.8),transparent)]",
        "md:[:has([data-slot=sidebar][data-variant=inset][data-side=left])>&]:mr-2.5 md:[:has([data-slot=sidebar][data-variant=inset][data-side=right])>&]:ml-2.5",
        className
      )}
      {...props}
    />
  )
);
AppShellBody.displayName = "AppShellBody";

const AppShellHeader = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <header
      ref={ref}
      data-slot="app-shell-header"
      className={cn(
        "sticky top-0 z-20 flex shrink-0 items-center gap-2 border-b border-[var(--orbit-border)] px-4 md:gap-3 md:px-6",
        "min-h-[calc(3.5rem+var(--orbit-safe-top,env(safe-area-inset-top,0px)))] pt-[var(--orbit-safe-top,env(safe-area-inset-top,0px))]",
        "pr-[max(1rem,var(--orbit-safe-right,env(safe-area-inset-right,0px)))] md:pr-6",
        GLASS_SURFACE,
        "md:[:has([data-slot=sidebar][data-variant=inset])>*>&]:rounded-t-[inherit]",
        className
      )}
      {...props}
    />
  )
);
AppShellHeader.displayName = "AppShellHeader";

const AppShellMain = React.forwardRef<HTMLElement, React.HTMLAttributes<HTMLElement>>(
  ({ className, ...props }, ref) => (
    <main
      ref={ref}
      data-slot="app-shell-main"
      className={cn("min-w-0 flex-1 px-4 py-4 md:px-6 md:py-6", className)}
      {...props}
    />
  )
);
AppShellMain.displayName = "AppShellMain";

export {
  AppShell,
  AppShellBody,
  AppShellHeader,
  AppShellMain,
  Sidebar,
  SidebarCollapseButton,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarItemAction,
  SidebarItemRow,
  SidebarItemSkeleton,
  SidebarRail,
  SidebarSub,
  SidebarSubContent,
  SidebarSubItem,
  SidebarSubTrigger,
  SidebarTrigger,
  useSidebar,
};
