"use client";

import * as React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * glass-orbit ToggleGroup
 *
 * Buttons joined in one strip, for a setting of what is already on the page: grid or
 * list, text alignment, bold and italic. Icons, text or both:
 *
 * <ToggleGroup aria-label="View" value={view} onValueChange={setView}>
 *   <ToggleGroupItem value="grid"><LayoutGrid /> Grid</ToggleGroupItem>
 *   <ToggleGroupItem value="list"><List /> List</ToggleGroupItem>
 * </ToggleGroup>
 *
 * One choice: the value is a string, and pressing the item that is on does nothing, so
 * one stays chosen. allowEmpty lets people turn it off (the value is then null).
 * Several choices: add `multiple`, and the value is a list of strings.
 *
 * An item with only an icon needs an aria-label, which also makes it square.
 *
 * Mobile first: 44px tall on phones, 40px (size="sm": 32px) from the md breakpoint
 * (768px) up. A strip wider than the screen scrolls sideways. fullWidth shares the row
 * evenly and cuts long text short. shape="pill" rounds the ends, and glass={false} gives
 * a solid surface.
 *
 * Built on Base UI Toggle Group and Toggle: Tab goes into the group, arrow keys move,
 * Home and End jump, Space or Enter presses.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/toggle-group
 */

const toggleGroupVariants = cva(
  [
    "isolate max-w-full align-middle rounded-[var(--orbit-control-radius,var(--orbit-radius))]",
    "bg-[color-mix(in_srgb,var(--orbit-popover)_50%,transparent)] backdrop-blur-md",
    "data-[orbit-glass=off]:bg-[var(--orbit-popover)] data-[orbit-glass=off]:backdrop-blur-none",
    "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
  ].join(" "),
  {
    variants: {
      // Without `shape`, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)]",
        pill: "[--orbit-control-radius:9999px]",
      },
      fullWidth: {
        true: "flex w-full",
        // Wider than the screen: it scrolls sideways. shrink-0, so text beside it gives way first
        false: "inline-flex shrink-0 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      },
    },
    defaultVariants: { fullWidth: false },
  }
);

const toggleGroupItemVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-[var(--orbit-cursor,pointer)] select-none items-center justify-center gap-2 whitespace-nowrap font-medium outline-none",
    // Neighbours share one line; the item that is on draws its own over it
    "-ms-px border border-[color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))] first:ms-0",
    "first:rounded-s-[var(--orbit-control-radius,var(--orbit-radius))] last:rounded-e-[var(--orbit-control-radius,var(--orbit-radius))]",
    "text-[var(--orbit-muted-foreground)] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    "transition-[background-color,border-color,color] duration-[var(--orbit-duration-press,200ms)] ease-[var(--orbit-ease-press,cubic-bezier(0.4,0,0.2,1))] motion-reduce:transition-none",
    // Only where there is a real pointer, so an item does not stay grey after a tap
    "[@media(hover:hover)]:hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_5%,transparent)] [@media(hover:hover)]:hover:text-[var(--orbit-foreground)]",
    "data-[pressed]:z-10 data-[pressed]:border-[color-mix(in_srgb,var(--orbit-primary)_60%,var(--orbit-popover))]",
    "data-[pressed]:bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)]",
    "data-[pressed]:text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]",
    "[@media(hover:hover)]:data-[pressed]:hover:bg-[color-mix(in_srgb,var(--orbit-primary)_18%,transparent)]",
    "[@media(hover:hover)]:data-[pressed]:hover:text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]",
    // The focus line sits inside the strip: a 1px border and a 1px inset ring
    "focus-visible:z-20 focus-visible:border-[var(--orbit-ring)] focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)]",
    "data-[pressed]:focus-visible:z-20 data-[pressed]:focus-visible:border-[var(--orbit-ring)]",
    "data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-11 text-[15px] md:h-8 md:text-[13px]",
        default: "h-11 text-[15px] md:h-10 md:text-sm",
      },
      iconOnly: { true: "", false: "px-4" },
      fullWidth: { true: "min-w-0 flex-1", false: "" },
    },
    compoundVariants: [
      { size: "default", iconOnly: true, className: "w-12 px-0 md:w-10" },
      { size: "sm", iconOnly: true, className: "w-12 px-0 md:w-8" },
      { size: "default", iconOnly: false, className: "md:px-3.5" },
      { size: "sm", iconOnly: false, className: "md:px-2.5" },
      // The items share the row, so the padding only counts when it is tight
      { fullWidth: true, iconOnly: false, className: "px-2 md:px-2" },
    ],
    defaultVariants: { size: "default", iconOnly: false, fullWidth: false },
  }
);

type Size = NonNullable<VariantProps<typeof toggleGroupItemVariants>["size"]>;

const ToggleGroupContext = React.createContext<{ size: Size; fullWidth: boolean }>({
  size: "default",
  fullWidth: false,
});

