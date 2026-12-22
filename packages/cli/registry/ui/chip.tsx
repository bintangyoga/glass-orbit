"use client";

import * as React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Chip
 *
 * Filter chips turn on and off, any number of them, with a check mark and a count:
 *
 * <ChipGroup aria-label="Status" value={status} onValueChange={setStatus}>
 *   <Chip value="open" count={12}>Open</Chip>
 *   <Chip value="done" count={48}>Done</Chip>
 * </ChipGroup>
 *
 * Removable chips show what is applied right now, and the X takes one off:
 *
 * <ChipList aria-label="Applied filters">
 *   <RemovableChip label="Due this week" onRemove={() => remove("due")} />
 * </ChipList>
 *
 * Mobile first: chips are 36px tall on phones with a 44px touch area, 32px from the md
 * breakpoint (768px) up. On phones a ChipGroup is one row that scrolls sideways and
 * fades only on a side that has more; from md up it wraps. `scroll` keeps one row
 * everywhere, scroll={false} always wraps. To let the row run to the screen edge, set
 * --orbit-chip-bleed to the page's side padding: className="[--orbit-chip-bleed:1rem]".
 *
 * On phones the whole removable chip is the button. After a removal the focus goes to
 * the next chip. glass={false} gives solid chips, shape="rounded" squarer ones.
 *
 * ChipGroup is built on Base UI Toggle Group and Toggle: Tab goes into the group, arrow
 * keys move, Home and End jump, Space or Enter presses.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/chip
 */

const chipVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center whitespace-nowrap border font-medium outline-none",
    "backdrop-blur-md [[data-orbit-glass=off]_&]:backdrop-blur-none data-[orbit-glass=off]:backdrop-blur-none",
    // What shows through the tint: the page (glass) or a solid surface
    "[--orbit-chip-base:color-mix(in_srgb,var(--orbit-popover)_50%,transparent)]",
    "[[data-orbit-glass=off]_&]:[--orbit-chip-base:var(--orbit-popover)] data-[orbit-glass=off]:[--orbit-chip-base:var(--orbit-popover)]",
    "transition-[background-color,border-color,color,box-shadow,padding] duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))] motion-reduce:transition-none",
  ].join(" "),
  {
    variants: {
      variant: {
        filter: [
          "cursor-[var(--orbit-cursor,pointer)] border-[color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))] bg-[var(--orbit-chip-base)] text-[var(--orbit-foreground)]",
          // Only where there is a real pointer, so a chip does not stay grey after a tap
          "[@media(hover:hover)]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,var(--orbit-chip-base))]",
          "data-[pressed]:border-[color-mix(in_srgb,var(--orbit-primary)_60%,var(--orbit-popover))]",
          "data-[pressed]:bg-[color-mix(in_srgb,var(--orbit-primary)_12%,var(--orbit-chip-base))]",
          "data-[pressed]:text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]",
          "[@media(hover:hover)]:data-[pressed]:hover:bg-[color-mix(in_srgb,var(--orbit-primary)_20%,var(--orbit-chip-base))]",
          "focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
          "data-[pressed]:focus-visible:border-[var(--orbit-ring)]",
          "data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        ].join(" "),
        removable: [
          // Never wider than its row: a long label is cut short
          "max-w-full",
          "border-[color-mix(in_srgb,var(--orbit-primary)_43%,var(--orbit-popover))] bg-[color-mix(in_srgb,var(--orbit-primary)_12%,var(--orbit-chip-base))] text-[var(--orbit-foreground)]",
          "data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[disabled]:[&_button]:text-inherit",
        ].join(" "),
      },
      shape: {
        pill: "[--orbit-chip-radius:9999px]",
        rounded: "[--orbit-chip-radius:calc(var(--orbit-radius)*0.75)]",
      },
      size: {
        default: "h-9 gap-2 rounded-[var(--orbit-chip-radius)] text-[15px] md:h-8 md:text-[13px]",
        // The small chip inside a field (MultiSelect, TagInput)
        field: "backdrop-blur-none [--orbit-chip-base:transparent] h-8 gap-[3px] rounded-[var(--orbit-chip-radius)] ps-[7px] pe-[3px] text-[15px] md:h-7 md:text-[13px]",
      },
    },
    compoundVariants: [
      { size: "default", variant: "filter", className: "px-3 data-[pressed]:ps-[9px] md:px-2.5 md:data-[pressed]:ps-[7px]" },
      { size: "default", variant: "removable", className: "gap-[3px] ps-[13px] pe-1 md:ps-[11px] md:pe-[3px]" },
    ],
    defaultVariants: { variant: "filter", shape: "pill", size: "default" },
  }
);

