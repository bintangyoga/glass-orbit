"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Combobox
 *
 * A select with a search box, for long lists: products, variants, customers.
 *
 * const products = [
 *   { id: "p1", name: "Sleepsuit Tomat", sku: "SS-TMT" },
 *   { id: "p2", name: "Bib Muslin", sku: "BB-MSL" },
 * ];
 *
 * <Combobox items={products} itemToStringLabel={(p) => p.name}>
 *   <ComboboxTrigger>
 *     <ComboboxValue placeholder="Pilih produk" />
 *   </ComboboxTrigger>
 *   <ComboboxContent title="Produk" searchPlaceholder="Cari nama atau SKU">
 *     <ComboboxEmpty>Tidak ada produk yang cocok.</ComboboxEmpty>
 *     <ComboboxList>
 *       {(p) => (
 *         <ComboboxItem key={p.id} value={p} description={p.sku}>
 *           {p.name}
 *         </ComboboxItem>
 *       )}
 *     </ComboboxList>
 *   </ComboboxContent>
 * </Combobox>
 *
 * Mobile first: on phones the list opens as a bottom sheet with the search box at
 * the top, big rows (52px) and room for the keyboard (--orbit-keyboard-inset); from
 * the md breakpoint (768px) up it is a glass list under the trigger. The search box
 * takes focus when it opens and filters as people type (by the item's label, any
 * accents ignored). For a search on your server, pass filter={null}, listen to
 * onInputValueChange and swap `items`; ComboboxStatus says "Loading…" to screen
 * readers. Items can be any object: pass itemToStringLabel and, when objects are
 * rebuilt between renders, isItemEqualToValue. `multiple` picks several.
 * Groups: items as [{ value: "Tops", items: [...] }] with ComboboxGroup and
 * ComboboxGroupLabel. Keyboard: arrows move, Enter picks, Escape closes.
 *
 * Built on Base UI Combobox. The animations use the `motion` styles.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/combobox
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type Layout = "responsive" | "popover" | "sheet";

/** Same props as Base UI Combobox.Root (items, value, onValueChange, itemToStringLabel, filter, multiple...). */
const Combobox = ComboboxPrimitive.Root;

const LayoutContext = React.createContext<Layout>("responsive");

const comboboxTriggerVariants = cva(
  [
    "group/combobox-trigger cursor-[var(--orbit-cursor,pointer)] flex w-full min-w-0 items-center justify-between gap-2 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))]",
    "text-left text-[var(--orbit-foreground)] whitespace-nowrap select-none",
    "transition-[border-color,box-shadow] duration-150 outline-none",
    "focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "data-[popup-open]:border-[var(--orbit-ring)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)] data-[invalid]:border-[var(--orbit-destructive)]",
    "disabled:cursor-not-allowed disabled:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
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

export interface ComboboxTriggerProps
  extends WithClassName<ComboboxPrimitive.Trigger.Props>,
    VariantProps<typeof comboboxTriggerVariants> {
  /** Replace the chevron. Pass null to hide it. */
  icon?: React.ReactNode;
}

/** A button that looks like Input and shows the picked item. Works inside a Field. */
const ComboboxTrigger = React.forwardRef<HTMLButtonElement, ComboboxTriggerProps>(
  ({ className, variant, size, shape, icon, children, ...props }, ref) => (
    <ComboboxPrimitive.Trigger
      ref={ref}
      data-slot="combobox-trigger"
      className={cn(comboboxTriggerVariants({ variant, size, shape }), className)}
      {...props}
    >
      {children}
      {icon !== null && (
        <ComboboxPrimitive.Icon
          data-slot="combobox-icon"
          className="flex shrink-0 text-[var(--orbit-muted-foreground)] transition-transform duration-200 group-data-[popup-open]/combobox-trigger:rotate-180 motion-reduce:transition-none"
        >
          {icon ?? <ChevronDown className="size-4" aria-hidden />}
        </ComboboxPrimitive.Icon>
      )}
    </ComboboxPrimitive.Trigger>
  )
);
ComboboxTrigger.displayName = "ComboboxTrigger";

export interface ComboboxValueProps extends ComboboxPrimitive.Value.Props {
  className?: string;
}

/** The picked item's label, or `placeholder` while nothing is picked. */
function ComboboxValue({ className, placeholder, children, ...props }: ComboboxValueProps) {
  return (
    <span data-slot="combobox-value" className={cn("min-w-0 flex-1 truncate text-left", className)}>
      <ComboboxPrimitive.Value
        placeholder={<span className="text-[var(--orbit-muted-foreground)]">{placeholder}</span>}
        {...props}
      >
        {children}
      </ComboboxPrimitive.Value>
    </span>
  );
}
ComboboxValue.displayName = "ComboboxValue";

const positionerVariants = cva("z-50 outline-none", {
  variants: {
    layout: {
      responsive:
        "max-md:!fixed max-md:!inset-x-0 max-md:!bottom-[var(--orbit-keyboard-inset,0px)] max-md:!top-auto max-md:!left-0 max-md:!right-0 max-md:!transform-none max-md:!w-auto max-md:!h-auto",
      popover: "",
      sheet:
        "!fixed !inset-x-0 !bottom-[var(--orbit-keyboard-inset,0px)] !top-auto !left-0 !right-0 !transform-none !w-auto !h-auto",
    },
  },
  defaultVariants: { layout: "responsive" },
});

// A fixed height on phones, so the sheet does not jump as the list gets shorter
const SHEET_LOOK =
  "rounded-t-[calc(var(--orbit-radius)*2)] rounded-b-none border-b-0 pt-2 pb-[max(0.75rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))] h-[min(calc((var(--orbit-viewport-height,100dvh)-var(--orbit-keyboard-inset,0px))*0.85),36rem)]";

const comboboxContentVariants = cva(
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
          "md:h-auto md:pt-0 md:pb-0 md:border-b md:w-[max(var(--anchor-width),18rem)] md:max-h-[min(var(--available-height),22rem)] md:rounded-[calc(var(--orbit-radius)*1.1)] md:origin-[var(--transform-origin)]",
          "md:data-[open]:animate-[orbit-pop-in_var(--orbit-duration-popover,150ms)_var(--orbit-ease-popover,ease-out)]",
          "md:data-[closed]:animate-[orbit-pop-out_120ms_ease-in_forwards]",
        ].join(" "),
        popover: [
          "w-[max(var(--anchor-width),18rem)] max-h-[min(var(--available-height),22rem)] rounded-[calc(var(--orbit-radius)*1.1)] origin-[var(--transform-origin)]",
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
  ComboboxPrimitive.Positioner.Props,
  "side" | "sideOffset" | "align" | "alignOffset" | "collisionPadding"
>;

/** Row shape for this list only (global: [data-orbit-shape="pill"]). The list itself stays rounded. */
const ROW_SHAPE = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)]",
  pill: "[--orbit-control-radius:9999px]",
} as const;

