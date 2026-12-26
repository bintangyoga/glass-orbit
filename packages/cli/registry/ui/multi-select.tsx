"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { ChipList, RemovableChip, chipRemoveClassName, chipVariants } from "./chip";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  type ComboboxContentProps,
  type ComboboxItemProps,
  type ComboboxProps,
  type ComboboxTriggerProps,
} from "./combobox";
import { useIsDesktop } from "./popover";

/**
 * glass-orbit MultiSelect
 *
 * Choose several from a list you can search. What is chosen shows as chips in the field.
 *
 * <MultiSelect items={categories} value={chosen} onValueChange={setChosen}>
 *   <MultiSelectField placeholder="Choose categories" />
 *   <MultiSelectContent title="Categories" searchPlaceholder="Search categories">
 *     <MultiSelectEmpty>{(query) => `No category matches “${query}”.`}</MultiSelectEmpty>
 *     <MultiSelectList>
 *       {(item) => <MultiSelectItem key={item} value={item}>{item}</MultiSelectItem>}
 *     </MultiSelectList>
 *   </MultiSelectContent>
 * </MultiSelect>
 *
 * Field: overflow="count" (default) keeps one line and shows +3 for the rest,
 * overflow="wrap" lets the field grow.
 *
 * Mobile first: on phones the field is one button, and the list is a bottom sheet with
 * search, the chosen chips, rows of 52px, Clear all and Done. Every tap counts right
 * away; Done only closes, and so does pulling the sheet down by its grab bar or title.
 * From the md breakpoint (768px) up it is a list under the field that stays open while
 * people choose, and the chips have an X.
 *
 * `max` limits how many: the other options turn off and a line says why. The search is
 * the one of Combobox: the label, plus itemToKeywords or a `keywords` field on the item.
 * Items can be objects (itemToStringLabel, isItemEqualToValue) and groups
 * (MultiSelectGroup). In a <form>, `name` posts each item's `value` or `id`, and a reset
 * brings `defaultValue` back.
 *
 * Keyboard: Down or Enter opens, Enter picks and stays open, Escape closes. On the field,
 * Left goes to the chips; there Backspace or Delete takes one off.
 *
 * Built on Combobox (Base UI) with `multiple`.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/multi-select
 */

export interface MultiSelectLabels {
  /** In the sheet's heading and under the list. */
  selected: (count: number) => string;
  /** Above the list, once `max` is reached. */
  limit: (count: number, max: number) => string;
  clearAll: string;
  done: string;
  /** Name of the row of chips, for screen readers. */
  chosen: string;
  /** Name of the X on a chip, for screen readers. */
  remove: (label: string) => string;
  /** Read out when a chip is taken off. */
  removed: (label: string, count: number) => string;
  /** Read out after Clear all. */
  cleared: string;
}

const defaultLabels: MultiSelectLabels = {
  selected: (count) => `${count} selected`,
  limit: (count, max) => `${count} of ${max} chosen. Take one off to choose another.`,
  clearAll: "Clear all",
  done: "Done",
  chosen: "Chosen",
  remove: (label) => `Remove ${label}`,
  removed: (label, count) => `${label} removed, ${count} selected`,
  cleared: "Nothing selected",
};

interface MultiSelectContextValue {
  value: unknown[];
  labelOf: (item: unknown) => string;
  isChosen: (item: unknown) => boolean;
  max: number | undefined;
  query: string;
  glass: boolean;
  labels: MultiSelectLabels;
  remove: (index: number) => void;
  clear: () => void;
  close: () => void;
}

const MultiSelectContext = React.createContext<MultiSelectContextValue | null>(null);

function useMultiSelect(part: string) {
  const context = React.useContext(MultiSelectContext);
  if (!context) throw new Error(`<${part}> must be inside <MultiSelect>.`);
  return context;
}

