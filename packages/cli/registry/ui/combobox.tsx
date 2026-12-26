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
 * <Combobox items={products} itemToStringLabel={(p) => p.name} itemToKeywords={(p) => p.sku}>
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
 * the top, big rows (52px) and room for the keyboard (--orbit-keyboard-inset). Pull it
 * down by the grab bar or the title to close it (swipeToClose={false} turns that off). From
 * the md breakpoint (768px) up it is a glass list under the trigger. The search box
 * takes focus when it opens and filters as people type, accents ignored: by the
 * item's label and by its keywords (itemToKeywords, or a `keywords` field on the
 * item). For a search on your server, pass filter={null}, listen to
 * onInputValueChange and swap `items`; ComboboxStatus says "Loading…" to screen
 * readers. Items can be any object: pass itemToStringLabel and, when objects are
 * rebuilt between renders, isItemEqualToValue. `multiple` picks several.
 * Groups: items as [{ value: "Tops", items: [...] }] with ComboboxGroup and
 * ComboboxGroupLabel. Keyboard: typing highlights the first match, arrows move,
 * Enter picks, Escape closes.
 *
 * In a <form>, `name` posts the item's `value` or `id` (itemToStringValue changes it).
 *
 * Built on Base UI Combobox. The animations use the `motion` styles.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/combobox
 */

type WithClassName<P> = Omit<P, "className"> & { className?: string };
type Layout = "responsive" | "popover" | "sheet";

const DESKTOP_QUERY = "(min-width: 768px)";

type Keywords = string | readonly string[] | null | undefined;

/** True when `contains` finds the query in one of the keywords. */
export function matchesKeywords(
  keywords: Keywords,
  query: string,
  contains: (text: string, query: string) => boolean
) {
  if (!keywords) return false;
  return (typeof keywords === "string" ? [keywords] : keywords).some((word) => contains(word, query));
}

/** What a form posts for an item: its `value`, else its `id`, else the item itself (objects as JSON). */
export function comboboxFormValue(item: unknown): string {
  let value = item;
  if (item && typeof item === "object") {
    const { value: own, id } = item as { value?: unknown; id?: unknown };
    value = own ?? id ?? item;
  }
  if (value == null) return "";
  return typeof value === "string" ? value : (JSON.stringify(value) ?? String(value));
}

const CloseContext = React.createContext<() => void>(() => {});

export type ComboboxProps<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
> = ComboboxPrimitive.Root.Props<Value, Multiple, Item> & {
  /**
   * More text the search looks in besides the label, e.g. (p) => p.sku or (p) => [p.sku, p.barcode].
   * Default: the item's own `keywords` field, if it has one. Not used when you pass `filter`.
   */
  itemToKeywords?: (item: Item) => Keywords;
};

/** Same props as Base UI Combobox.Root (items, value, onValueChange, itemToStringLabel, filter, multiple...), plus itemToKeywords. */
function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>({
  itemToKeywords,
  itemToStringValue = comboboxFormValue,
  filter,
  // Off for a server search: Enter could pick from the results of the previous query
  autoHighlight = filter !== null,
  actionsRef: actionsRefProp,
  ...props
}: ComboboxProps<Value, Multiple, Item>) {
  const ownActionsRef = React.useRef<ComboboxPrimitive.Root.Actions | null>(null);
  const actionsRef = actionsRefProp ?? ownActionsRef;
  const close = React.useCallback(() => actionsRef.current?.close(), [actionsRef]);

  const { contains } = ComboboxPrimitive.useFilter({ locale: props.locale });
  const search = (item: Item, query: string, itemToString?: (item: Item) => string) =>
    contains(item, query, itemToString) ||
    matchesKeywords(
      itemToKeywords ? itemToKeywords(item) : (item as { keywords?: Keywords } | null)?.keywords,
      query,
      contains
    );

  return (
    <CloseContext.Provider value={close}>
      <ComboboxPrimitive.Root<Value, Multiple, Item>
        {...props}
        filter={filter === undefined ? search : filter}
        autoHighlight={autoHighlight}
        itemToStringValue={itemToStringValue}
        actionsRef={actionsRef}
      />
    </CloseContext.Provider>
  );
}
Combobox.displayName = "Combobox";

const LayoutContext = React.createContext<Layout>("responsive");

/**
 * Pointer handlers for the grab bar and title, the same as in Popover: the sheet follows
 * the finger and closes when pulled down far or fast enough, otherwise it springs back.
 */