/** The X in a removable chip: 20px to look at, 24px to press. On phones it covers the whole chip, 44px tall. */
const chipRemoveClassName = [
  "flex size-5 shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-full outline-none",
  "text-[color-mix(in_srgb,var(--orbit-muted-foreground)_78%,var(--orbit-foreground))] [&_svg]:size-3.5",
  "after:absolute after:inset-x-0 after:-inset-y-[5px] after:content-[''] md:relative md:after:-inset-0.5",
  "[@media(hover:hover)]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)] [@media(hover:hover)]:hover:text-[var(--orbit-foreground)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:cursor-not-allowed disabled:text-inherit",
].join(" ");

/** Which sides of a sideways scroller have more to show. 1px of slack, for fractional widths. */
export function hiddenSides(
  { scrollLeft, scrollWidth, clientWidth }: Pick<HTMLElement, "scrollLeft" | "scrollWidth" | "clientWidth">,
  rtl = false
) {
  const room = scrollWidth - clientWidth;
  // Right to left, scrollLeft runs from 0 down to -room
  const left = rtl ? room + scrollLeft : scrollLeft;
  return { left: left > 1, right: room - left > 1 };
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

const SCROLL_ROW = {
  always: [
    "flex-nowrap overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    // Padding taken back by a margin: room for the 44px touch area and the focus ring, which a scroller cuts off
    "-my-1.5 py-1.5 -mx-[max(4px,var(--orbit-chip-bleed,0px))] px-[max(4px,var(--orbit-chip-bleed,0px))] scroll-px-8",
    "[mask-image:linear-gradient(to_right,transparent,#000_var(--orbit-chip-fade-left,0px),#000_calc(100%-var(--orbit-chip-fade-right,0px)),transparent)]",
    "data-[more-left]:[--orbit-chip-fade-left:2rem] data-[more-right]:[--orbit-chip-fade-right:2rem]",
  ].join(" "),
  phone: [
    "max-md:flex-nowrap max-md:overflow-x-auto max-md:overscroll-x-contain max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden",
    "max-md:-my-1.5 max-md:py-1.5 max-md:-mx-[max(4px,var(--orbit-chip-bleed,0px))] max-md:px-[max(4px,var(--orbit-chip-bleed,0px))] max-md:scroll-px-8",
    "max-md:[mask-image:linear-gradient(to_right,transparent,#000_var(--orbit-chip-fade-left,0px),#000_calc(100%-var(--orbit-chip-fade-right,0px)),transparent)]",
    "max-md:data-[more-left]:[--orbit-chip-fade-left:2rem] max-md:data-[more-right]:[--orbit-chip-fade-right:2rem]",
  ].join(" "),
};

/** Classes for the row: wraps, scrolls on phones, or scrolls everywhere. */
const rowClass = (scroll: boolean | undefined) =>
  cn("flex flex-wrap items-center gap-2", scroll === undefined ? SCROLL_ROW.phone : scroll && SCROLL_ROW.always);

/** Keeps data-more-left / data-more-right on the row in step with what is out of view. */
function useScrollRow(forwardedRef: React.ForwardedRef<HTMLDivElement>, enabled: boolean) {
  const rowRef = React.useRef<HTMLDivElement | null>(null);
  const ref = React.useCallback(
    (node: HTMLDivElement | null) => {
      rowRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );
  const measure = React.useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const more = enabled ? hiddenSides(row, getComputedStyle(row).direction === "rtl") : { left: false, right: false };
    row.toggleAttribute("data-more-left", more.left);
    row.toggleAttribute("data-more-right", more.right);
  }, [enabled]);

  // After every render, because a chip that grows or goes changes the width of the row's content
  useIsoLayoutEffect(measure);
  React.useEffect(() => {
    const row = rowRef.current;
    if (!row || !enabled) return;
    row.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(row);
    for (const chip of Array.from(row.children)) observer?.observe(chip);
    return () => {
      row.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  });
  return ref;
}

/** A chip reached with the keyboard scrolls into view. Not on a press: it would move under the pointer. */
function scrollToFocused(event: React.FocusEvent<HTMLElement>) {
  const chip = event.target;
  if (chip !== event.currentTarget && chip.matches(":focus-visible")) {
    chip.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

type RowProps = {
  /** One row that scrolls sideways. Default: on phones only. true: everywhere. false: always wrap. */
  scroll?: boolean;
  /** Frosted chips (default) or solid. */
  glass?: boolean;
};

const ChipShapeContext = React.createContext<"pill" | "rounded">("pill");

export interface ChipGroupProps<Value extends string = string>
  extends Omit<ToggleGroupPrimitive.Props<Value>, "className" | "multiple" | "orientation">,
    RowProps {
  className?: string;
  /** "pill" (default) or "rounded" chips. */
  shape?: "pill" | "rounded";
}

const ChipGroupRoot = React.forwardRef<HTMLDivElement, ChipGroupProps>(
  ({ className, scroll, glass = true, shape = "pill", onFocus, ...props }, forwardedRef) => {
    const ref = useScrollRow(forwardedRef, scroll !== false);
    return (
      <ChipShapeContext.Provider value={shape}>
        <ToggleGroupPrimitive
          ref={ref}
          data-slot="chip-group"
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(rowClass(scroll), className)}
          {...props}
          multiple
          onFocus={(event) => {
            onFocus?.(event);
            scrollToFocused(event);
          }}
        />
      </ChipShapeContext.Provider>
    );
  }
);
ChipGroupRoot.displayName = "ChipGroup";

/** A row of filter chips. The value is the list of chips that are on. Name it with aria-label. */
const ChipGroup = ChipGroupRoot as unknown as {
  <Value extends string = string>(props: ChipGroupProps<Value> & React.RefAttributes<HTMLDivElement>): React.JSX.Element;
  displayName?: string;
};

export interface ChipProps extends Omit<TogglePrimitive.Props, "className"> {
  className?: string;
  /** What the group's value holds when this chip is on. Not an empty string. */
  value?: string;
  /** How many there are, after the label. Read out with it: "Open, 12". */
  count?: React.ReactNode;
  /** Something before the label. The check mark takes its place while the chip is on. */
  icon?: React.ReactNode;
}

/** A chip that turns on and off. In a ChipGroup it needs a value; alone it takes `pressed` and onPressedChange. */
const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, count, icon, children, ...props }, ref) => {
    const shape = React.useContext(ChipShapeContext);
    return (
      <TogglePrimitive
        ref={ref}
        data-slot="chip"
        className={cn(chipVariants({ variant: "filter", shape }), "group/chip gap-0", className)}
        {...props}
      >
        {/* 44px touch area on phones, nothing drawn */}
        <span aria-hidden className="absolute inset-x-0 -inset-y-[5px] md:hidden" />
        {icon != null && (
          <span
            aria-hidden
            data-slot="chip-icon"
            className="mr-1.5 flex shrink-0 text-[var(--orbit-muted-foreground)] group-data-[pressed]/chip:hidden [&_svg]:size-4 md:[&_svg]:size-3.5"
          >
            {icon}
          </span>
        )}
        <span
          aria-hidden
          data-slot="chip-check"
          className={cn(
            "flex w-0 shrink-0 overflow-hidden opacity-0 group-data-[pressed]/chip:w-[22px] group-data-[pressed]/chip:opacity-100 md:group-data-[pressed]/chip:w-5",
            icon == null &&
              "transition-[width,opacity] duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))] motion-reduce:transition-none"
          )}
        >
          <Check className="size-4 shrink-0 md:size-3.5" />
        </span>
        {children}
        {count != null && (
          <>
            <span className="sr-only">, </span>
            <span
              data-slot="chip-count"
              className="ms-1.5 font-normal tabular-nums text-[var(--orbit-muted-foreground)] group-data-[pressed]/chip:text-inherit"
            >
              {count}
            </span>
          </>
        )}
      </TogglePrimitive>
    );
  }
);
Chip.displayName = "Chip";

