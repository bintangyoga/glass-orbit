"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Tooltip
 *
 * A short hint for a button, mostly icon buttons. A small glass bubble next to
 * its trigger, on phones too (it is too small to be a sheet):
 *
 * <Tooltip>
 *   <TooltipTrigger render={<Button size="icon" variant="ghost" aria-label="Copy code" />}>
 *     <Copy />
 *   </TooltipTrigger>
 *   <TooltipContent>
 *     Copy code <TooltipShortcut>⌘C</TooltipShortcut>
 *   </TooltipContent>
 * </Tooltip>
 *
 * How it opens:
 * - Mouse: hover for 400ms (`delay` on TooltipTrigger). Wrap a toolbar in
 *   <TooltipProvider> so moving between its buttons opens the next one at once.
 * - Keyboard: when the trigger gets focus.
 * - Touch (phones have no hover): press and hold for half a second. The tooltip
 *   shows, the press does not count as a tap, and it hides 1.5s after you let go
 *   (`touchDuration`). A normal tap still runs the button. touch="off" leaves touch
 *   alone, like Base UI does.
 *
 * Tooltips only repeat what the button already says: give icon buttons an
 * aria-label. For hints people must read (on phones too), use Popover instead.
 * glass={false} on TooltipContent turns the glass off. Built on Base UI Tooltip;
 * the animation uses the keyframes from the `motion` styles.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/tooltip
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };

const LONG_PRESS_MS = 500;
const MOVE_TOLERANCE_PX = 10;

type TouchMode = "long-press" | "off";

interface TooltipContextValue {
  touch: TouchMode;
  showForTouch: () => void;
  hideAfterTouch: () => void;
}

const TooltipContext = React.createContext<TooltipContextValue>({
  touch: "off",
  showForTouch: () => {},
  hideAfterTouch: () => {},
});

// ── Provider ──
export type TooltipProviderProps = TooltipPrimitive.Provider.Props;

/** Groups tooltips (a toolbar): after one opens, the next opens without waiting. */
function TooltipProvider(props: TooltipProviderProps) {
  return <TooltipPrimitive.Provider {...props} />;
}
TooltipProvider.displayName = "TooltipProvider";

// ── Root ──
export interface TooltipProps extends Omit<TooltipPrimitive.Root.Props, "onOpenChange"> {
  /** How touch opens it: "long-press" (default) or "off". */
  touch?: TouchMode;
  /** After a long press, how long it stays once the finger lifts, in ms. Default: 1500 */
  touchDuration?: number;
  onOpenChange?: (open: boolean, eventDetails?: TooltipPrimitive.Root.ChangeEventDetails) => void;
}