function useSwipeToClose(contentRef: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const close = React.useContext(CloseContext);
  const drag = React.useRef<{ startY: number; startTime: number; dy: number } | null>(null);

  if (!enabled) return {};

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = contentRef.current;
    if (!node || event.button !== 0) return;
    if (node.dataset.layout !== "sheet" && window.matchMedia(DESKTOP_QUERY).matches) return;
    if ((event.target as HTMLElement).closest("button, a, input, select, textarea, [contenteditable]")) return;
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
        // Not while a new pull is under way
        if (drag.current) return;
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

const comboboxTriggerVariants = cva(
  [
    "group/combobox-trigger cursor-[var(--orbit-cursor,pointer)] flex w-full min-w-0 items-center justify-between gap-2 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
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
  "rounded-t-[calc(var(--orbit-radius)*2)] rounded-b-none border-b-0 pt-2 pb-[max(0.75rem,var(--orbit-safe-bottom,env(safe-area-inset-bottom)))] h-[min(calc((var(--orbit-viewport-height,100dvh)-var(--orbit-keyboard-inset,0px))*0.85),43rem)]";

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
  /** Label of the X that empties the search box while someone types. Default "Clear search". */
  clearLabel?: string;
  /** Text of the button under the list that removes the choice, shown once something is picked. Default "Clear selection". Pass null for none. */
  clearSelectionLabel?: React.ReactNode;
  /** The X in the corner of the sheet on phones. Default true. */
  showCloseButton?: boolean;
  /** Label of that X, for screen readers. Default "Close". */
  closeLabel?: string;
  /** Let people pull the sheet down by its grab bar or title to close it. Default true. */
  swipeToClose?: boolean;
}

/** Empties the search box the way a person would, so Base UI filters again and keeps the choice. */
function clearSearch(input: HTMLInputElement | null) {
  if (!input) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
  input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }));
  input.focus();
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
      clearSelectionLabel = "Clear selection",
      showCloseButton = true,
      closeLabel = "Close",
      swipeToClose = true,
      side = "bottom",
      sideOffset = 6,
      align = "start",
      alignOffset,
      collisionPadding = 8,
      ...props
    },
    forwardedRef
  ) => {
    const resolved: Layout = layout ?? "responsive";
    const sheetOnly = resolved === "responsive" ? "md:hidden" : undefined;
    const close = React.useContext(CloseContext);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const ref = React.useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );
    const canSwipe = swipeToClose && resolved !== "popover";
    const swipe = useSwipeToClose(contentRef, canSwipe);
    const titleId = React.useId();
    const hasTitle = title != null && resolved !== "popover";
    // The popup is a dialog, so it needs a name: the title, or what the search box says
    const name = hasTitle
      ? { "aria-labelledby": titleId }
      : { "aria-label": typeof title === "string" ? title : (searchLabel ?? searchPlaceholder) };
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
              {...(props["aria-label"] || props["aria-labelledby"] ? null : name)}
              {...props}
            >
              {resolved !== "popover" && (
                <div
                  aria-hidden
                  data-slot="combobox-handle"
                  {...swipe}
                  className={cn(
                    "flex shrink-0 justify-center pb-1",
                    // The grab area: full width, from the top edge of the sheet to the title
                    canSwipe &&
                      "relative cursor-grab touch-none active:cursor-grabbing after:absolute after:inset-x-0 after:-top-2 after:bottom-0 after:content-['']",
                    sheetOnly
                  )}
                >
                  <div className="h-1.5 w-12 rounded-full bg-[color-mix(in_srgb,var(--orbit-foreground)_25%,transparent)]" />
                </div>
              )}
              {(hasTitle || (showCloseButton && resolved !== "popover")) && (
                <div
                  id={hasTitle ? titleId : undefined}
                  data-slot="combobox-sheet-title"
                  {...swipe}
                  className={cn(
                    "min-h-10 shrink-0 px-5 pb-2 pt-1 text-lg font-semibold tracking-tight",
                    canSwipe && "touch-none select-none",
                    showCloseButton && "pr-16",
                    sheetOnly
                  )}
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
                <div className="relative">
                  <Search
                    aria-hidden
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--orbit-muted-foreground)] md:left-2.5"
                  />
                  <ComboboxPrimitive.Input
                    ref={inputRef}
                    data-slot="combobox-input"
                    // Never empty: the X shows when the placeholder does not
                    placeholder={searchPlaceholder || " "}
                    aria-label={searchLabel ?? searchPlaceholder}
                    className={cn(
                      "peer/search h-11 w-full rounded-[calc(var(--orbit-radius)*0.8)] border-0 bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)] pl-10 pr-11 text-base outline-none",
                      "placeholder:text-[var(--orbit-muted-foreground)] focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                      "md:h-9 md:pl-9 md:pr-9 md:text-sm"
                    )}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={clearLabel}
                    data-slot="combobox-clear-search"
                    // Keep the focus (and the phone keyboard) on the search box
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => clearSearch(inputRef.current)}
                    className={cn(
                      "absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-[var(--orbit-muted-foreground)] md:right-0.5 md:size-7",
                      "peer-placeholder-shown/search:hidden",
                      "hover:text-[var(--orbit-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]"
                    )}
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
              {children}
              {clearSelectionLabel != null && (
                <ComboboxPrimitive.Clear
                  tabIndex={0}
                  data-slot="combobox-clear"
                  className={cn(
                    "mt-auto flex min-h-11 shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center border-t border-[var(--orbit-border)] px-5 text-left text-sm text-[var(--orbit-muted-foreground)] md:min-h-9 md:px-3.5",
                    "hover:text-[var(--orbit-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]"
                  )}
                >
                  {clearSelectionLabel}
                </ComboboxPrimitive.Clear>
              )}
              {showCloseButton && resolved !== "popover" && (
                <button
                  type="button"
                  aria-label={closeLabel}
                  data-slot="combobox-close-button"
                  onClick={close}
                  className={cn(
                    "absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-full cursor-[var(--orbit-cursor,pointer)]",
                    "text-[var(--orbit-muted-foreground)] hover:text-[var(--orbit-foreground)]",
                    "bg-[color-mix(in_srgb,var(--orbit-muted)_70%,transparent)] transition-[background-color,transform] active:scale-95",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                    sheetOnly
                  )}
                >
                  <X className="size-5" aria-hidden />
                </button>
              )}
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