/** The text of an item: a string, or an object's `label`, else its `value`. */
function defaultLabel(item: unknown): string {
  if (item && typeof item === "object") {
    const { label, value } = item as { label?: unknown; value?: unknown };
    return String(label ?? value ?? "");
  }
  return String(item ?? "");
}

export type MultiSelectProps<Value, Item = Value> = Omit<
  ComboboxProps<Value, true, Item>,
  "multiple" | "value" | "defaultValue" | "onValueChange"
> & {
  value?: readonly Value[];
  defaultValue?: readonly Value[];
  onValueChange?: (value: Value[]) => void;
  /** The most that can be chosen. */
  max?: number;
  /** Frosted field and list (default) or solid. */
  glass?: boolean;
  /** Change any built-in text. */
  labels?: Partial<MultiSelectLabels>;
};

/** Holds the choice. Takes the props of Combobox (items, itemToStringLabel, itemToKeywords, filter, name, disabled...). */
function MultiSelect<Value, Item = Value>({
  value: valueProp,
  defaultValue,
  onValueChange,
  max,
  glass = true,
  labels: labelsProp,
  onInputValueChange,
  actionsRef: actionsRefProp,
  inputRef,
  children,
  ...props
}: MultiSelectProps<Value, Item>) {
  const [own, setOwn] = React.useState<readonly Value[]>(defaultValue ?? []);
  const value = valueProp ?? own;
  const [query, setQuery] = React.useState("");
  const [message, setMessage] = React.useState("");
  const labels = { ...defaultLabels, ...labelsProp };
  const ownActionsRef = React.useRef<ComboboxPrimitive.Root.Actions | null>(null);
  const actionsRef = actionsRefProp ?? ownActionsRef;

  const hiddenRef = React.useRef<HTMLInputElement | null>(null);
  const setHiddenRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      hiddenRef.current = node;
      if (typeof inputRef === "function") inputRef(node);
      else if (inputRef) inputRef.current = node;
    },
    [inputRef]
  );
  // A form reset brings the first choice back
  const [initial] = React.useState(own);
  React.useEffect(() => {
    const owner = hiddenRef.current?.form;
    const reset = (event: Event) => setTimeout(() => !event.defaultPrevented && setOwn(initial), 0);
    owner?.addEventListener("reset", reset);
    return () => owner?.removeEventListener("reset", reset);
  }, [props.form, initial]);

  const { itemToStringLabel, isItemEqualToValue = Object.is } = props;
  const labelOf = (item: unknown) => (itemToStringLabel ? itemToStringLabel(item as Value) : defaultLabel(item));

  const commit = (next: Value[]) => {
    if (props.readOnly) return;
    const taken = value.filter((item) => !next.some((other) => isItemEqualToValue(item, other)));
    // At the limit only taking off is allowed
    if (max !== undefined && next.length > max && next.length > value.length) return;
    setMessage(taken.length === 1 ? labels.removed(labelOf(taken[0]), next.length) : taken.length ? labels.cleared : "");
    if (valueProp === undefined) setOwn(next);
    onValueChange?.(next);
  };

  const context: MultiSelectContextValue = {
    value: value as unknown[],
    labelOf,
    isChosen: (item) => value.some((chosen) => isItemEqualToValue(item as Value, chosen)),
    max,
    query,
    glass,
    labels,
    remove: (index) => commit(value.filter((_, i) => i !== index)),
    clear: () => commit([]),
    close: () => actionsRef.current?.close(),
  };

  return (
    <MultiSelectContext.Provider value={context}>
      <Combobox<Value, true, Item>
        {...props}
        multiple
        value={value}
        onValueChange={(next) => commit(next)}
        onInputValueChange={(next, details) => {
          setQuery(next);
          onInputValueChange?.(next, details);
        }}
        actionsRef={actionsRef}
        inputRef={setHiddenRef}
      >
        {children}
      </Combobox>
      <span role="status" className="sr-only">
        {message}
      </span>
    </MultiSelectContext.Provider>
  );
}
MultiSelect.displayName = "MultiSelect";

