"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLACEHOLDER_MONTH, addMonths, calendarNavButton, dateFormat, isSameMonth, startOfMonth, toKey, useHydrated } from "./calendar";
import {
  DatePicker,
  DatePickerApply,
  DatePickerCancel,
  DatePickerContent,
  DatePickerFooter,
  DatePickerTrigger,
  useDatePicker,
  type DatePickerContentProps,
  type DatePickerFooterProps,
  type DatePickerProps,
  type DatePickerTriggerProps,
} from "./date-picker";
import { useIsDesktop } from "./popover";

/**
 * glass-orbit MonthPicker
 *
 * A field for a month and year, such as a billing month. It opens a bottom sheet with
 * three months in a row on phones, and a panel with four from the md breakpoint (768px) up.
 *
 * const [month, setMonth] = React.useState<Date | null>(null);
 * <MonthPicker value={month} onValueChange={setMonth}>
 *   <MonthPickerTrigger placeholder="Pick a month" />
 *   <MonthPickerContent title="Billing month">
 *     <MonthPickerGrid min={firstInvoice} max={new Date()} />
 *   </MonthPickerContent>
 * </MonthPicker>
 *
 * The value is a Date on the 1st of the month. Pressing a month saves it and closes; the
 * year buttons only change what is shown. With `confirm`, a press marks the month and Apply
 * in MonthPickerFooter saves it.
 *
 * Inside a Field it takes the label, hint, error, invalid and disabled state. `name` adds a
 * hidden input with YYYY-MM, and `required` stops a form from being sent without a month.
 * glass={false} gives a solid field and panel.
 *
 * MonthGrid is the grid alone, for on a page. It draws no surface of its own and fills the
 * width it gets:
 *
 * <MonthGrid value={month} onValueChange={setMonth} />
 *
 * Month names come from the browser (Intl), so pass `locale` for your language, and the
 * names of the year buttons in `labels={{ previousYear, nextYear }}`.
 *
 * Keyboard: left and right move a month, up and down a row, PageUp/PageDown a year,
 * Home/End to January or December, Enter or Space picks.
 *
 * Built on DatePicker and Popover.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/month-picker
 */

// ── MonthGrid ──
export interface MonthGridProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Any day in the picked month. Use with onValueChange. */
  value?: Date | null;
  defaultValue?: Date | null;
  /** Gets the 1st of the picked month. */
  onValueChange?: (month: Date) => void;
  /** The year on screen. Leave out to let the grid manage it. */
  year?: number;
  defaultYear?: number;
  onYearChange?: (year: number) => void;
  /** The first month that can be picked is the one this day is in. */
  min?: Date;
  /** The last month that can be picked is the one this day is in. */
  max?: Date;
  /** Return true for months that cannot be picked; gets the 1st of each month. */
  disabled?: (month: Date) => boolean;
  /** Months in a row. Default: 3 on phones, 4 from the md breakpoint (768px) up. */
  columns?: 3 | 4;
  /** BCP 47 language tag for month names, e.g. "id-ID". Default: the browser's. */
  locale?: string;
  /** Screen reader names of the year buttons, which `locale` does not translate. */
  labels?: { previousYear?: string; nextYear?: string };
}

