"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Calendar
 *
 * A month grid for picking one day, with no date library. Names of months and
 * weekdays come from the browser (Intl), so pass `locale` for your language.
 *
 * const [date, setDate] = React.useState<Date | null>(null);
 * <Calendar
 *   value={date} onValueChange={setDate} min={new Date()} locale="id-ID"
 *   labels={{ previousMonth: "Bulan sebelumnya", nextMonth: "Bulan berikutnya" }}
 * />
 *
 * The month on screen follows `value` when it changes from outside (a quick pick, a reset).
 *
 * Keyboard: arrows move a day or a week, PageUp/PageDown a month (with Shift a
 * year), Home/End the start or end of the week, Enter or Space picks.
 * Mobile first: 44px day buttons on phones, 36px from the md breakpoint (768px) up.
 * It draws no surface of its own: put it in a Card, Popover or DatePicker.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/calendar
 */

// ── Date helpers (local time, no library) ──
export function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
export function addDays(d: Date, days: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}
/** Same day n months later, kept inside the month (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(d: Date, months: number) {
  const first = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), lastDay));
}
export function isSameDay(a: Date | null | undefined, b: Date | null | undefined) {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}
function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const subscribeNever = () => () => {};
/** False on the server and while hydrating, so both render the same; true right after. */
function useHydrated() {
  return React.useSyncExternalStore(subscribeNever, () => true, () => false);
}
// Stands in, invisible, for "this month" in server HTML: the server's clock can be in another month.
const PLACEHOLDER_MONTH = new Date(2023, 0, 1);

export interface CalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** The picked day. Use with onValueChange. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date) => void;
  /** The month on screen. Leave out to let the calendar manage it. */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** Earliest day that can be picked. */
  min?: Date;
  /** Latest day that can be picked. */
  max?: Date;
  /** Return true for days that cannot be picked. */
  disabled?: (date: Date) => boolean;
  /** BCP 47 language tag for month and weekday names, e.g. "id-ID". Default: the browser's. */
  locale?: string;
  /** First day of the week: 0 Sunday … 6 Saturday. Default 1 (Monday). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Screen reader labels for the month buttons, which `locale` does not translate. */
  labels?: { previousMonth?: string; nextMonth?: string };
}