/**
 * How many chips fit on one line, with room for "+N" when some do not. At least one:
 * it is cut short when even that is too wide.
 */
export function countThatFits(widths: readonly number[], room: number, gap: number, moreWidth: number) {
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(0, widths.length - 1);
  if (total <= room) return widths.length;
  let used = 0;
  let count = 0;
  for (const width of widths) {
    used += width + gap;
    if (used + moreWidth > room) break;
    count++;
  }
  return Math.max(1, count);
}

/** The label, or the label and its place when two items share it. */
const keyAt = (names: readonly string[], index: number) =>
  names.indexOf(names[index]) === index ? names[index] : `${names[index]}\n${index}`;

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

const CHIP = cn(chipVariants({ variant: "removable", shape: "rounded", size: "field" }), "max-w-full max-md:pe-[7px]");
const MORE =
  "inline-flex h-8 shrink-0 items-center rounded-[calc(var(--orbit-radius)*0.75)] bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] px-2 text-[15px] font-semibold tabular-nums md:h-7 md:text-[13px]";

export interface MultiSelectFieldProps extends Omit<ComboboxTriggerProps, "children" | "size" | "variant"> {
  /** Shown while nothing is chosen. */
  placeholder?: React.ReactNode;
  /** "count" (default): one line, and +3 for what does not fit. "wrap": the field grows. */
  overflow?: "count" | "wrap";
  /** Class of the whole field. The other props go to its button. */
  className?: string;
}

