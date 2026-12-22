"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Dialog
 *
 * Mobile first: a bottom sheet on small screens (with a drag handle to swipe it
 * away), a centered modal from the md breakpoint (768px) up. Built on Base UI Dialog.
 *
 * Handle and close button are parts too: hide them with showHandle={false} /
 * showCloseButton={false}, restyle them with className, or place your own
 * <DialogHandle /> and <DialogCloseButton /> (or any <DialogClose render={<Button />}>).
 * Needs the `motion` styles (added by `glass-orbit add dialog`).
 *
 * <Dialog>
 *   <DialogTrigger render={<Button />}>Open</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Title</DialogTitle>
 *       <DialogDescription>Description</DialogDescription>
 *     </DialogHeader>
 *     <DialogFooter>...</DialogFooter>
 *   </DialogContent>
 * </Dialog>
 *
 * Long content: put it in <DialogBody>. Then only the body scrolls, and the header,
 * footer, handle and close button stay where they are. The parts may sit in one
 * wrapper, such as a <form>, with no classes of its own.
 *
 * Drawer: <DialogContent layout="drawer"> is the same sheet on phones, and from 768px up
 * a full-height panel on the right edge (side="left" for the left one). Add modal={false}
 * to Dialog to leave the page next to it usable, for filters that update a list.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/dialog
 */

/** `className` as a plain string, so it can be merged with cn() */
type WithClassName<P> = Omit<P, "className"> & { className?: string };

/**
 * `asChild` (the older way, still accepted) becomes Base UI's `render` prop:
 * <DialogTrigger asChild><Button>Open</Button></DialogTrigger> renders the same as
 * <DialogTrigger render={<Button />}>Open</DialogTrigger>.
 */
type AsChildProps = {
  /** Older way to render your own element; new code uses `render`. */
  asChild?: boolean;
};
function asChildToRender<P extends { children?: React.ReactNode; render?: unknown }>(
  asChild: boolean | undefined,
  props: P
): P {
  if (!asChild || !React.isValidElement(props.children)) return props;
  const { children, ...rest } = props;
  return { ...rest, render: children } as P;
}

// ── Root: also gives the content a way to close itself after a swipe ──
export const DialogCloseContext = React.createContext<() => void>(() => {});

