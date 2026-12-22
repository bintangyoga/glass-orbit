"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useRender } from "@base-ui/react/use-render";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";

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

/** Where the sidebar's children are drawn: the desktop rail or the phone drawer. */
const SidebarPlaceContext = React.createContext<{ place: "rail" | "drawer"; collapsed: boolean }>({
  place: "rail",
  collapsed: false,
});

function useAppShell() {
  const ctx = React.useContext(AppShellContext);
  if (!ctx) throw new Error("glass-orbit: Sidebar parts need to be inside <AppShell>.");
  return ctx;
}

/** Read and change the sidebar from anywhere inside AppShell. */
function useSidebar() {
  const { collapsed, setCollapsed, open, setOpen, isDesktop } = useAppShell();
  return { collapsed, setCollapsed, open, setOpen, isDesktop };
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
}

const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  ({ className, children, "aria-label": label = "Main", closeLabel = "Close menu", ...props }, ref) => {
    const { collapsed, open, setOpen, drawerId, glass } = useAppShell();
    return (
      <>
        {/* Desktop rail (hidden on phones with CSS, so the first paint never jumps) */}
        <aside
          ref={ref}
          data-slot="sidebar"
          data-collapsed={collapsed ? "true" : "false"}
          className={cn(
            "group/sidebar sticky top-0 z-30 hidden h-[var(--orbit-viewport-height,100dvh)] shrink-0 flex-col md:flex",
            "w-[248px] data-[collapsed=true]:w-[76px] transition-[width]",
            MOTION,
            "border-r border-[var(--orbit-border)]",
            GLASS_SURFACE,
            "pl-[var(--orbit-safe-left,env(safe-area-inset-left,0px))]",
            className
          )}
          {...props}
        >
          <nav aria-label={label} className="flex min-h-0 flex-1 flex-col">
            <SidebarPlaceContext.Provider value={{ place: "rail", collapsed }}>{children}</SidebarPlaceContext.Provider>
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
              className={cn(
                "group/sidebar fixed inset-y-0 left-0 z-50 flex w-[min(85vw,320px)] flex-col md:hidden",
                "border-r border-[var(--orbit-border)] rounded-r-[calc(var(--orbit-radius)*1.5)]",
                "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.94)*100%),transparent)] backdrop-blur-2xl backdrop-saturate-150",
                "data-[orbit-glass=off]:bg-[var(--orbit-popover)] data-[orbit-glass=off]:backdrop-blur-none",
                "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
                "shadow-[8px_0_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent)]",
                "pt-[var(--orbit-safe-top,env(safe-area-inset-top,0px))] pb-[var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px))] pl-[var(--orbit-safe-left,env(safe-area-inset-left,0px))]",
                "transition-transform data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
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
                <SidebarPlaceContext.Provider value={{ place: "drawer", collapsed: false }}>{children}</SidebarPlaceContext.Provider>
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

const SidebarContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, forwardedRef) => {
    const { ref, box } = useSlidingIndicator<HTMLDivElement>('[data-slot="sidebar-item"][data-active="true"]');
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
          className={cn("flex flex-col gap-0.5", className)}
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
        className: cn(
          "relative flex w-full min-h-11 items-center gap-3 rounded-[var(--orbit-radius)] px-3 text-left text-[15px] font-medium md:min-h-10 md:text-sm",
          "text-[var(--orbit-muted-foreground)] no-underline outline-none",
          "transition-[background-color,color] duration-[var(--orbit-duration-press,200ms)]",
          "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)] hover:text-[var(--orbit-foreground)]",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
          "data-[active=true]:bg-[var(--orbit-sidebar-active-bg,color-mix(in_srgb,var(--orbit-primary)_12%,transparent))] data-[active=true]:text-[var(--orbit-primary)]",
          "group-data-[collapsed=true]/sidebar:justify-center group-data-[collapsed=true]/sidebar:px-0",
          "[&_svg]:size-5 [&_svg]:shrink-0",
          className
        ),
        children: (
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
        ),
        ...props,
      },
    });
  }
);
SidebarItem.displayName = "SidebarItem";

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

/** Folds the desktop rail to icons and back. Not shown in the phone drawer. */
const SidebarCollapseButton = React.forwardRef<HTMLButtonElement, SidebarCollapseButtonProps>(
  ({ className, labels = { collapse: "Collapse sidebar", expand: "Expand sidebar" }, onClick, ...props }, ref) => {
    const { collapsed, setCollapsed } = useAppShell();
    const { place } = React.useContext(SidebarPlaceContext);
    if (place === "drawer") return null;
    const label = collapsed ? labels.expand : labels.collapse;
    return (
      <button
        ref={ref}
        type="button"
        data-slot="sidebar-collapse-button"
        aria-label={label}
        aria-expanded={!collapsed}
        title={label}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setCollapsed(!collapsed);
        }}
        className={cn(iconButton, "self-end group-data-[collapsed=true]/sidebar:self-center", className)}
        {...props}
      >
        {collapsed ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
      </button>
    );
  }
);
SidebarCollapseButton.displayName = "SidebarCollapseButton";

// ── Page column ──
const AppShellBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} data-slot="app-shell-body" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />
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
  SidebarGroupLabel,
  SidebarHeader,
  SidebarItem,
  SidebarTrigger,
  useSidebar,
};