/** The field: a button that opens the list, with the chosen chips on top of it (not in it). Works inside a Field. */
const MultiSelectField = React.forwardRef<HTMLButtonElement, MultiSelectFieldProps>(
  ({ className, placeholder, overflow = "count", onKeyDown, shape, ...props }, forwardedRef) => {
    const { value, labelOf, labels, glass } = useMultiSelect("MultiSelectField");
    const isDesktop = useIsDesktop();
    const triggerRef = React.useRef<HTMLButtonElement | null>(null);
    const ref = React.useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );
    const rowRef = React.useRef<HTMLDivElement | null>(null);
    const rulerRef = React.useRef<HTMLSpanElement | null>(null);
    const names = value.map(labelOf);
    const counting = overflow === "count" && value.length > 1;
    // The server and the first paint show every chip on one clipped line
    const [fits, setFits] = React.useState(Infinity);
    const shown = counting ? Math.min(fits, value.length) : value.length;

    const measure = React.useCallback(() => {
      const row = rowRef.current;
      const ruler = rulerRef.current;
      if (!row || !ruler) return;
      const widths = Array.from(ruler.children, (chip) => (chip as HTMLElement).offsetWidth);
      const more = widths.pop() ?? 0;
      // 5px of padding on the left, 4px between chips
      setFits(countThatFits(widths, row.clientWidth - 5, 4, more));
    }, []);
    const key = names.join("\n");
    useIsoLayoutEffect(() => {
      if (!counting) return;
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      if (rowRef.current) observer.observe(rowRef.current);
      // The ruler changes when a font loads or the chips get their X at 768px
      if (rulerRef.current) observer.observe(rulerRef.current);
      return () => observer.disconnect();
    }, [counting, key, measure]);

    const isRtl = () => !!triggerRef.current && getComputedStyle(triggerRef.current).direction === "rtl";
    const chips = () => Array.from(rowRef.current?.querySelectorAll<HTMLElement>('[data-slot="multi-select-chip"]') ?? []);

    return (
      <div
        data-slot="multi-select-field"
        data-orbit-glass={glass ? undefined : "off"}
        className={cn("group/multi-select relative flex min-h-11 w-full min-w-0 md:min-h-10", className)}
      >
        <ComboboxTrigger
          {...props}
          ref={ref}
          variant={glass ? "glass" : "solid"}
          shape={shape}
          data-slot="multi-select-trigger"
          // Round ends on one line, round corners once it grows
          className={cn(
            "peer/trigger absolute inset-0 h-full rounded-[min(var(--orbit-control-radius,var(--orbit-radius)),1.375rem)] data-[popup-open]:ring-[3px] data-[popup-open]:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)] md:h-full",
            // Glass off on a parent
            "[[data-orbit-glass=off]_&]:[--orbit-field:var(--orbit-background)] [[data-orbit-glass=off]_&]:backdrop-blur-none"
          )}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            // Base UI expects the search box beside the chips, so the way in from the button is ours
            if (event.key !== (isRtl() ? "ArrowRight" : "ArrowLeft") || !isDesktop) return;
            const last = chips().pop();
            if (!last) return;
            event.preventDefault();
            last.focus();
          }}
        >
          <span data-slot="multi-select-value" className="min-w-0 flex-1 truncate">
            {value.length ? (
              <span className="sr-only">{names.join(", ")}</span>
            ) : (
              <span className="text-[var(--orbit-muted-foreground)]">{placeholder}</span>
            )}
          </span>
        </ComboboxTrigger>
        {value.length > 0 && (
          // Presses go through to the button below, except on an X
          <ComboboxPrimitive.Chips
            ref={rowRef}
            data-slot="multi-select-chips"
            aria-label={labels.chosen}
            // On phones the chips are only a picture of what the button already says
            aria-hidden={isDesktop ? undefined : true}
            className={cn(
              "pointer-events-none relative me-9 flex min-w-0 flex-1 items-center gap-1 py-[5px] ps-[5px]",
              "peer-data-[disabled]/trigger:text-[var(--orbit-muted-foreground)]",
              "peer-data-[disabled]/trigger:[&>[data-slot=multi-select-chip]]:border-[color-mix(in_srgb,var(--orbit-primary)_20%,transparent)] peer-data-[disabled]/trigger:[&>[data-slot=multi-select-chip]]:bg-[color-mix(in_srgb,var(--orbit-primary)_6%,transparent)] peer-data-[disabled]/trigger:[&>[data-slot=multi-select-chip]]:text-inherit peer-data-[disabled]/trigger:[&>[data-slot=multi-select-chip]]:opacity-100",
              // clip, not hidden: the focus ring of a chip still shows above and below
              overflow === "wrap" ? "flex-wrap" : "[overflow-x:clip]"
            )}
          >
            {value.slice(0, shown).map((_, index) => (
              <ComboboxPrimitive.Chip
                key={keyAt(names, index)}
                data-slot="multi-select-chip"
                className={cn(
                  CHIP,
                  // Cut short, so +N is never pushed out
                  shown === 1 && "min-w-0 shrink",
                  "focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]"
                )}
                onKeyDown={(event) => {
                  const forward = isRtl() ? "ArrowLeft" : "ArrowRight";
                  const leaves = (event.key === forward && index === shown - 1) || ["Enter", " ", "Escape"].includes(event.key);
                  if (leaves) {
                    event.preventDefault();
                    event.preventBaseUIHandler();
                    // The first Escape only leaves the chips; the next one closes a dialog around the field
                    if (event.key === "Escape") event.stopPropagation();
                    triggerRef.current?.focus();
                  } else if (event.key === "Backspace" || event.key === "Delete") {
                    // Base UI moves to the next chip. When there is none in sight, go on from the end
                    queueMicrotask(() => {
                      if (!rowRef.current?.contains(document.activeElement)) (chips().pop() ?? triggerRef.current)?.focus();
                    });
                  }
                }}
              >
                <span className="min-w-0 truncate">{names[index]}</span>
                <ComboboxPrimitive.ChipRemove
                  aria-label={labels.remove(names[index])}
                  data-slot="multi-select-chip-remove"
                  className={cn(chipRemoveClassName, "pointer-events-auto data-[disabled]:pointer-events-none max-md:hidden")}
                >
                  <X aria-hidden />
                </ComboboxPrimitive.ChipRemove>
              </ComboboxPrimitive.Chip>
            ))}
            {shown < value.length && (
              <span aria-hidden data-slot="multi-select-more" className={MORE}>
                +{value.length - shown}
              </span>
            )}
            {counting && (
              // Every chip at its full width, out of sight, to measure
              <span aria-hidden data-slot="multi-select-ruler" className="invisible absolute left-0 top-0 h-0 w-full overflow-hidden">
                <span ref={rulerRef} className="flex w-max gap-1">
                  {names.map((name, index) => (
                    <span key={index} className={cn(CHIP, "max-w-none")}>
                      {name}
                      <span className="size-5 max-md:hidden" />
                    </span>
                  ))}
                  <span className={MORE}>+{value.length}</span>
                </span>
              </span>
            )}
          </ComboboxPrimitive.Chips>
        )}
      </div>
    );
  }
);
MultiSelectField.displayName = "MultiSelectField";