// ── A drawer with modal={false} is only non-modal next to the page, so the root asks for the width ──
const DESKTOP_QUERY = "(min-width: 768px)";
const never = () => () => {};
function subscribeDesktop(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Tells the content whether the page stays usable, and the root that its content is a drawer. */
const DialogDrawerContext = React.createContext<{ modal: DialogProps["modal"]; setDrawer: (drawer: boolean) => void }>({
  modal: true,
  setDrawer: () => {},
});

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

type DialogProps = DialogPrimitive.Root.Props;

function Dialog({ actionsRef: actionsRefProp, modal, disablePointerDismissal, ...props }: DialogProps) {
  const ownActionsRef = React.useRef<DialogPrimitive.Root.Actions | null>(null);
  const actionsRef = actionsRefProp ?? ownActionsRef;
  // Closes through Base UI, so onOpenChange fires (reason "imperative-action") in both
  // controlled and uncontrolled use.
  const close = React.useCallback(() => actionsRef.current?.close(), [actionsRef]);

  // A non-modal drawer is a normal, modal sheet on phones. On desktop a press on the page
  // does not close it, unless you pass disablePointerDismissal={false}.
  const [drawer, setDrawer] = React.useState(false);
  const besidePage = drawer && modal === false;
  const isDesktop = React.useSyncExternalStore(
    besidePage ? subscribeDesktop : never,
    () => besidePage && window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  );
  const drawerContext = React.useMemo(() => ({ modal, setDrawer }), [modal]);

  return (
    <DialogCloseContext.Provider value={close}>
      <DialogDrawerContext.Provider value={drawerContext}>
        <DialogPrimitive.Root
          actionsRef={actionsRef}
          modal={besidePage && !isDesktop ? true : modal}
          disablePointerDismissal={disablePointerDismissal ?? (besidePage && isDesktop ? true : undefined)}
          {...props}
        />
      </DialogDrawerContext.Provider>
    </DialogCloseContext.Provider>
  );
}
Dialog.displayName = "Dialog";

const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogPrimitive.Trigger.Props & AsChildProps>(
  ({ asChild, ...props }, ref) => (
    <DialogPrimitive.Trigger ref={ref} data-slot="dialog-trigger" {...asChildToRender(asChild, props)} />
  )
);
DialogTrigger.displayName = "DialogTrigger";

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = React.forwardRef<HTMLButtonElement, DialogPrimitive.Close.Props & AsChildProps>(
  ({ asChild, ...props }, ref) => (
    <DialogPrimitive.Close ref={ref} data-slot="dialog-close" {...asChildToRender(asChild, props)} />
  )
);
DialogClose.displayName = "DialogClose";

// ── Overlay (Base UI calls it the backdrop) ──
const DialogOverlay = React.forwardRef<HTMLDivElement, WithClassName<DialogPrimitive.Backdrop.Props>>(
  ({ className, ...props }, ref) => (
  <DialogPrimitive.Backdrop
    ref={ref}
    data-slot="dialog-overlay"
    className={cn(
      "orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.50))] backdrop-blur-[4px]",
      className
    )}
    {...props}
  />
  )
);
DialogOverlay.displayName = "DialogOverlay";

// ── Content ──
// The sheet rides on top of the on-screen keyboard and keeps clear of the notch and
// home indicator. The --orbit-* variables come from <WebViewSetup /> (glass-orbit add webview);
// without it the fallbacks apply.
// --orbit-sheet-overscroll (0px unless a motion preset sets it) lets the sheet run on
// below the screen edge, so a bouncy opening or a pull upwards never shows a gap under it.
const SHEET = [
  "inset-x-0 bottom-[var(--orbit-keyboard-inset,0px)] w-full",
  "mb-[calc(var(--orbit-sheet-overscroll,0px)*-1)]",
  "max-h-[calc(var(--orbit-viewport-height,100dvh)-var(--orbit-safe-top,env(safe-area-inset-top))-1.5rem_+_var(--orbit-sheet-overscroll,0px))]",
  "rounded-t-[calc(var(--orbit-radius)*2)] border-b-0",
  "px-5 pt-2 pb-[calc(max(1.25rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))_+_var(--orbit-sheet-overscroll,0px))]",
];

// The modal is centred with `transform`, not Tailwind's -translate-*-1/2. In
// Tailwind v4 those set the separate `translate` property, which adds to the
// `transform` in the orbit-modal-in/out keyframes (motion styles): the modal
// was off by half its size while it opened and then jumped to the middle.
// A transform of its own is replaced by the keyframes instead, the same in
// Tailwind v3 and v4, and the keyframes already hold the centring.
// (Class names written out in full, so Tailwind finds them when it scans.)
const MODAL = [
  "left-1/2 top-1/2 [transform:translate(-50%,-50%)]",
  "w-[calc(100%-2rem)] max-h-[calc(var(--orbit-viewport-height,100dvh)*0.85)]",
  "rounded-[calc(var(--orbit-radius)*1.5)] p-6",
];

// The drawer: the sheet below 768px, a full-height panel on one edge from there up. It slides
// with a transition, not a keyframe, so apps with older motion styles need no new CSS: the
// sheet animation those give it is switched off (hence the !).
// A bouncy opening overshoots, so the panel runs on past its edge by --orbit-sheet-overscroll.
const DRAWER = [
  ...SHEET,
  "md:top-0 md:mb-0 md:max-h-none md:max-w-[calc(100vw-4rem+var(--orbit-sheet-overscroll,0px))]",
  "md:flex md:flex-col md:[:where(&>*)]:shrink-0",
  "md:rounded-none md:border-y-0",
  "md:pt-[max(1.5rem,var(--orbit-safe-top,env(safe-area-inset-top,0px)))] md:pb-[max(1.5rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom,0px)))]",
  "md:!animate-none motion-safe:md:[transition:transform_var(--orbit-duration-sheet,360ms)_var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
  "motion-safe:md:data-[ending-style]:[transition:transform_240ms_cubic-bezier(0.32,0.72,0,1)]",
  // Short content with a footer inside one wrapper, such as a form: the wrapper fills the panel
  "md:[&>*:not([hidden]):not(.hidden):has(>[data-slot=dialog-footer])]:flex md:[&>*:has(>[data-slot=dialog-footer])]:flex-col",
  "md:[&>*:has(>[data-slot=dialog-footer])]:grow md:[:where(&>*:has(>[data-slot=dialog-footer]))]:gap-[inherit]",
];

const dialogContentVariants = cva(
  [
    // One column that may shrink to the dialog's width (minmax(0,1fr)), long words
    // that break anywhere, and no sideways scroll: long content, like an email
    // with no spaces, wraps inside the dialog instead of widening it.
    "orbit-surface fixed z-50 grid grid-cols-[minmax(0,1fr)] gap-4 overflow-y-auto overflow-x-hidden overscroll-contain [overflow-wrap:anywhere]",
    "border border-[var(--orbit-dialog-border,var(--orbit-border))] text-[var(--orbit-popover-foreground)]",
    "shadow-[0_-8px_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-dialog-highlight-opacity,var(--orbit-highlight-opacity))*100%),transparent)]",
    "focus:outline-none",
    // With a DialogBody inside, the content stops scrolling as a whole: it becomes a
    // column and only the body scrolls, so header and footer stay in place.
    "has-[>[data-slot=dialog-body]]:flex has-[>[data-slot=dialog-body]]:flex-col has-[>[data-slot=dialog-body]]:overflow-hidden",
    // The same when the parts sit in one wrapper, such as a <form>.
    "has-[>*>[data-slot=dialog-body]]:flex has-[>*>[data-slot=dialog-body]]:flex-col has-[>*>[data-slot=dialog-body]]:overflow-hidden",
    // That wrapper becomes the column, even over a `grid` class of its own (hidden wrappers
    // stay hidden). Its gap is the dialog's; :where() lets a gap class on it win.
    "[&>*:not([hidden]):not(.hidden):has(>[data-slot=dialog-body])]:flex [&>*:has(>[data-slot=dialog-body])]:flex-col",
    "[&>*:has(>[data-slot=dialog-body])]:min-h-0 [&>*:has(>[data-slot=dialog-body])]:flex-auto",
    "[:where(&>*:has(>[data-slot=dialog-body]))]:gap-[inherit]",
  ].join(" "),
  {
    variants: {
      /** Where it sits: responsive (sheet on mobile, modal from md up), always a sheet, always a modal, or a drawer (sheet on mobile, side panel from md up) */
      layout: {
        responsive: [
          ...SHEET,
          "md:mb-0 md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:[transform:translate(-50%,-50%)]",
          "md:w-[calc(100%-2rem)] md:max-h-[calc(var(--orbit-viewport-height,100dvh)*0.85)] md:rounded-[calc(var(--orbit-radius)*1.5)] md:border-b md:p-6",
        ].join(" "),
        sheet: SHEET.join(" "),
        modal: MODAL.join(" "),
        drawer: DRAWER.join(" "),
      },
      /** The edge a drawer sits on, from md up */
      side: {
        right: "",
        left: "",
      },
      variant: {
        // Overlay surfaces use the popover color (white in light mode) and are only
        // slightly see-through (--orbit-surface-opacity), so the dimmed page
        // behind does not turn the sheet grey.
        glass: [
          "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
          "backdrop-blur-2xl backdrop-saturate-150",
        ].join(" "),
        solid: "bg-[var(--orbit-popover)]",
      },
      /** Width of the modal or drawer (the sheet is always full width) */
      size: {
        sm: "",
        default: "",
        lg: "",
      },
    },
    compoundVariants: [
      // Only where it is a modal: a sheet stays full width at every size.
      { layout: "responsive", size: "sm", className: "md:max-w-sm" },
      { layout: "responsive", size: "default", className: "md:max-w-lg" },
      { layout: "responsive", size: "lg", className: "md:max-w-2xl" },
      { layout: "modal", size: "sm", className: "max-w-sm" },
      { layout: "modal", size: "default", className: "max-w-lg" },
      { layout: "modal", size: "lg", className: "max-w-2xl" },
      { layout: "drawer", size: "sm", className: "md:w-[calc(20rem+var(--orbit-sheet-overscroll,0px))]" },
      { layout: "drawer", size: "default", className: "md:w-[calc(26.25rem+var(--orbit-sheet-overscroll,0px))]" },
      { layout: "drawer", size: "lg", className: "md:w-[calc(37.5rem+var(--orbit-sheet-overscroll,0px))]" },
      {
        layout: "drawer",
        side: "right",
        className: [
          "md:left-auto md:right-[calc(var(--orbit-sheet-overscroll,0px)*-1)] md:border-r-0 md:rounded-l-[calc(var(--orbit-radius)*1.5)]",
          "md:pl-6 md:pr-[calc(max(1.5rem,var(--orbit-safe-right,env(safe-area-inset-right,0px)))+var(--orbit-sheet-overscroll,0px))]",
          "md:shadow-[-8px_0_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-dialog-highlight-opacity,var(--orbit-highlight-opacity))*100%),transparent)]",
          "motion-safe:md:data-[starting-style]:[transform:translate3d(100%,0,0)] motion-safe:md:data-[ending-style]:[transform:translate3d(100%,0,0)]",
        ].join(" "),
      },
      {
        layout: "drawer",
        side: "left",
        className: [
          "md:right-auto md:left-[calc(var(--orbit-sheet-overscroll,0px)*-1)] md:border-l-0 md:rounded-r-[calc(var(--orbit-radius)*1.5)]",
          "md:pr-6 md:pl-[calc(max(1.5rem,var(--orbit-safe-left,env(safe-area-inset-left,0px)))+var(--orbit-sheet-overscroll,0px))]",
          "md:shadow-[8px_0_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_35%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-dialog-highlight-opacity,var(--orbit-highlight-opacity))*100%),transparent)]",
          "motion-safe:md:data-[starting-style]:[transform:translate3d(-100%,0,0)] motion-safe:md:data-[ending-style]:[transform:translate3d(-100%,0,0)]",
        ].join(" "),
      },
      {
        layout: "drawer",
        variant: "glass",
        className:
          "md:[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] md:[[data-orbit-glass=off]_&]:backdrop-filter-none",
      },
    ],
    defaultVariants: {
      layout: "responsive",
      side: "right",
      variant: "glass",
      size: "default",
    },
  }
);

export interface DialogContentProps
  extends WithClassName<DialogPrimitive.Popup.Props>,
    VariantProps<typeof dialogContentVariants> {
  /** Render the default close (X) button. Set false to hide it or to place your own <DialogCloseButton> / <DialogClose>. */
  showCloseButton?: boolean;
  /** Label of the default close button, for screen readers. Default: "Close" */
  closeLabel?: string;
  /** Render the default drag handle on the sheet. Set false to hide it or to place your own <DialogHandle>. */
  showHandle?: boolean;
  /** Let people swipe the sheet down by its handle to close it. Default: true */
  swipeToClose?: boolean;
}

type DialogLayout = "responsive" | "sheet" | "modal" | "drawer";
/** Layouts that are a sheet on phones and something else from md up */
const isSheetOnPhones = (layout: DialogLayout) => layout === "responsive" || layout === "drawer";

/** Shared by DialogContent and the parts inside it (DialogHandle needs the sheet to move it). */
const DialogContentContext = React.createContext<{
  contentRef: React.RefObject<HTMLDivElement | null>;
  layout: DialogLayout;
  side: "left" | "right";
  swipeToClose: boolean;
}>({ contentRef: { current: null }, layout: "responsive", side: "right", swipeToClose: false });

const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      className,
      children,
      layout = "responsive",
      side,
      variant,
      size,
      showCloseButton = true,
      closeLabel,
      showHandle = true,
      swipeToClose = true,
      ...props
    },
    forwardedRef
  ) => {
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const ref = React.useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );
    const context = React.useMemo(
      () => ({ contentRef, layout: layout ?? "responsive", side: side ?? "right", swipeToClose }),
      [layout, side, swipeToClose]
    );

    const { modal, setDrawer } = React.useContext(DialogDrawerContext);
    const drawer = layout === "drawer";
    useIsoLayoutEffect(() => {
      if (!drawer) return;
      setDrawer(true);
      return () => setDrawer(false);
    }, [drawer, setDrawer]);

    return (
      <DialogPortal>
        <DialogOverlay
          className={
            drawer
              ? cn(
                  // Half as strong as a modal's and with no blur, so the page stays readable
                  "md:bg-[color:var(--orbit-drawer-overlay,color-mix(in_srgb,var(--orbit-overlay,rgb(0_0_0/0.50))_50%,transparent))] md:backdrop-filter-none",
                  modal === false && "md:hidden"
                )
              : undefined
          }
        />
        <DialogPrimitive.Popup
          ref={ref}
          data-slot="dialog-content"
          data-layout={layout}
          data-side={drawer ? (side ?? "right") : undefined}
          className={cn(dialogContentVariants({ layout, side, variant, size }), className)}
          {...props}
        >
          <DialogContentContext.Provider value={context}>
            {showHandle && <DialogHandle />}
            {children}
            {showCloseButton && <DialogCloseButton label={closeLabel} />}
          </DialogContentContext.Provider>
        </DialogPrimitive.Popup>
      </DialogPortal>
    );
  }
);
DialogContent.displayName = "DialogContent";

