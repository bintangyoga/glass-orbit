"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Select
 *
 * Mobile first: the list opens as a bottom sheet with big rows on small screens
 * and as a glass list under the trigger from the md breakpoint (768px) up.
 * The trigger looks like Input and works inside a Field (glass-orbit add field).
 *
 * const durations = [
 *   { value: "30", label: "1 bulan" },
 *   { value: "90", label: "3 bulan" },
 * ];
 *
 * <Select items={durations} defaultValue="30">
 *   <SelectTrigger>
 *     <SelectValue placeholder="Pick a duration" />
 *   </SelectTrigger>
 *   <SelectContent title="Duration">
 *     {durations.map((d) => (
 *       <SelectItem key={d.value} value={d.value} description="30 days">
 *         {d.label}
 *       </SelectItem>
 *     ))}
 *   </SelectContent>
 * </Select>
 *
 * Pass `items` to Select so the trigger shows the label, not the raw value.
 * variant="solid" on SelectTrigger and SelectContent turns the glass off.
 *
 * Built on Base UI Select. The animations use the keyframes from the `motion`
 * styles (added by `glass-orbit add select`).
 *
 * @see https://orbit.bintangyoga.dev/docs/components/select
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type Layout = "responsive" | "popover" | "sheet";

// ── Root, group, value ──
/** The select itself. Same props as Base UI Select.Root (value, onValueChange, items, name, multiple...). */
const Select = SelectPrimitive.Root;

const SelectGroup = React.forwardRef<HTMLDivElement, SelectPrimitive.Group.Props>((props, ref) => (
  <SelectPrimitive.Group ref={ref} data-slot="select-group" {...props} />
));
SelectGroup.displayName = "SelectGroup";

/** The picked item's label, or `placeholder` while nothing is picked. */
const SelectValue = React.forwardRef<HTMLSpanElement, WithClassName<SelectPrimitive.Value.Props>>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.Value
      ref={ref}
      data-slot="select-value"
      className={cn(
        "min-w-0 flex-1 truncate text-left data-[placeholder]:text-[var(--orbit-muted-foreground)]",
        className
      )}
      {...props}
    />
  )
);
SelectValue.displayName = "SelectValue";

// ── Trigger ──
const selectTriggerVariants = cva(
  [
    "group/select-trigger cursor-[var(--orbit-cursor,pointer)] flex w-full min-w-0 items-center justify-between gap-2 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
    "text-left text-[var(--orbit-foreground)] whitespace-nowrap select-none",
    "transition-[border-color,box-shadow] duration-150 outline-none",
    "focus-visible:border-[var(--orbit-ring)] [.dark_&]:focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "data-[popup-open]:border-[var(--orbit-ring)] [.dark_&]:data-[popup-open]:border-[var(--orbit-ring)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)] [.dark_&]:aria-[invalid=true]:border-[var(--orbit-destructive)] aria-[invalid=true]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)] data-[invalid]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)] data-[invalid]:border-[var(--orbit-destructive)] [.dark_&]:data-[invalid]:border-[var(--orbit-destructive)]",
    // Grey and muted, not faded
    "data-[disabled]:cursor-not-allowed data-[disabled]:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] data-[disabled]:border-[var(--orbit-field-disabled-border,var(--orbit-border))] data-[disabled]:text-[var(--orbit-muted-foreground)]",
    "[.dark_&]:data-[disabled]:bg-[var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))] [.dark_&]:data-[disabled]:border-[var(--orbit-field-disabled-border,var(--orbit-border))]",
    // Read-only: the same grey as disabled, with the text and border of a ready field
    "[&[data-readonly]:not([data-disabled])]:cursor-default",
    "[&[data-readonly]:not([data-disabled])]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&[data-readonly]:not([data-disabled])]:bg-[var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
    // Hover mixes some of the text colour into the border. Focus, error and disabled have borders of their own
    "[@media(hover:hover)]:[&:hover:not([data-readonly])]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
      // Same heights as Input: 36 / 44 / 56px on phones, 32 / 40 / 48px from md up.
      // Corner shape. Without it, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)] [--orbit-control-inset:0rem]",
        pill: "[--orbit-control-radius:9999px] [--orbit-control-inset:0.375rem]",
      },
      size: {
        sm: "h-9 px-[calc(0.75rem+var(--orbit-control-inset,0rem))] text-base md:h-8 md:px-[calc(0.625rem+var(--orbit-control-inset,0rem))] md:text-[13px]",
        default: "h-11 px-[calc(0.875rem+var(--orbit-control-inset,0rem))] text-[17px] md:h-10 md:text-[15px]",
        lg: "h-14 px-[calc(1.25rem+var(--orbit-control-inset,0rem))] text-xl md:h-12 md:px-[calc(1rem+var(--orbit-control-inset,0rem))] md:text-[17px]",
      },
    },
    defaultVariants: { variant: "glass", size: "default" },
  }
);

