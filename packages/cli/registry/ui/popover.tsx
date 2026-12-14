"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Popover
 *
 * Mobile first: a bottom sheet on small screens, a glass panel next to its trigger
 * from the md breakpoint (768px) up. Same parts in both, so you write it once:
 *
 * <Popover>
 *   <PopoverTrigger render={<Button variant="outline" />}>Filter</PopoverTrigger>
 *   <PopoverContent>
 *     <PopoverHeader>
 *       <PopoverTitle>Filter status</PopoverTitle>
 *     </PopoverHeader>
 *     ...
 *     <PopoverFooter>
 *       <PopoverClose render={<Button />}>Apply</PopoverClose>
 *     </PopoverFooter>
 *   </PopoverContent>
 * </Popover>
 *
 * Next to its trigger it opens below (or on the `side` you give) and flips to the
 * other side when there is less room there; it never moves round to the side.
 * Pass `collisionAvoidance` to change that.
 *
 * layout="popover" keeps it a panel on phones too (for small things like a hint),
 * layout="sheet" makes it a sheet everywhere. variant="solid" turns the glass off.
 *
 * Built on Base UI Popover. The animations use the keyframes from the `motion`
 * styles (added by `glass-orbit add popover`).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/popover
 */

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True from the md breakpoint up. Server render (and first paint) is mobile. */
function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false
  );
}

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type Layout = "responsive" | "popover" | "sheet";

const LayoutContext = React.createContext<Layout>("responsive");

// ── Root ──
export type PopoverProps = PopoverPrimitive.Root.Props;

/**
 * On phones the sheet is modal (page scroll locked, focus kept inside) unless you
 * pass `modal` yourself; next to its trigger it is not.
 */
function Popover({ modal, ...props }: PopoverProps) {
  const isDesktop = useIsDesktop();
  return <PopoverPrimitive.Root modal={modal ?? (isDesktop ? false : true)} {...props} />;
}
Popover.displayName = "Popover";

// ── Trigger ──
const PopoverTrigger = React.forwardRef<HTMLButtonElement, PopoverPrimitive.Trigger.Props>(
  (props, ref) => <PopoverPrimitive.Trigger ref={ref} data-slot="popover-trigger" {...props} />
);
PopoverTrigger.displayName = "PopoverTrigger";

// ── Content ──
// Base UI places the panel with inline styles. On phones the !important classes
// below override them, so the same element sits at the bottom as a sheet.
const positionerVariants = cva("z-50 outline-none", {
  variants: {
    layout: {
      responsive:
        "max-md:!fixed max-md:!inset-x-0 max-md:!bottom-0 max-md:!top-auto max-md:!left-0 max-md:!right-0 max-md:!transform-none max-md:!w-auto",
      popover: "",
      sheet: "!fixed !inset-x-0 !bottom-0 !top-auto !left-0 !right-0 !transform-none !w-auto",
    },
  },
  defaultVariants: { layout: "responsive" },
});

const SHEET_LOOK =
  "rounded-t-[calc(var(--orbit-radius)*2)] rounded-b-none border-b-0 px-5 pt-2 pb-[max(1.25rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))] max-h-[calc(var(--orbit-viewport-height,100dvh)*0.85)] overflow-y-auto overscroll-contain";