// ── Handle: the grab bar on top of the sheet (hidden where the dialog is a modal or a drawer) ──
const DialogHandle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { contentRef, layout, swipeToClose } = React.useContext(DialogContentContext);
    const swipe = useSwipeToClose(contentRef, swipeToClose);
    if (layout === "modal") return null;
    return (
      <div
        ref={ref}
        aria-hidden
        data-slot="dialog-handle"
        {...swipe}
        className={cn(
          // A 44px-tall grab area across the full width of the sheet (the bar itself stays
          // small). The negative bottom margin keeps the space above the content as it was.
          "-mx-5 -mt-2 -mb-4 flex h-11 shrink-0 touch-none items-center justify-center",
          swipeToClose && "cursor-grab active:cursor-grabbing",
          isSheetOnPhones(layout) && "md:hidden",
          className
        )}
        {...props}
      >
        {children ?? (
          <div className="h-1.5 w-12 rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_35%,transparent)]" />
        )}
      </div>
    );
  }
);
DialogHandle.displayName = "DialogHandle";

// ── Close button: a round glass button in the top corner (44px mobile, 36px desktop). Pass children to change the icon. ──
const DialogCloseButton = React.forwardRef<
  HTMLButtonElement,
  WithClassName<DialogPrimitive.Close.Props> & { label?: string }