export interface ComboboxContentProps
  extends Omit<WithClassName<ComboboxPrimitive.Popup.Props>, "title">,
    PositionerProps,
    VariantProps<typeof comboboxContentVariants> {
  /** Heading of the sheet on phones, e.g. the field's label. Hidden where it is a list. */
  title?: React.ReactNode;
  /** Shape of the rows in the list: "rounded" (default) or "pill". The list itself stays rounded. */
  shape?: "rounded" | "pill";
  /** Placeholder of the search box. Default "Search". */
  searchPlaceholder?: string;
  /** Accessible name of the search box. Defaults to the placeholder. */
  searchLabel?: string;
  /** Label of the button that clears the search. Default "Clear search". */
  clearLabel?: string;
}

const ComboboxContent = React.forwardRef<HTMLDivElement, ComboboxContentProps>(
  (
    {
      className,
      children,
      layout,
      variant,
      shape,
      title,
      searchPlaceholder = "Search",
      searchLabel,
      clearLabel = "Clear search",
      side = "bottom",
      sideOffset = 6,
      align = "start",
      alignOffset,
      collisionPadding = 8,
      ...props
    },
    ref
  ) => {
    const resolved: Layout = layout ?? "responsive";
    const sheetOnly = resolved === "responsive" ? "md:hidden" : undefined;
    return (
      <LayoutContext.Provider value={resolved}>
        <ComboboxPrimitive.Portal>
          {resolved !== "popover" && (
            <ComboboxPrimitive.Backdrop
              data-slot="combobox-backdrop"
              className={cn(
                "orbit-overlay fixed inset-0 z-50 bg-[color:var(--orbit-overlay,rgb(0_0_0/0.40))] backdrop-blur-[2px]",
                sheetOnly
              )}
            />
          )}
          <ComboboxPrimitive.Positioner
            className={positionerVariants({ layout: resolved })}
            side={side}
            sideOffset={sideOffset}
            align={align}
            alignOffset={alignOffset}
            collisionPadding={collisionPadding}
          >
            <ComboboxPrimitive.Popup
              ref={ref}
              data-slot="combobox-content"
              data-layout={resolved}
              className={cn(comboboxContentVariants({ layout: resolved, variant }), shape && ROW_SHAPE[shape], className)}
              {...props}
            >
              {resolved !== "popover" && (
                <div aria-hidden className={cn("flex shrink-0 justify-center pb-1", sheetOnly)}>
                  <div className="h-1.5 w-12 rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_25%,transparent)]" />
                </div>
              )}
              {title != null && resolved !== "popover" && (
                <div
                  data-slot="combobox-sheet-title"
                  className={cn("shrink-0 px-5 pb-2 pt-1 text-lg font-semibold tracking-tight", sheetOnly)}
                >
                  {title}
                </div>
              )}
              <div
                data-slot="combobox-search"
                className={cn(
                  "relative shrink-0 border-b border-[var(--orbit-border)]",
                  resolved === "popover" ? "p-1.5" : "px-3 pb-2 max-md:px-3",
                  resolved === "responsive" && "md:p-1.5"
                )}
              >
                <Search
                  aria-hidden
                  className="pointer-events-none absolute left-6 top-1/2 size-4 -translate-y-1/2 text-[var(--orbit-muted-foreground)] md:left-4"
                />
                <ComboboxPrimitive.Input
                  data-slot="combobox-input"
                  placeholder={searchPlaceholder}
                  aria-label={searchLabel ?? searchPlaceholder}
                  className={cn(
                    "h-11 w-full rounded-[calc(var(--orbit-radius)*0.8)] border-0 bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)] pl-10 pr-11 text-base outline-none",
                    "placeholder:text-[var(--orbit-muted-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                    "md:h-9 md:pl-9 md:pr-9 md:text-sm"
                  )}
                />
                <ComboboxPrimitive.Clear
                  aria-label={clearLabel}
                  className={cn(
                    "absolute right-4 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--orbit-muted-foreground)] md:right-2 md:size-7",
                    "hover:text-[var(--orbit-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
                  )}
                >
                  <X aria-hidden className="size-4" />
                </ComboboxPrimitive.Clear>
              </div>
              {children}
            </ComboboxPrimitive.Popup>
          </ComboboxPrimitive.Positioner>
        </ComboboxPrimitive.Portal>
      </LayoutContext.Provider>
    );
  }
);
ComboboxContent.displayName = "ComboboxContent";