export interface MultiSelectContentProps
  extends Omit<ComboboxContentProps, "variant" | "clearSelectionLabel"> {
  /** Text of the button that closes the sheet. Default "Done". */
  doneLabel?: React.ReactNode;
}

/** The list with its search box: a bottom sheet on phones, a list under the field from 768px up. */
const MultiSelectContent = React.forwardRef<HTMLDivElement, MultiSelectContentProps>(
  ({ className, children, title, layout = "responsive", doneLabel, ...props }, forwardedRef) => {
    const { value, labelOf, labels, max, glass, remove, clear, close } = useMultiSelect("MultiSelectContent");
    const isDesktop = useIsDesktop();
    const sheet = layout === "sheet" || (layout === "responsive" && !isDesktop);
    const doneRef = React.useRef<HTMLButtonElement | null>(null);
    const listRef = React.useRef<HTMLDivElement | null>(null);
    const count = value.length;
    const names = value.map(labelOf);

    const clearAll = () => {
      clear();
      // The button turns off. Not to the search box on a phone: that would open the keyboard
      if (sheet) doneRef.current?.focus();
      else listRef.current?.closest('[data-slot="multi-select-content"]')?.querySelector<HTMLElement>("input")?.focus();
    };

    return (
      <ComboboxContent
        ref={forwardedRef}
        data-slot="multi-select-content"
        layout={layout}
        variant={glass ? "glass" : "solid"}
        clearSelectionLabel={null}
        title={
          sheet && title != null ? (
            <>
              {title}
              <span data-slot="multi-select-count" className="block text-sm font-normal tracking-normal text-[var(--orbit-muted-foreground)]">
                {labels.selected(count)}
              </span>
            </>
          ) : (
            title
          )
        }
        // The line under the search box moves below the chosen chips
        className={cn(sheet && count > 0 && "[&_[data-slot=combobox-search]]:border-b-0", className)}
        {...props}
      >
        {sheet && count > 0 && (
          <div className="shrink-0 border-b border-[var(--orbit-border)] px-3 pb-3 pt-1">
            <ChipList scroll aria-label={labels.chosen} className="[--orbit-chip-bleed:0.75rem]" data-slot="multi-select-chosen">
              {names.map((name, index) => (
                <RemovableChip
                  key={keyAt(names, index)}
                  size="field"
                  shape="rounded"
                  label={name}
                  removeLabel={labels.remove(name)}
                  onRemove={() => {
                    remove(index);
                    if (count === 1) doneRef.current?.focus();
                  }}
                />
              ))}
            </ChipList>
          </div>
        )}
        <div role="status" className="shrink-0">
          {max !== undefined && count >= max && (
            <p data-slot="multi-select-limit" className="px-5 pt-3 text-sm font-medium text-[var(--orbit-muted-foreground)] md:px-3.5 md:text-[13px]">
              {labels.limit(count, max)}
            </p>
          )}
        </div>
        {children}
        <div
          ref={listRef}
          data-slot="multi-select-footer"
          className={cn(
            "mt-auto flex shrink-0 items-center border-t border-[var(--orbit-border)]",
            sheet ? "gap-2 px-3 pt-2.5" : "min-h-11 justify-between gap-3 px-3.5 text-[13px]"
          )}
        >
          {sheet ? (
            <>
              <Button type="button" variant="secondary" className="h-12 px-7 text-[15px]" disabled={count === 0} onClick={clearAll}>
                {labels.clearAll}
              </Button>
              <Button ref={doneRef} type="button" className="h-12 flex-1 text-[15px]" onClick={close}>
                {doneLabel ?? labels.done}
              </Button>
            </>
          ) : (
            <>
              <span data-slot="multi-select-count" className="text-[var(--orbit-muted-foreground)]">
                {labels.selected(count)}
              </span>
              {count > 0 && (
                <button
                  type="button"
                  data-slot="multi-select-clear"
                  onClick={clearAll}
                  className="-mr-2 min-h-11 cursor-[var(--orbit-cursor,pointer)] rounded-[calc(var(--orbit-radius)*0.75)] px-2 font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--orbit-ring)] md:min-h-8"
                >
                  {labels.clearAll}
                </button>
              )}
            </>
          )}
        </div>
      </ComboboxContent>
    );
  }
);
MultiSelectContent.displayName = "MultiSelectContent";