>(({ className, children, label = "Close", ...props }, ref) => {
  const { layout, side } = React.useContext(DialogContentContext);
  return (
    <DialogPrimitive.Close
      ref={ref}
      data-slot="dialog-close"
      className={cn(
        // Round, 44px on touch screens, 36px from md up
        "absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-full md:size-9 cursor-[var(--orbit-cursor,pointer)]",
        // Muted icon in light mode (full foreground read as too heavy there), full
        // foreground in dark mode; both turn to full foreground on hover
        "border border-[var(--orbit-border)] text-[var(--orbit-muted-foreground)] [.dark_&]:text-[var(--orbit-foreground)]",
        "hover:text-[var(--orbit-foreground)]",
        "bg-[color-mix(in_srgb,var(--orbit-muted)_70%,transparent)] backdrop-blur-md",
        "shadow-[inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
        "transition-[background-color,transform] hover:bg-[var(--orbit-muted)] active:scale-95",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
        "[&_svg]:size-5 md:[&_svg]:size-4 [-webkit-tap-highlight-color:transparent]",
        layout !== "modal" && "top-5",
        layout === "responsive" && "md:top-3",
        // Clear of a status bar, and of the part of the panel that runs past its edge
        layout === "drawer" && "md:top-[max(0.75rem,var(--orbit-safe-top,env(safe-area-inset-top,0px)))]",
        layout === "drawer" &&
          side === "right" &&
          "md:right-[calc(max(0.75rem,var(--orbit-safe-right,env(safe-area-inset-right,0px)))+var(--orbit-sheet-overscroll,0px))]",
        className
      )}
      {...props}
    >
      {children ?? <X />}
      <span className="sr-only">{label}</span>
    </DialogPrimitive.Close>
  );
});
DialogCloseButton.displayName = "DialogCloseButton";