type Details = ToggleGroupPrimitive.ChangeEventDetails;

interface ToggleGroupBaseProps
  extends Omit<ToggleGroupPrimitive.Props, "className" | "value" | "defaultValue" | "onValueChange" | "multiple" | "orientation"> {
  className?: string;
  /** 40px (default) or 32px tall from 768px up. Both are 44px on phones. */
  size?: Size;
  /** Corner shape of the strip. Default: the app's --orbit-shape, else rounded. */
  shape?: "rounded" | "pill";
  /** As wide as its container, every item the same width. */
  fullWidth?: boolean;
  /** Frosted surface (default) or solid. */
  glass?: boolean;
}

export type ToggleGroupProps<Value extends string = string> = ToggleGroupBaseProps &
  (
    | {
        multiple?: false;
        /** Let people turn the chosen item off. The value is then null. Default false. */
        allowEmpty?: false;
        value?: Value | null;
        defaultValue?: Value | null;
        onValueChange?: (value: Value, details: Details) => void;
      }
    | {
        multiple?: false;
        allowEmpty: true;
        value?: Value | null;
        defaultValue?: Value | null;
        onValueChange?: (value: Value | null, details: Details) => void;
      }
    | {
        /** Several items can be on. The value is then a list. */
        multiple: true;
        allowEmpty?: boolean;
        value?: readonly Value[];
        defaultValue?: readonly Value[];
        onValueChange?: (value: Value[], details: Details) => void;
      }
  );

/** One value, null or a list, as the list Base UI wants. undefined stays undefined (uncontrolled). */
function toList(value: string | readonly string[] | null | undefined): readonly string[] | undefined {
  if (value === undefined) return undefined;
  if (value === null) return [];
  return typeof value === "string" ? [value] : value;
}

const ToggleGroupRoot = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  (
    {
      className,
      size = "default",
      shape,
      fullWidth = false,
      glass = true,
      multiple = false,
      allowEmpty = false,
      value,
      defaultValue,
      onValueChange,
      ...props
    },
    ref
  ) => {
    const change = onValueChange as ((value: string | string[] | null, details: Details) => void) | undefined;
    const context = React.useMemo(() => ({ size, fullWidth }), [size, fullWidth]);
    return (
      <ToggleGroupContext.Provider value={context}>
        <ToggleGroupPrimitive
          ref={ref}
          data-slot="toggle-group"
          data-size={size}
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(toggleGroupVariants({ shape, fullWidth }), className)}
          {...props}
          multiple={multiple}
          value={toList(value)}
          defaultValue={toList(defaultValue)}
          onValueChange={(next, details) => {
            if (multiple) return change?.(next, details);
            // Base UI lets the last one go off; a view should stay chosen
            if (next.length === 0 && !allowEmpty) return details.cancel();
            change?.(next[0] ?? null, details);
          }}
        />
      </ToggleGroupContext.Provider>
    );
  }
);
ToggleGroupRoot.displayName = "ToggleGroup";

/** The strip. Name it with aria-label or aria-labelledby. */
const ToggleGroup = ToggleGroupRoot as unknown as {
  <Value extends string = string>(props: ToggleGroupProps<Value> & React.RefAttributes<HTMLDivElement>): React.JSX.Element;
  displayName?: string;
};

/** Puts each run of plain text in a span that can be cut short. Icons and elements stay as they are. */
function truncateText(parts: React.ReactNode[]) {
  const out: React.ReactNode[] = [];
  let text = "";
  const flush = () => {
    if (text.trim()) out.push(<span key={`text-${out.length}`} className="min-w-0 truncate">{text}</span>);
    text = "";
  };
  for (const part of parts) {
    if (typeof part === "string" || typeof part === "number") text += part;
    else {
      flush();
      out.push(part);
    }
  }
  flush();
  return out;
}

export interface ToggleGroupItemProps extends Omit<TogglePrimitive.Props, "className" | "value"> {
  className?: string;
  /** What the group's value holds when this item is on. Not an empty string. */
  value: string;
}

/** One button. With only an icon in it, give it an aria-label: it is then square. */
const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  ({ className, children, ...props }, ref) => {
    const { size, fullWidth } = React.useContext(ToggleGroupContext);
    const parts = React.Children.toArray(children);
    const iconOnly = props["aria-label"] != null && parts.length === 1 && React.isValidElement(parts[0]);
    return (
      <TogglePrimitive
        ref={ref}
        data-slot="toggle-group-item"
        className={cn(toggleGroupItemVariants({ size, fullWidth, iconOnly }), className)}
        {...props}
      >
        {fullWidth ? truncateText(parts) : children}
      </TogglePrimitive>
    );
  }
);
ToggleGroupItem.displayName = "ToggleGroupItem";

export { ToggleGroup, ToggleGroupItem, toggleGroupVariants, toggleGroupItemVariants };