const MonthGrid = React.forwardRef<HTMLDivElement, MonthGridProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = null,
      onValueChange,
      year: yearProp,
      defaultYear,
      onYearChange,
      min,
      max,
      disabled,
      columns: columnsProp,
      locale,
      labels,
      ...props
    },
    ref
  ) => {
    const [valueState, setValueState] = React.useState<Date | null>(defaultValue);
    const value = valueProp !== undefined ? valueProp : valueState;

    const isDesktop = useIsDesktop();
    const columns = columnsProp ?? (isDesktop ? 4 : 3);

    const hydrated = useHydrated();
    // null: no year given and none chosen yet, so the current one.
    const [yearState, setYearState] = React.useState<number | null>(
      () => defaultYear ?? value?.getFullYear() ?? null
    );
    const knownYear = yearProp ?? yearState;
    const minMonth = min && startOfMonth(min);
    const maxMonth = max && startOfMonth(max);
    const clamp = (month: Date) =>
      minMonth && month < minMonth ? minMonth : maxMonth && month > maxMonth ? maxMonth : month;
    const year = knownYear ?? (hydrated ? clamp(startOfMonth(new Date())) : PLACEHOLDER_MONTH).getFullYear();
    const setYear = (next: number) => {
      if (yearProp === undefined) setYearState(next);
      onYearChange?.(next);
    };

    // "This month" is read after mount, so server and first client render match.
    const [thisMonth, setThisMonth] = React.useState<Date | null>(null);
    React.useEffect(() => setThisMonth(startOfMonth(new Date())), []);

    // The month in the tab order. In another year the picked month or the first open one takes over.
    const [focusState, setFocusState] = React.useState<Date | null>(null);
    const inYear = (month: Date | null): month is Date => month?.getFullYear() === year;
    const january = new Date(year, 0, 1);
    const firstOpen = clamp(january);
    const focusMonth =
      [focusState, value && startOfMonth(value), thisMonth && clamp(thisMonth)].find((m) => inYear(m ?? null)) ??
      (inYear(firstOpen) ? firstOpen : january);
    const gridRef = React.useRef<HTMLDivElement>(null);
    const shouldFocus = React.useRef(false);
    React.useEffect(() => {
      if (!shouldFocus.current || !focusState) return;
      shouldFocus.current = false;
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-month="${toMonthKey(focusState)}"]`)?.focus();
    }, [focusState]);

    // Show the year of a value that changes from outside.
    const followed = React.useRef(value);
    // Runs after every render on purpose: it compares with the value of the last one
    // eslint-disable-next-line react-hooks/exhaustive-deps
    React.useEffect(() => {
      const before = followed.current;
      followed.current = value;
      if (!value || (before && isSameMonth(before, value))) return;
      setFocusState(startOfMonth(value));
      if (yearProp === undefined && value.getFullYear() !== year) setYear(value.getFullYear());
    });

    // Without `locale` the names are in the browser's language, which the server doesn't know.
    const nameLocale = locale ?? (hydrated ? undefined : "en-US");
    const names = React.useMemo(
      () => ({
        short: dateFormat(nameLocale, { month: "short" }),
        full: dateFormat(nameLocale, { month: "long", year: "numeric" }),
        year: dateFormat(nameLocale, { year: "numeric" }),
      }),
      [nameLocale]
    );

    const isOff = (month: Date) =>
      (!!minMonth && month < minMonth) || (!!maxMonth && month > maxMonth) || (disabled?.(month) ?? false);

    const select = (month: Date) => {
      setFocusState(month);
      if (isOff(month)) return;
      followed.current = month;
      if (valueProp === undefined) setValueState(month);
      onValueChange?.(month);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, month: Date) => {
      const step: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -columns,
        ArrowDown: columns,
        PageUp: -12,
        PageDown: 12,
        Home: -month.getMonth(),
        End: 11 - month.getMonth(),
      };
      if (!(event.key in step)) return;
      event.preventDefault();
      const next = clamp(addMonths(month, step[event.key]));
      if (isSameMonth(next, month)) return;
      shouldFocus.current = true;
      setFocusState(next);
      if (next.getFullYear() !== year) setYear(next.getFullYear());
    };

    const yearLabel = names.year.format(january);
    const canGoPrev = !minMonth || minMonth < january;
    const canGoNext = !maxMonth || maxMonth.getFullYear() > year;
    const rows = Array.from({ length: 12 / columns }, (_, r) =>
      Array.from({ length: columns }, (_, c) => new Date(year, r * columns + c, 1))
    );

    return (
      <div
        ref={ref}
        data-slot="month-grid"
        className={cn("w-full select-none", knownYear === null && !hydrated && "invisible", className)}
        {...props}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <button
            type="button"
            className={calendarNavButton}
            aria-label={labels?.previousYear ?? "Previous year"}
            // Not `disabled`: that would drop the keyboard focus at the limit
            aria-disabled={!canGoPrev || undefined}
            onClick={() => canGoPrev && setYear(year - 1)}
          >
            <ChevronLeft aria-hidden />
          </button>
          <div
            aria-live="polite"
            data-slot="month-grid-caption"
            className="text-base font-semibold tabular-nums md:text-sm"
          >
            {yearLabel}
          </div>
          <button
            type="button"
            className={calendarNavButton}
            aria-label={labels?.nextYear ?? "Next year"}
            aria-disabled={!canGoNext || undefined}
            onClick={() => canGoNext && setYear(year + 1)}
          >
            <ChevronRight aria-hidden />
          </button>
        </div>

        <div ref={gridRef} role="grid" aria-label={yearLabel} className="grid gap-2 md:gap-1">
          {rows.map((row) => (
            <div
              role="row"
              key={toMonthKey(row[0])}
              className={cn("grid gap-2 md:gap-1", columns === 4 ? "grid-cols-4" : "grid-cols-3")}
            >
              {row.map((month) => {
                const selected = !!value && isSameMonth(month, value);
                const current = !!thisMonth && isSameMonth(month, thisMonth);
                const off = isOff(month);
                return (
                  <div role="gridcell" key={toMonthKey(month)} aria-selected={selected || undefined}>
                    <button
                      type="button"
                      data-month={toMonthKey(month)}
                      data-selected={selected ? "" : undefined}
                      data-current={current ? "" : undefined}
                      data-disabled={off ? "" : undefined}
                      tabIndex={isSameMonth(month, focusMonth) ? 0 : -1}
                      aria-label={names.full.format(month)}
                      aria-current={current ? "date" : undefined}
                      aria-disabled={off || undefined}
                      onClick={() => select(month)}
                      onKeyDown={(e) => onKeyDown(e, month)}
                      className={cn(
                        "relative flex h-[3.25rem] w-full items-center justify-center rounded-full text-base outline-none md:h-10 md:text-sm cursor-[var(--orbit-cursor,pointer)]",
                        "transition-[background-color,color,transform] duration-150 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
                        "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
                        "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                        "data-[current]:font-semibold data-[current]:after:absolute data-[current]:after:bottom-2 data-[current]:after:size-1 data-[current]:after:rounded-full data-[current]:after:bg-current md:data-[current]:after:bottom-1",
                        "data-[selected]:bg-[var(--orbit-primary)] data-[selected]:font-semibold data-[selected]:text-[var(--orbit-primary-foreground)] data-[selected]:hover:bg-[var(--orbit-primary)]",
                        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-35 data-[disabled]:line-through data-[disabled]:hover:bg-transparent"
                      )}
                    >
                      {names.short.format(month)}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  }
);
MonthGrid.displayName = "MonthGrid";

/** YYYY-MM in local time. */
function toMonthKey(d: Date) {
  return toKey(d).slice(0, 7);
}

// ── Picker ──
const LONG: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };
const SHORT: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" };

const MonthPickerContext = React.createContext<{ glass: boolean; formatOptions?: Intl.DateTimeFormatOptions }>({
  glass: true,
});

export interface MonthPickerProps extends Omit<DatePickerProps, "name"> {
  /** Adds a hidden input with YYYY-MM, for forms that post. Not sent while disabled. */
  name?: string;
  /** false gives a solid field and panel. Default true. */
  glass?: boolean;
}

const firstDay = (month: Date | null | undefined) => month && startOfMonth(month);

function MonthPicker({ value, defaultValue, formatOptions, name, glass = true, children, ...props }: MonthPickerProps) {
  const context = React.useMemo(() => ({ glass, formatOptions }), [glass, formatOptions]);
  return (
    <DatePicker
      value={firstDay(value)}
      defaultValue={firstDay(defaultValue)}
      formatOptions={formatOptions ?? LONG}
      {...props}
    >
      <MonthPickerContext.Provider value={context}>{children}</MonthPickerContext.Provider>
      {name && <MonthInput name={name} />}
    </DatePicker>
  );
}

function MonthInput({ name }: { name: string }) {
  const { value, disabled } = useDatePicker();
  return <input type="hidden" name={name} value={value ? toMonthKey(value) : ""} disabled={disabled} />;
}

export type MonthPickerTriggerProps = DatePickerTriggerProps;

/** The field: "October 2026", or "Oct 2026" with size="sm". Same sizes as Input. */
const MonthPickerTrigger = React.forwardRef<HTMLButtonElement, MonthPickerTriggerProps>(
  ({ placeholder = "Pick a month", variant, size, children, ...props }, ref) => {
    const { glass, formatOptions } = React.useContext(MonthPickerContext);
    const { locale } = useDatePicker();
    const hydrated = useHydrated();
    const nameLocale = locale ?? (hydrated ? undefined : "en-US");
    const short = React.useMemo(() => dateFormat(nameLocale, SHORT), [nameLocale]);
    const text: DatePickerTriggerProps["children"] =
      size === "sm" && !formatOptions ? (month) => (month ? short.format(month) : placeholder) : undefined;
    return (
      <DatePickerTrigger
        ref={ref}
        data-slot="month-picker-trigger"
        placeholder={placeholder}
        variant={variant ?? (glass ? "glass" : "solid")}
        size={size}
        {...props}
      >
        {children ?? text}
      </DatePickerTrigger>
    );
  }
);
MonthPickerTrigger.displayName = "MonthPickerTrigger";

export type MonthPickerContentProps = DatePickerContentProps;

const MonthPickerContent = React.forwardRef<HTMLDivElement, MonthPickerContentProps>(
  ({ className, variant, layout, ...props }, ref) => {
    const { glass } = React.useContext(MonthPickerContext);
    return (
      <DatePickerContent
        ref={ref}
        data-slot="month-picker-content"
        layout={layout}
        variant={variant ?? (glass ? "glass" : "solid")}
        className={cn(layout !== "sheet" && "md:w-72", className)}
        {...props}
      />
    );
  }
);
MonthPickerContent.displayName = "MonthPickerContent";

export type MonthPickerGridProps = Omit<MonthGridProps, "value" | "defaultValue" | "onValueChange" | "locale">;

/** MonthGrid inside MonthPickerContent. Takes its min, max, disabled, columns and labels. */
const MonthPickerGrid = React.forwardRef<HTMLDivElement, MonthPickerGridProps>((props, ref) => {
  const { draft, value, pick, confirm, locale } = useDatePicker();
  return (
    <MonthGrid
      ref={ref}
      data-slot="month-picker-grid"
      locale={locale}
      value={confirm ? draft : value}
      onValueChange={pick}
      {...props}
    />
  );
});
MonthPickerGrid.displayName = "MonthPickerGrid";

/** Apply and Cancel for <MonthPicker confirm>. */
const MonthPickerFooter = React.forwardRef<HTMLDivElement, DatePickerFooterProps>((props, ref) => (
  <DatePickerFooter ref={ref} data-slot="month-picker-footer" {...props} />
));
MonthPickerFooter.displayName = "MonthPickerFooter";

export {
  MonthGrid,
  MonthPicker,
  MonthPickerTrigger,
  MonthPickerContent,
  MonthPickerGrid,
  MonthPickerFooter,
  DatePickerApply as MonthPickerApply,
  DatePickerCancel as MonthPickerCancel,
};