export interface SelectTriggerProps
  extends WithClassName<SelectPrimitive.Trigger.Props>,
    VariantProps<typeof selectTriggerVariants> {
  /** Replace the chevron. Pass null to hide it. */
  icon?: React.ReactNode;
}

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, variant, size, shape, icon, children, ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      data-slot="select-trigger"
      className={cn(selectTriggerVariants({ variant, size, shape }), className)}
      {...props}
    >
      {children}
      {icon !== null && (
        <SelectPrimitive.Icon
          data-slot="select-icon"
          className="flex shrink-0 text-[var(--orbit-muted-foreground)] transition-transform duration-200 group-data-[popup-open]/select-trigger:rotate-180 motion-reduce:transition-none"
        >
          {icon ?? <ChevronDown className="size-4" aria-hidden />}
        </SelectPrimitive.Icon>
      )}
    </SelectPrimitive.Trigger>
  )
);
SelectTrigger.displayName = "SelectTrigger";

// ── Content ──
// Base UI places the list with inline styles. On phones the !important classes
// below override them, so the same element sits at the bottom as a sheet.
const positionerVariants = cva("z-50 outline-none", {
  variants: {
    layout: {
      responsive:
        "max-md:!fixed max-md:!inset-x-0 max-md:!bottom-0 max-md:!top-auto max-md:!left-0 max-md:!right-0 max-md:!transform-none max-md:!w-auto max-md:!h-auto",
      popover: "",
      sheet: "!fixed !inset-x-0 !bottom-0 !top-auto !left-0 !right-0 !transform-none !w-auto !h-auto",
    },
  },
  defaultVariants: { layout: "responsive" },
});

const SHEET_LOOK =
  "rounded-t-[calc(var(--orbit-radius)*2)] rounded-b-none border-b-0 pt-2 pb-[max(0.75rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))] max-h-[calc(var(--orbit-viewport-height,100dvh)*0.75)]";

const selectContentVariants = cva(
  [
    "relative flex flex-col overflow-hidden border border-[var(--orbit-border)] text-[var(--orbit-popover-foreground)] outline-none",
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
          "md:min-w-[var(--anchor-width)] md:max-h-[min(var(--available-height),20rem)] md:rounded-[calc(var(--orbit-radius)*1.1)] md:border-b md:p-1 md:origin-[var(--transform-origin)]",
          "md:data-[open]:animate-[orbit-pop-in_var(--orbit-duration-popover,150ms)_var(--orbit-ease-popover,ease-out)]",
          "md:data-[closed]:animate-[orbit-pop-out_120ms_ease-in_forwards]",
        ].join(" "),
        popover: [
          "min-w-[var(--anchor-width)] max-h-[min(var(--available-height),20rem)] rounded-[calc(var(--orbit-radius)*1.1)] p-1 origin-[var(--transform-origin)]",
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
        glass:
          "bg-[color-mix(in_srgb,var(--orbit-popover)_calc(var(--orbit-surface-opacity,0.92)*100%),transparent)] backdrop-blur-2xl backdrop-saturate-150",
        solid: "bg-[var(--orbit-popover)]",
      },
    },
    defaultVariants: { layout: "responsive", variant: "glass" },
  }
);

type PositionerProps = Pick<
  SelectPrimitive.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding" | "alignItemWithTrigger"
>;

/** Row shape for this list only (global: [data-orbit-shape="pill"]). The list itself stays rounded. */
const ROW_SHAPE = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)]",
  pill: "[--orbit-control-radius:9999px]",
} as const;

export interface SelectContentProps
  extends Omit<WithClassName<SelectPrimitive.Popup.Props>, "title">,
    PositionerProps,
    VariantProps<typeof selectContentVariants> {
  /** Heading of the sheet on phones, e.g. the field's label. Hidden where it is a list. */
  title?: React.ReactNode;
  /** Shape of the rows in the list: "rounded" (default) or "pill". The list itself stays rounded. */
  shape?: "rounded" | "pill";
}