const popupVariants = cva(
  [
    "relative flex flex-col gap-3 border border-[var(--orbit-border)] text-[var(--orbit-popover-foreground)] outline-none",
    // Rim and inner depth (depth styles); the shadow below is the flat look
    "orbit-rim-edge orbit-depth",
    "shadow-[0_16px_40px_-12px_color-mix(in_srgb,var(--orbit-shadow,#000)_30%,transparent),inset_0_1px_0_0_color-mix(in_srgb,var(--orbit-highlight)_calc(var(--orbit-highlight-opacity)*100%),transparent)]",
    "motion-reduce:!animate-none",
  ].join(" "),
  {
    variants: {
      layout: {
        responsive: [
          SHEET_LOOK,
          "max-md:data-[open]:animate-[orbit-sheet-in_var(--orbit-duration-sheet,360ms)_var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
          "max-md:data-[closed]:animate-[orbit-sheet-out_240ms_cubic-bezier(0.32,0.72,0,1)_forwards]",
          "md:max-h-[var(--available-height)] md:w-72 md:rounded-[calc(var(--orbit-radius)*1.25)] md:border-b md:p-4 md:origin-[var(--transform-origin)]",
          "md:data-[open]:animate-[orbit-pop-in_var(--orbit-duration-popover,150ms)_var(--orbit-ease-popover,ease-out)]",
          "md:data-[closed]:animate-[orbit-pop-out_120ms_ease-in_forwards]",
        ].join(" "),
        popover: [
          "max-h-[var(--available-height)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-[calc(var(--orbit-radius)*1.25)] p-4 origin-[var(--transform-origin)]",
          "data-[open]:animate-[orbit-pop-in_var(--orbit-duration-popover,150ms)_var(--orbit-ease-popover,ease-out)]",
          "data-[closed]:animate-[orbit-pop-out_120ms_ease-in_forwards]",
        ].join(" "),
        sheet: [
          SHEET_LOOK,
          "data-[open]:animate-[orbit-sheet-in_var(--orbit-duration-sheet,360ms)_var(--orbit-ease-sheet,cubic-bezier(0.32,0.72,0,1))]",
          "data-[closed]:animate-[orbit-sheet-out_240ms_cubic-bezier(0.32,0.72,0,1)_forwards]",
        ].join(" "),
      },
      variant: {
        glass: [
          "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)]",
          "backdrop-blur-2xl backdrop-saturate-150",
        ].join(" "),
        solid: "bg-[var(--orbit-popover)]",
      },
    },
    defaultVariants: { layout: "responsive", variant: "glass" },
  }
);

type PositionerProps = Pick<
  PopoverPrimitive.Positioner.Props,
  | "side"
  | "sideOffset"
  | "align"
  | "alignOffset"
  | "collisionPadding"
  | "collisionAvoidance"
  | "sticky"
  | "anchor"
>;

/**
 * Where the panel goes when it does not fit: to the other side of the trigger
 * (below becomes above, and back), slid along it, never round the corner.
 * Base UI's own popup default moves it beside the trigger when neither side
 * has room, which puts a calendar next to its field, outside a modal. With
 * "none" it stays above or below and scrolls inside (max height: the room left).
 */
const STAY_ON_AXIS: NonNullable<PositionerProps["collisionAvoidance"]> = {
  side: "flip",
  align: "shift",
  fallbackAxisSide: "none",
};

export interface PopoverContentProps
  extends WithClassName<PopoverPrimitive.Popup.Props>,
    PositionerProps,
    VariantProps<typeof popupVariants> {
  /** The X button in the top corner of the sheet (hidden where it is a panel). Default: true */
  showCloseButton?: boolean;
  /** Label of the X button, for screen readers. Default: "Close" */
  closeLabel?: string;
}

const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  (
    {
      className,
      children,
      layout,
      variant,
      side,
      sideOffset = 8,
      align = "center",
      alignOffset,
      collisionPadding = 8,
      collisionAvoidance = STAY_ON_AXIS,
      sticky,
      anchor,
      showCloseButton = true,
      closeLabel = "Close",
      ...props
    },
    ref
  ) => {
    const resolved: Layout = layout ?? "responsive";
    return (
      <PopoverPrimitive.Portal>
        {resolved !== "popover" && (
          <PopoverPrimitive.Backdrop
            data-slot="popover-backdrop"
            className={cn(
              "orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.40))] backdrop-blur-[2px]",
              resolved === "responsive" && "md:hidden"
            )}
          />
        )}
        <PopoverPrimitive.Positioner
          className={positionerVariants({ layout: resolved })}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          collisionAvoidance={collisionAvoidance}
          sticky={sticky}
          anchor={anchor}
        >
          <PopoverPrimitive.Popup
            ref={ref}
            data-slot="popover-content"
            data-layout={resolved}
            className={cn(popupVariants({ layout: resolved, variant }), className)}
            {...props}
          >
            <LayoutContext.Provider value={resolved}>
              {resolved !== "popover" && <SheetHandle layout={resolved} />}
              {children}
              {showCloseButton && resolved !== "popover" && (
                <PopoverCloseButton layout={resolved} label={closeLabel} />
              )}
            </LayoutContext.Provider>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    );
  }
);
PopoverContent.displayName = "PopoverContent";