const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = null,
      onValueChange,
      month: monthProp,
      defaultMonth,
      onMonthChange,
      min,
      max,
      disabled,
      locale,
      weekStartsOn = 1,
      labels,
      ...props
    },
    ref
  ) => {
    const [valueState, setValueState] = React.useState<Date | null>(defaultValue);
    const value = valueProp !== undefined ? valueProp : valueState;

    const hydrated = useHydrated();
    // null: no month given and none chosen yet, so the current one.
    const [monthState, setMonthState] = React.useState<Date | null>(() => defaultMonth ?? value ?? null);
    const knownMonth = monthProp ?? monthState;
    const month = startOfMonth(knownMonth ?? (hydrated ? new Date() : PLACEHOLDER_MONTH));
    const setMonth = (next: Date) => {
      const m = startOfMonth(next);
      if (monthProp === undefined) setMonthState(m);
      onMonthChange?.(m);
    };

    // "Today" is read after mount, so server and first client render match.
    const [today, setToday] = React.useState<Date | null>(null);
    React.useEffect(() => setToday(startOfDay(new Date())), []);

    const minDay = min ? startOfDay(min) : undefined;
    const maxDay = max ? startOfDay(max) : undefined;
    const isDisabled = (d: Date) =>
      (minDay !== undefined && d < minDay) ||
      (maxDay !== undefined && d > maxDay) ||
      (disabled?.(d) ?? false);

    // The day that holds keyboard focus inside the grid.
    const [focusDay, setFocusDay] = React.useState<Date>(() =>
      startOfDay(value && isSameMonth(value, month) ? value : month)
    );
    const gridRef = React.useRef<HTMLDivElement>(null);
    const shouldFocus = React.useRef(false);

    // Keep the focus day inside the month on screen (adjusted during render).
    if (!isSameMonth(focusDay, month)) {
      setFocusDay(value && isSameMonth(value, month) ? startOfDay(value) : month);
    }

    React.useEffect(() => {
      if (!shouldFocus.current) return;
      shouldFocus.current = false;
      gridRef.current
        ?.querySelector<HTMLButtonElement>(`[data-day="${toKey(focusDay)}"]`)
        ?.focus();
    }, [focusDay]);

    // Show the new day's month when the value changes from outside, e.g. a quick pick.
    const followedValue = React.useRef(value);
    React.useEffect(() => {
      const before = followedValue.current;
      followedValue.current = value;
      if (!value || isSameDay(before, value)) return;
      setFocusDay(startOfDay(value));
      if (monthProp === undefined && !isSameMonth(value, month)) setMonth(value);
    });

    // Without `locale` the names are in the browser's language, which the server doesn't know.
    const nameLocale = locale ?? (hydrated ? undefined : "en-US");
    const fmtMonth = React.useMemo(
      () => new Intl.DateTimeFormat(nameLocale, { month: "long", year: "numeric" }),
      [nameLocale]
    );
    const fmtWeekdayShort = React.useMemo(
      () => new Intl.DateTimeFormat(nameLocale, { weekday: "short" }),
      [nameLocale]
    );
    const fmtWeekdayLong = React.useMemo(
      () => new Intl.DateTimeFormat(nameLocale, { weekday: "long" }),
      [nameLocale]
    );
    const fmtFull = React.useMemo(
      () => new Intl.DateTimeFormat(nameLocale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      [nameLocale]
    );

    // Always 6 weeks, so the height doesn't jump between months.
    const gridStart = addDays(month, -((month.getDay() - weekStartsOn + 7) % 7));
    const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
    const weeks = Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7));
    // 2023-01-01 was a Sunday.
    const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((i + weekStartsOn) % 7)));

    const prevMonth = addMonths(month, -1);
    const nextMonth = addMonths(month, 1);
    const canGoPrev = !minDay || new Date(month.getFullYear(), month.getMonth(), 0) >= minDay;
    const canGoNext = !maxDay || nextMonth <= maxDay;

    const select = (d: Date) => {
      if (isDisabled(d)) return;
      if (valueProp === undefined) setValueState(d);
      onValueChange?.(d);
      if (!isSameMonth(d, month)) setMonth(d);
    };

    const moveFocus = (next: Date) => {
      shouldFocus.current = true;
      setFocusDay(next);
      if (!isSameMonth(next, month)) setMonth(next);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, day: Date) => {
      let next: Date | null = null;
      switch (event.key) {
        case "ArrowLeft":
          next = addDays(day, -1);
          break;
        case "ArrowRight":
          next = addDays(day, 1);
          break;
        case "ArrowUp":
          next = addDays(day, -7);
          break;
        case "ArrowDown":
          next = addDays(day, 7);
          break;
        case "PageUp":
          next = addMonths(day, event.shiftKey ? -12 : -1);
          break;
        case "PageDown":
          next = addMonths(day, event.shiftKey ? 12 : 1);
          break;
        case "Home":
          next = addDays(day, -((day.getDay() - weekStartsOn + 7) % 7));
          break;
        case "End":
          next = addDays(day, 6 - ((day.getDay() - weekStartsOn + 7) % 7));
          break;
        default:
          return;
      }
      event.preventDefault();
      if (minDay && next < minDay) next = minDay;
      if (maxDay && next > maxDay) next = maxDay;
      moveFocus(next);
    };

    const navButton = cn(
      "inline-flex size-11 items-center justify-center rounded-full outline-none md:size-8 cursor-[var(--orbit-cursor,pointer)]",
      "text-[var(--orbit-foreground)] hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
      "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:pointer-events-none disabled:opacity-30",
      "[&_svg]:size-5 md:[&_svg]:size-4"
    );

    const monthLabel = fmtMonth.format(month);

    return (
      <div
        ref={ref}
        data-slot="calendar"
        className={cn("w-full select-none md:w-auto", !knownMonth && !hydrated && "invisible", className)}
        {...props}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <button
            type="button"
            className={navButton}
            aria-label={labels?.previousMonth ?? "Previous month"}
            disabled={!canGoPrev}
            onClick={() => setMonth(prevMonth)}
          >
            <ChevronLeft aria-hidden />
          </button>
          <div
            aria-live="polite"
            data-slot="calendar-caption"
            className="text-base font-semibold capitalize md:text-sm"
          >
            {monthLabel}
          </div>
          <button
            type="button"
            className={navButton}
            aria-label={labels?.nextMonth ?? "Next month"}
            disabled={!canGoNext}
            onClick={() => setMonth(nextMonth)}
          >
            <ChevronRight aria-hidden />
          </button>
        </div>

        <div ref={gridRef} role="grid" aria-label={monthLabel} data-slot="calendar-grid" className="w-full">
          <div role="row" className="grid grid-cols-7">
            {weekdays.map((d) => (
              <div
                key={d.getDay()}
                role="columnheader"
                aria-label={fmtWeekdayLong.format(d)}
                className="flex h-8 items-center justify-center text-xs font-medium text-[var(--orbit-muted-foreground)]"
              >
                {fmtWeekdayShort.format(d).slice(0, 3)}
              </div>
            ))}
          </div>
          {weeks.map((week) => (
            <div role="row" key={toKey(week[0])} className="grid grid-cols-7">
              {week.map((day) => {
                const selected = isSameDay(day, value);
                const outside = !isSameMonth(day, month);
                const isToday = isSameDay(day, today);
                const off = isDisabled(day);
                const focusable = isSameDay(day, focusDay);
                return (
                  <div role="gridcell" key={toKey(day)} aria-selected={selected || undefined} className="flex justify-center p-0.5">
                    <button
                      type="button"
                      data-day={toKey(day)}
                      data-selected={selected ? "" : undefined}
                      data-outside={outside ? "" : undefined}
                      data-today={isToday ? "" : undefined}
                      data-disabled={off ? "" : undefined}
                      tabIndex={focusable ? 0 : -1}
                      aria-label={fmtFull.format(day)}
                      aria-current={isToday ? "date" : undefined}
                      aria-disabled={off || undefined}
                      onClick={() => {
                        setFocusDay(day);
                        select(day);
                      }}
                      onKeyDown={(e) => onKeyDown(e, day)}
                      className={cn(
                        "relative inline-flex size-11 items-center justify-center rounded-full text-base tabular-nums outline-none md:size-9 md:text-sm cursor-[var(--orbit-cursor,pointer)]",
                        "transition-[background-color,color,transform] duration-150 active:scale-95 motion-reduce:transition-none",
                        "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
                        "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
                        "data-[outside]:text-[color-mix(in_srgb,var(--orbit-muted-foreground)_70%,transparent)]",
                        "data-[today]:font-semibold data-[today]:after:absolute data-[today]:after:bottom-1.5 data-[today]:after:size-1 data-[today]:after:rounded-full data-[today]:after:bg-current",
                        "data-[selected]:bg-[var(--orbit-primary)] data-[selected]:font-semibold data-[selected]:text-[var(--orbit-primary-foreground)] data-[selected]:hover:bg-[var(--orbit-primary)]",
                        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-35 data-[disabled]:line-through data-[disabled]:hover:bg-transparent"
                      )}
                    >
                      {day.getDate()}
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
Calendar.displayName = "Calendar";

export { Calendar };