/**
 * Pointer handlers for the drag handle: the sheet follows the finger and
 * closes when pulled down far or fast enough, otherwise it springs back.
 */
function useSwipeToClose(
  contentRef: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
  /** For grab areas that stay visible on the desktop modal or drawer: ignore drags there, and on buttons, links and fields */
  sheetOnly = false
) {
  const close = React.useContext(DialogCloseContext);
  const drag = React.useRef<{ startY: number; startTime: number; dy: number } | null>(null);

  if (!enabled) return {};

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = contentRef.current;
    if (!node || event.button !== 0) return;
    if (sheetOnly) {
      if (node.dataset.layout !== "sheet" && window.matchMedia("(min-width: 768px)").matches) return;
      if ((event.target as HTMLElement).closest("button, a, input, select, textarea, [contenteditable]")) return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { startY: event.clientY, startTime: event.timeStamp, dy: 0 };
    node.style.transition = "none";
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = contentRef.current;
    if (!node || !drag.current) return;
    // Pulling up gives a little resistance, pulling down follows the finger.
    const raw = event.clientY - drag.current.startY;
    const dy = raw < 0 ? raw / 6 : raw;
    drag.current.dy = dy;
    node.style.transform = `translate3d(0, ${dy}px, 0)`;
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = contentRef.current;
    const state = drag.current;
    drag.current = null;
    if (!node || !state) return;
    const velocity = state.dy / Math.max(1, event.timeStamp - state.startTime);
    const shouldClose = state.dy > Math.min(140, node.offsetHeight * 0.3) || (state.dy > 20 && velocity > 0.5);

    if (shouldClose) {
      // The close animation starts from where the finger let go.
      node.style.setProperty("--orbit-sheet-drag", `${state.dy}px`);
      node.style.transform = "";
      node.style.transition = "";
      close();
    } else {
      // Springs back with --orbit-ease-snap / --orbit-duration-snap (see the motion styles).
      node.style.transition =
        "transform var(--orbit-duration-snap, 240ms) var(--orbit-ease-snap, cubic-bezier(0.32, 0.72, 0, 1))";
      node.style.transform = "translate3d(0, 0, 0)";
      const snapMs = cssTimeToMs(getComputedStyle(node).getPropertyValue("--orbit-duration-snap"), 240);
      window.setTimeout(() => {
        node.style.transform = "";
        node.style.transition = "";
      }, snapMs + 20);
    }
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
}

/** "380ms" or "0.38s" in milliseconds; the fallback when unset or not a time. */
function cssTimeToMs(value: string, fallback: number) {
  const match = value.trim().match(/^([\d.]+)(ms|s)$/);
  if (!match) return fallback;
  return parseFloat(match[1]) * (match[2] === "s" ? 1000 : 1);
}

// ── Header: on the sheet it is a grab area too, so the sheet can be pulled down by its title ──
const DialogHeader = ({ className, ...props }: React.ComponentProps<"div">) => {
  const { contentRef, layout, swipeToClose } = React.useContext(DialogContentContext);
  const swipe = useSwipeToClose(contentRef, swipeToClose && layout !== "modal", true);
  return (
    <div
      data-slot="dialog-header"
      {...swipe}
      className={cn(
        "flex shrink-0 flex-col gap-1.5 pr-10 text-left",
        swipeToClose && layout === "sheet" && "touch-none",
        swipeToClose && isSheetOnPhones(layout) && "touch-none md:touch-auto",
        className
      )}
      {...props}
    />
  );
};
DialogHeader.displayName = "DialogHeader";

// ── Body: the part that scrolls when the content is taller than the dialog ──
// It runs to the edges of the dialog so its scrollbar sits at the edge, and keeps
// the content's padding inside. Header, footer, handle and close button stay put.
const DialogBody = ({ className, ...props }: React.ComponentProps<"div">) => {
  const { layout } = React.useContext(DialogContentContext);
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "grid min-h-0 min-w-0 flex-auto grid-cols-[minmax(0,1fr)] auto-rows-max content-start gap-4 overflow-y-auto overflow-x-hidden overscroll-contain",
        // Runs from right under the header to right above the footer (over the content's
        // gaps) and fades out its top and bottom 1rem, so content scrolling past stays
        // faintly visible below the header and above the action buttons. At rest, and at
        // the end of the scroll, the first and last items sit clear of the fade (that
        // padding also keeps focus rings from being cut off). A mask, so it works with
        // glass on or off.
        "-my-4 py-4 [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_1rem,#000_calc(100%_-_1rem),transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_1rem,#000_calc(100%_-_1rem),transparent)]",
        layout === "modal" && "-mx-6 px-6",
        layout === "sheet" && "-mx-5 px-5",
        isSheetOnPhones(layout) && "-mx-5 px-5 md:-mx-6 md:px-6",
        className
      )}
      {...props}
    />
  );
};
DialogBody.displayName = "DialogBody";