/** The grab bar on top of the sheet. Only a visual cue: close with the X, a tap outside or Escape. */
function SheetHandle({ layout }: { layout: Layout }) {
  return (
    <div
      aria-hidden
      data-slot="popover-handle"
      className={cn(
        "-mt-0.5 mb-1 flex shrink-0 justify-center",
        layout === "responsive" && "md:hidden"
      )}
    >
      <div className="h-1.5 w-12 rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_25%,transparent)]" />
    </div>
  );
}

function PopoverCloseButton({ layout, label }: { layout: Layout; label: string }) {
  return (
    <PopoverPrimitive.Close
      aria-label={label}
      data-slot="popover-close-button"
      className={cn(
        "absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-full cursor-[var(--orbit-cursor,pointer)]",
        "text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
        "bg-[color-mix(in_srgb,var(--orbit-muted)_70%,transparent)] transition-[background-color,transform] active:scale-95",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
        layout === "responsive" && "md:hidden"
      )}
    >
      <X className="size-5" aria-hidden />
    </PopoverPrimitive.Close>
  );
}

// ── Header, title, description, footer ──
const PopoverHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <div
        ref={ref}
        data-slot="popover-header"
        className={cn(
          "grid gap-1",
          // Room for the X button on the sheet
          layout === "sheet" && "min-h-11 content-center pr-12",
          layout === "responsive" && "max-md:min-h-11 max-md:content-center max-md:pr-12",
          className
        )}
        {...props}
      />
    );
  }
);
PopoverHeader.displayName = "PopoverHeader";

const PopoverTitle = React.forwardRef<HTMLHeadingElement, WithClassName<PopoverPrimitive.Title.Props>>(
  ({ className, ...props }, ref) => (
    <PopoverPrimitive.Title
      ref={ref}
      data-slot="popover-title"
      className={cn(
        "text-lg font-semibold leading-tight tracking-tight md:text-sm",
        className
      )}
      {...props}
    />
  )
);
PopoverTitle.displayName = "PopoverTitle";

const PopoverDescription = React.forwardRef<
  HTMLParagraphElement,
  WithClassName<PopoverPrimitive.Description.Props>
>(({ className, ...props }, ref) => (
  <PopoverPrimitive.Description
    ref={ref}
    data-slot="popover-description"
    className={cn("text-sm text-[var(--orbit-muted-foreground)]", className)}
    {...props}
  />
));
PopoverDescription.displayName = "PopoverDescription";

/** Buttons at the bottom: stacked full width on the sheet, in a row on the panel. */
const PopoverFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <div
        ref={ref}
        data-slot="popover-footer"
        className={cn(
          "flex gap-2",
          layout === "popover" && "items-center justify-end",
          layout === "sheet" && "flex-col-reverse pt-2 [&>*]:w-full",
          layout === "responsive" &&
            "max-md:flex-col-reverse max-md:pt-2 max-md:[&>*]:w-full md:items-center md:justify-end",
          className
        )}
        {...props}
      />
    );
  }
);
PopoverFooter.displayName = "PopoverFooter";

/** Closes the popover. Use `render` to make it your own button: <PopoverClose render={<Button />}>Done</PopoverClose> */
const PopoverClose = React.forwardRef<HTMLButtonElement, PopoverPrimitive.Close.Props>(
  (props, ref) => <PopoverPrimitive.Close ref={ref} data-slot="popover-close" {...props} />
);
PopoverClose.displayName = "PopoverClose";

export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
  PopoverFooter,
  PopoverClose,
  popupVariants as popoverContentVariants,
  useIsDesktop,
};