export interface ChipListProps extends Omit<useRender.ComponentProps<"div">, "ref">, RowProps {}

/** A row for removable chips: wraps by default, `scroll` keeps it to one row. Name it with aria-label. */
const ChipList = React.forwardRef<HTMLDivElement, ChipListProps>(
  ({ className, scroll = false, glass = true, render, onFocus, ...props }, forwardedRef) => {
    const ref = useScrollRow(forwardedRef, scroll);
    return useRender({
      defaultTagName: "div",
      render,
      ref,
      props: {
        role: "group",
        // Takes the focus when its last chip goes
        tabIndex: -1,
        "data-slot": "chip-list",
        "data-chips": "",
        "data-orbit-glass": glass ? undefined : "off",
        className: cn(rowClass(scroll), "outline-none", className),
        ...props,
        onFocus: (event: React.FocusEvent<HTMLDivElement>) => {
          onFocus?.(event);
          scrollToFocused(event);
        },
      },
    });
  }
);
ChipList.displayName = "ChipList";

/**
 * Where the focus goes when a chip is taken off: the next chip's X, the one before, then
 * whatever is marked data-chips-fallback, then the row itself.
 */
export function focusAfterRemove(root: HTMLElement, button: Element) {
  const buttons = Array.from(root.querySelectorAll<HTMLElement>('[data-slot="chip-remove"]'));
  const index = buttons.indexOf(button as HTMLElement);
  return (
    (index >= 0 ? (buttons[index + 1] ?? buttons[index - 1]) : undefined) ??
    root.querySelector<HTMLElement>("[data-chips-fallback]") ??
    root
  );
}