// ── Footer: stacked full-width buttons on mobile, a right-aligned row from md up ──
const DialogFooter = ({ className, ...props }: React.ComponentProps<"div">) => {
  const { layout } = React.useContext(DialogContentContext);
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 pt-2 [&>*]:w-full",
        "md:flex-row md:justify-end md:[&>*]:w-auto",
        // At the bottom edge of a drawer, also when its content is short
        layout === "drawer" && "md:mt-auto",
        className
      )}
      {...props}
    />
  );
};
DialogFooter.displayName = "DialogFooter";

// ── Title ──
const DialogTitle = React.forwardRef<HTMLHeadingElement, WithClassName<DialogPrimitive.Title.Props>>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    data-slot="dialog-title"
    className={cn(
      "text-lg font-semibold leading-tight tracking-tight text-[var(--orbit-foreground)]",
      className
    )}
    {...props}
  />
));
DialogTitle.displayName = "DialogTitle";

// ── Description ──
const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  WithClassName<DialogPrimitive.Description.Props>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    data-slot="dialog-description"
    className={cn("text-sm text-[var(--orbit-muted-foreground)]", className)}
    {...props}
  />
));
DialogDescription.displayName = "DialogDescription";

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogBody,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogCloseButton,
  DialogHandle,
  dialogContentVariants,
};