/** The scrolling list. Pass a function to render each item of `items`. */
const MultiSelectList = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof ComboboxList>>(
  (props, ref) => <ComboboxList ref={ref} data-slot="multi-select-list" {...props} />
);
MultiSelectList.displayName = "MultiSelectList";

export type MultiSelectItemProps = ComboboxItemProps;

/** One option, with `description` and `leading` like ComboboxItem. Turns off by itself once `max` is reached. */
const MultiSelectItem = React.forwardRef<HTMLDivElement, MultiSelectItemProps>(
  ({ className, disabled, value, ...props }, ref) => {
    const { max, value: chosen, isChosen } = useMultiSelect("MultiSelectItem");
    const full = max !== undefined && chosen.length >= max && !isChosen(value);
    return (
      <ComboboxItem
        ref={ref}
        data-slot="multi-select-item"
        value={value}
        disabled={disabled || full}
        className={cn(
          "[&_[data-slot=combobox-item-indicator]]:text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))] [.dark_&_[data-slot=combobox-item-indicator]]:text-[var(--orbit-primary)]",
          className
        )}
        {...props}
      />
    );
  }
);
MultiSelectItem.displayName = "MultiSelectItem";

export interface MultiSelectEmptyProps extends Omit<React.ComponentPropsWithoutRef<typeof ComboboxEmpty>, "children"> {
  /** Text, or a function that gets what was typed: (query) => `No match for “${query}”.` */
  children?: React.ReactNode | ((query: string) => React.ReactNode);
}

/** Shown in place of the list when nothing matches the search. */
const MultiSelectEmpty = React.forwardRef<HTMLDivElement, MultiSelectEmptyProps>(({ children, ...props }, ref) => {
  const { query } = useMultiSelect("MultiSelectEmpty");
  return (
    <ComboboxEmpty ref={ref} data-slot="multi-select-empty" {...props}>
      {typeof children === "function" ? children(query) : children}
    </ComboboxEmpty>
  );
});
MultiSelectEmpty.displayName = "MultiSelectEmpty";

export {
  MultiSelect,
  MultiSelectContent,
  MultiSelectEmpty,
  MultiSelectField,
  ComboboxGroup as MultiSelectGroup,
  ComboboxGroupLabel as MultiSelectGroupLabel,
  MultiSelectItem,
  MultiSelectList,
};