export interface RemovableChipProps
  extends Omit<useRender.ComponentProps<"span">, "ref" | "children">,
    Omit<VariantProps<typeof chipVariants>, "variant"> {
  /** The words on the chip. */
  label: React.ReactNode;
  /** The X was pressed. Take the chip out of your list here. */
  onRemove: () => void;
  /** Name of the X for screen readers. Default "Remove " and the label, when the label is text. */
  removeLabel?: string;
  disabled?: boolean;
  /** Frosted (default) or solid. */
  glass?: boolean;
  /** Props for the X, e.g. tabIndex. */
  removeProps?: Omit<React.ComponentPropsWithoutRef<"button">, "children" | "type" | "disabled">;
}

/** A chip for something that is applied or chosen, with an X to take it off. On phones the whole chip is the button. */
const RemovableChip = React.forwardRef<HTMLSpanElement, RemovableChipProps>(
  (
    { className, label, onRemove, removeLabel, disabled = false, glass = true, shape, size, removeProps, render, ...props },
    ref
  ) => {
    const text = typeof label === "string" || typeof label === "number" ? `Remove ${label}` : "Remove";
    const remove = (event: React.MouseEvent<HTMLButtonElement>) => {
      removeProps?.onClick?.(event);
      if (event.defaultPrevented) return;
      const button = event.currentTarget;
      const root = button.closest<HTMLElement>("[data-chips]");
      const next = root && focusAfterRemove(root, button);
      onRemove();
      // Still there (the app kept the chip): the focus never left it
      requestAnimationFrame(() => {
        if (!button.isConnected) next?.focus();
      });
    };
    return useRender({
      defaultTagName: "span",
      render,
      ref,
      props: {
        "data-slot": "removable-chip",
        "data-disabled": disabled ? "" : undefined,
        "data-orbit-glass": glass ? undefined : "off",
        className: cn(chipVariants({ variant: "removable", shape, size }), className),
        ...props,
        children: (
          <>
            <span data-slot="chip-label" className="min-w-0 truncate">
              {label}
            </span>
            <button
              type="button"
              aria-label={removeLabel ?? text}
              data-slot="chip-remove"
              {...removeProps}
              disabled={disabled}
              onClick={remove}
              className={cn(chipRemoveClassName, size === "field" && "after:-inset-y-[7px]", removeProps?.className)}
            >
              <X aria-hidden />
            </button>
          </>
        ),
      },
    });
  }
);
RemovableChip.displayName = "RemovableChip";

export { ChipGroup, Chip, ChipList, RemovableChip, chipVariants, chipRemoveClassName };