function Tooltip({
  touch = "long-press",
  touchDuration = 1500,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: TooltipProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : uncontrolledOpen;

  // True while a long press is what keeps it open
  const openedByTouch = React.useRef(false);
  const hideTimer = React.useRef<number | undefined>(undefined);
  const clearHide = () => window.clearTimeout(hideTimer.current);
  React.useEffect(() => clearHide, []);

  const setOpen = React.useCallback(
    (next: boolean, details?: TooltipPrimitive.Root.ChangeEventDetails) => {
      if (!controlled) setUncontrolledOpen(next);
      onOpenChange?.(next, details);
    },
    [controlled, onOpenChange]
  );

  const context = React.useMemo<TooltipContextValue>(
    () => ({
      touch,
      showForTouch: () => {
        clearHide();
        openedByTouch.current = true;
        setOpen(true);
      },
      hideAfterTouch: () => {
        clearHide();
        hideTimer.current = window.setTimeout(() => {
          openedByTouch.current = false;
          setOpen(false);
        }, touchDuration);
      },
    }),
    [touch, touchDuration, setOpen]
  );

  const handleOpenChange = (next: boolean, details: TooltipPrimitive.Root.ChangeEventDetails) => {
    // The press, or the mouse events a phone fakes after it, must not close a
    // tooltip that a long press just opened. An outside tap or Escape still does.
    if (
      !next &&
      openedByTouch.current &&
      (details.reason === "trigger-press" || details.reason === "trigger-hover" || details.reason === "trigger-focus")
    ) {
      return;
    }
    if (!next) {
      openedByTouch.current = false;
      clearHide();
    }
    setOpen(next, details);
  };

  return (
    <TooltipContext.Provider value={context}>
      <TooltipPrimitive.Root open={open} onOpenChange={handleOpenChange} {...props} />
    </TooltipContext.Provider>
  );
}
Tooltip.displayName = "Tooltip";

// ── Trigger ──
export type TooltipTriggerProps = WithClassName<TooltipPrimitive.Trigger.Props>;

const TooltipTrigger = React.forwardRef<HTMLButtonElement, TooltipTriggerProps>(
  (
    {
      className,
      delay = 400,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onClick,
      onContextMenu,
      ...props
    },
    ref
  ) => {
    const { touch, showForTouch, hideAfterTouch } = React.useContext(TooltipContext);
    const press = React.useRef<{ x: number; y: number; timer: number; shown: boolean } | null>(null);

    const endPress = () => {
      const current = press.current;
      if (!current) return;
      window.clearTimeout(current.timer);
      if (current.shown) hideAfterTouch();
      else press.current = null;
    };
    React.useEffect(() => () => window.clearTimeout(press.current?.timer), []);

    return (
      <TooltipPrimitive.Trigger
        ref={ref}
        data-slot="tooltip-trigger"
        delay={delay}
        className={cn(touch === "long-press" && "select-none [-webkit-touch-callout:none]", className)}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (touch === "off" || event.pointerType !== "touch") return;
          window.clearTimeout(press.current?.timer);
          const current = { x: event.clientX, y: event.clientY, timer: 0, shown: false };
          current.timer = window.setTimeout(() => {
            current.shown = true;
            showForTouch();
          }, LONG_PRESS_MS);
          press.current = current;
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          const current = press.current;
          if (!current || current.shown) return;
          // Scrolling, not pressing
          if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > MOVE_TOLERANCE_PX) {
            window.clearTimeout(current.timer);
            press.current = null;
          }
        }}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          endPress();
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          endPress();
        }}
        onClick={(event) => {
          // A long press showed the tooltip: it was not a tap, so the button does nothing
          if (press.current?.shown) {
            press.current = null;
            event.preventDefault();
            event.preventBaseUIHandler();
            return;
          }
          onClick?.(event);
        }}
        onContextMenu={(event) => {
          // No browser menu or text callout while holding the button
          if (press.current) event.preventDefault();
          onContextMenu?.(event);
        }}
        {...props}
      />
    );
  }
);
TooltipTrigger.displayName = "TooltipTrigger";

// ── Content ──
type PositionerProps = Pick<
  TooltipPrimitive.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding" | "sticky" | "anchor"
>;

export interface TooltipContentProps extends WithClassName<TooltipPrimitive.Popup.Props>, PositionerProps {
  /** Glass bubble (default) or solid. */
  glass?: boolean;
}

const TooltipContent = React.forwardRef<HTMLDivElement, TooltipContentProps>(
  (
    {
      className,
      glass = true,
      side = "top",
      sideOffset = 8,
      align = "center",
      alignOffset,
      collisionPadding = 8,
      sticky,
      anchor,
      ...props
    },
    ref
  ) => (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        className="z-50 outline-none"
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        sticky={sticky}
        anchor={anchor}
      >
        <TooltipPrimitive.Popup
          ref={ref}
          data-slot="tooltip-content"
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(
            "flex max-w-[min(15rem,calc(100vw-1rem))] items-center gap-2 rounded-[calc(var(--orbit-radius)*0.75)] px-2.5 py-1.5",
            "border border-[var(--orbit-border)] text-xs leading-4 font-medium text-[var(--orbit-popover-foreground)]",
            "shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--orbit-shadow,#000)_25%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
            glass
              ? [
                  "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-2xl backdrop-saturate-150",
                  "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
                ].join(" ")
              : "bg-[var(--orbit-popover)]",
            "origin-[var(--transform-origin)]",
            "data-[open]:animate-[orbit-pop-in_var(--orbit-duration-popover,150ms)_var(--orbit-ease-popover,ease-out)]",
            "data-[closed]:animate-[orbit-pop-out_120ms_ease-in_forwards]",
            "data-[instant]:!animate-none motion-reduce:!animate-none",
            className
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
);
TooltipContent.displayName = "TooltipContent";

// ── Shortcut ──
/** A keyboard shortcut at the end of the tooltip, e.g. <TooltipShortcut>⌘C</TooltipShortcut>. */
const TooltipShortcut = React.forwardRef<HTMLElement, React.ComponentPropsWithoutRef<"kbd">>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      data-slot="tooltip-shortcut"
      className={cn(
        "rounded-[5px] bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] px-1.5 py-px",
        "font-mono text-[11px] font-medium text-[var(--orbit-muted-foreground)]",
        className
      )}
      {...props}
    />
  )
);
TooltipShortcut.displayName = "TooltipShortcut";

export { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent, TooltipShortcut };