/** The scrolling list. Pass a function to render each item of `items`. */
const ComboboxList = React.forwardRef<HTMLDivElement, WithClassName<ComboboxPrimitive.List.Props>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <ComboboxPrimitive.List
        ref={ref}
        data-slot="combobox-list"
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-2 py-2",
          "data-[empty]:hidden",
          layout === "popover" ? "px-1" : "px-2",
          layout === "responsive" && "md:px-1",
          className
        )}
        {...props}
      />
    );
  }
);
ComboboxList.displayName = "ComboboxList";

export interface ComboboxItemProps extends WithClassName<ComboboxPrimitive.Item.Props> {
  /** A second, quieter line under the label, e.g. a SKU or a phone number. */
  description?: React.ReactNode;
  /** Something before the label, e.g. a product photo or an avatar. */
  leading?: React.ReactNode;
}

/** One option. 52px rows on phones, 36px from md up. The check sits on the right. */
const ComboboxItem = React.forwardRef<HTMLDivElement, ComboboxItemProps>(
  ({ className, children, description, leading, ...props }, ref) => (
    <ComboboxPrimitive.Item
      ref={ref}
      data-slot="combobox-item"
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
        <span data-slot="combobox-item-text" className="truncate">
          {children}
        </span>
        {description != null && (
          <span
            data-slot="combobox-item-description"
            className="truncate text-sm font-normal text-[var(--orbit-muted-foreground)] md:text-xs"
          >
            {description}
          </span>
        )}
      </span>
      <ComboboxPrimitive.ItemIndicator data-slot="combobox-item-indicator" className="flex shrink-0 text-[var(--orbit-primary)]">
        <Check className="size-5 md:size-4" aria-hidden />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
);
ComboboxItem.displayName = "ComboboxItem";

const ComboboxGroup = React.forwardRef<HTMLDivElement, WithClassName<ComboboxPrimitive.Group.Props>>(
  ({ className, ...props }, ref) => (
    <ComboboxPrimitive.Group ref={ref} data-slot="combobox-group" className={cn("pb-1", className)} {...props} />
  )
);
ComboboxGroup.displayName = "ComboboxGroup";

const ComboboxGroupLabel = React.forwardRef<HTMLDivElement, WithClassName<ComboboxPrimitive.GroupLabel.Props>>(
  ({ className, ...props }, ref) => (
    <ComboboxPrimitive.GroupLabel
      ref={ref}
      data-slot="combobox-group-label"
      className={cn(
        "px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-[var(--orbit-muted-foreground)] md:px-2.5",
        className
      )}
      {...props}
    />
  )
);
ComboboxGroupLabel.displayName = "ComboboxGroupLabel";

/** Shown in place of the list when nothing matches the search. */
const ComboboxEmpty = React.forwardRef<HTMLDivElement, WithClassName<ComboboxPrimitive.Empty.Props>>(
  ({ className, ...props }, ref) => (
    <ComboboxPrimitive.Empty
      ref={ref}
      data-slot="combobox-empty"
      className={cn(
        "px-4 py-8 text-center text-sm text-[var(--orbit-muted-foreground)] empty:hidden md:py-6",
        className
      )}
      {...props}
    />
  )
);
ComboboxEmpty.displayName = "ComboboxEmpty";

/** Read to screen readers as it changes, e.g. "Loading…" or "12 results". Visible too. */
const ComboboxStatus = React.forwardRef<HTMLDivElement, WithClassName<ComboboxPrimitive.Status.Props>>(
  ({ className, ...props }, ref) => (
    <ComboboxPrimitive.Status
      ref={ref}
      data-slot="combobox-status"
      className={cn("px-4 py-2 text-xs text-[var(--orbit-muted-foreground)] empty:hidden", className)}
      {...props}
    />
  )
);
ComboboxStatus.displayName = "ComboboxStatus";

export {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValue,
};