const SelectContent = React.forwardRef<HTMLDivElement, SelectContentProps>(
  (
    {
      className,
      children,
      layout,
      variant,
      shape,
      title,
      side = "bottom",
      sideOffset = 6,
      align = "start",
      alignOffset,
      collisionPadding = 8,
      alignItemWithTrigger = false,
      ...props
    },
    ref
  ) => {
    const resolved: Layout = layout ?? "responsive";
    const sheetOnly = resolved === "responsive" ? "md:hidden" : undefined;
    return (
      <SelectPrimitive.Portal>
        {resolved !== "popover" && (
          <SelectPrimitive.Backdrop
            data-slot="select-backdrop"
            className={cn(
              "orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.40))] backdrop-blur-[2px]",
              sheetOnly
            )}
          />
        )}
        <SelectPrimitive.Positioner
          className={positionerVariants({ layout: resolved })}
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          alignItemWithTrigger={resolved === "popover" ? alignItemWithTrigger : false}
        >
          <SelectPrimitive.Popup
            ref={ref}
            data-slot="select-content"
            data-layout={resolved}
            className={cn(selectContentVariants({ layout: resolved, variant }), shape && ROW_SHAPE[shape], className)}
            {...props}
          >
            {resolved !== "popover" && (
              <div aria-hidden className={cn("flex shrink-0 justify-center pb-1", sheetOnly)}>
                <div className="h-1.5 w-12 rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_25%,transparent)]" />
              </div>
            )}
            {title != null && resolved !== "popover" && (
              <div
                data-slot="select-sheet-title"
                className={cn("shrink-0 px-5 pb-2 pt-1 text-lg font-semibold tracking-tight", sheetOnly)}
              >
                {title}
              </div>
            )}
            <SelectPrimitive.ScrollUpArrow
              data-slot="select-scroll-up"
              className="absolute inset-x-0 top-0 z-[1] flex h-6 items-center justify-center bg-[var(--orbit-popover)] text-[var(--orbit-muted-foreground)] max-md:hidden"
            >
              <ChevronUp className="size-4" aria-hidden />
            </SelectPrimitive.ScrollUpArrow>
            <SelectPrimitive.List
              data-slot="select-list"
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-1",
                resolved === "sheet" && "px-2",
                resolved === "responsive" && "max-md:px-2"
              )}
            >
              {children}
            </SelectPrimitive.List>
            <SelectPrimitive.ScrollDownArrow
              data-slot="select-scroll-down"
              className="absolute inset-x-0 bottom-0 z-[1] flex h-6 items-center justify-center bg-[var(--orbit-popover)] text-[var(--orbit-muted-foreground)] max-md:hidden"
            >
              <ChevronDown className="size-4" aria-hidden />
            </SelectPrimitive.ScrollDownArrow>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    );
  }
);
SelectContent.displayName = "SelectContent";

// ── Items ──
export interface SelectItemProps extends WithClassName<SelectPrimitive.Item.Props> {
  /** A second, quieter line under the label, e.g. "30 days". */
  description?: React.ReactNode;
  /** Something before the label, e.g. an icon. */
  leading?: React.ReactNode;
}

/** One option. 52px rows on phones, 36px from md up. The check sits on the right. */
const SelectItem = React.forwardRef<HTMLDivElement, SelectItemProps>(
  ({ className, children, description, leading, ...props }, ref) => (
    <SelectPrimitive.Item
      ref={ref}
      data-slot="select-item"
      className={cn(
        "relative flex min-h-[52px] cursor-[var(--orbit-cursor,pointer)] select-none items-center gap-3 rounded-[calc(var(--orbit-control-radius,var(--orbit-radius))*0.8)] px-3 py-2 text-base outline-none",
        "md:min-h-9 md:gap-2 md:px-2.5 md:py-1.5 md:text-sm",
        "data-[highlighted]:bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,transparent)]",
        "data-[selected]:font-medium",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      {leading != null && (
        <span className="flex shrink-0 text-[var(--orbit-muted-foreground)] [&_svg]:size-4">{leading}</span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <SelectPrimitive.ItemText data-slot="select-item-text" className="truncate">
          {children}
        </SelectPrimitive.ItemText>
        {description != null && (
          <span
            data-slot="select-item-description"
            className="truncate text-sm font-normal text-[var(--orbit-muted-foreground)] md:text-xs"
          >
            {description}
          </span>
        )}
      </span>
      <SelectPrimitive.ItemIndicator
        data-slot="select-item-indicator"
        className="flex shrink-0 text-[var(--orbit-primary)]"
      >
        <Check className="size-5 md:size-4" aria-hidden />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
);
SelectItem.displayName = "SelectItem";

const SelectLabel = React.forwardRef<HTMLDivElement, WithClassName<SelectPrimitive.GroupLabel.Props>>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.GroupLabel
      ref={ref}
      data-slot="select-label"
      className={cn(
        "px-3 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-[var(--orbit-muted-foreground)] md:px-2.5 md:pt-2",
        className
      )}
      {...props}
    />
  )
);
SelectLabel.displayName = "SelectLabel";

const SelectSeparator = React.forwardRef<HTMLDivElement, WithClassName<SelectPrimitive.Separator.Props>>(
  ({ className, ...props }, ref) => (
    <SelectPrimitive.Separator
      ref={ref}
      data-slot="select-separator"
      className={cn("-mx-1 my-1 h-px bg-[var(--orbit-border)]", className)}
      {...props}
    />
  )
);
SelectSeparator.displayName = "SelectSeparator";

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  selectTriggerVariants,
};
