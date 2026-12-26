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
 * RangeCalendar is the same grid for a period: the first press sets the start, the
 * second the end, a third begins again. A press before the start moves the start.
 * A range can't cross a disabled day; minDays and maxDays limit its length.
 *
 * const [range, setRange] = React.useState<DateRange>({ from: null, to: null });
 * <RangeCalendar value={range} onValueChange={setRange} numberOfMonths={2} max={new Date()} />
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
export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}
export function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
/** YYYY-MM-DD in local time. */
export function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const subscribeNever = () => () => {};
/** False on the server and while hydrating, so both render the same; true right after. */
export function useHydrated() {
  return React.useSyncExternalStore(subscribeNever, () => true, () => false);
}
// Stands in, invisible, for "this month" in server HTML: the server's clock can be in another month.
export const PLACEHOLDER_MONTH = new Date(2023, 0, 1);

type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * A date formatter that keeps to Gregorian months, as the grid does. fa-IR and ar-SA have
 * other months by default; Thai and Japanese years are only counted differently, so they stay.
 */
export function dateFormat(locale: string | undefined, options: Intl.DateTimeFormatOptions) {
  const format = new Intl.DateTimeFormat(locale, options);
  return /^(persian|islamic)/.test(format.resolvedOptions().calendar)
    ? new Intl.DateTimeFormat(locale, { ...options, calendar: "gregory" })
    : format;
}

/** Formatters for names. Without `locale` they follow the browser, which the server doesn't know. */
function useCalendarNames(locale: string | undefined, hydrated: boolean) {
  const nameLocale = locale ?? (hydrated ? undefined : "en-US");
  return React.useMemo(
    () => ({
      month: dateFormat(nameLocale, { month: "long", year: "numeric" }),
      weekdayShort: dateFormat(nameLocale, { weekday: "short" }),
      weekdayLong: dateFormat(nameLocale, { weekday: "long" }),
      full: dateFormat(nameLocale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    }),
    [nameLocale]
  );
}
type CalendarNames = ReturnType<typeof useCalendarNames>;

/** Always 6 weeks, so the height doesn't jump between months. */
function weeksOf(month: Date, weekStartsOn: WeekStart) {
  const gridStart = addDays(month, -((month.getDay() - weekStartsOn + 7) % 7));
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(gridStart, w * 7 + d)));
}

/** The day an arrow, Page or Home/End key moves to; null for other keys. */
function dayForKey(event: React.KeyboardEvent, day: Date, weekStartsOn: WeekStart) {
  const weekday = (day.getDay() - weekStartsOn + 7) % 7;
  switch (event.key) {
    case "ArrowLeft":
      return addDays(day, -1);
    case "ArrowRight":
      return addDays(day, 1);
    case "ArrowUp":
      return addDays(day, -7);
    case "ArrowDown":
      return addDays(day, 7);
    case "PageUp":
      return addMonths(day, event.shiftKey ? -12 : -1);
    case "PageDown":
      return addMonths(day, event.shiftKey ? 12 : 1);
    case "Home":
      return addDays(day, -weekday);
    case "End":
      return addDays(day, 6 - weekday);
    default:
      return null;
  }
}

/** The round previous and next buttons. MonthGrid uses them too. */
export const calendarNavButton = cn(
  "inline-flex size-11 items-center justify-center rounded-full outline-none md:size-8 cursor-[var(--orbit-cursor,pointer)]",
  "text-[var(--orbit-foreground)] hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] aria-disabled:cursor-default aria-disabled:[&_svg]:opacity-30 aria-disabled:hover:bg-transparent",
  "[&_svg]:size-5 md:[&_svg]:size-4"
);

const DAY_BUTTON = cn(
  "relative inline-flex size-11 items-center justify-center rounded-full text-base tabular-nums outline-none md:size-9 md:text-sm cursor-[var(--orbit-cursor,pointer)]",
  "transition-[background-color,color,transform] duration-150 active:scale-95 motion-reduce:transition-none",
  "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
  "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)]",
  "data-[outside]:text-[color-mix(in_srgb,var(--orbit-muted-foreground)_70%,transparent)]",
  "data-[today]:font-semibold data-[today]:after:absolute data-[today]:after:bottom-1.5 data-[today]:after:size-1 data-[today]:after:rounded-full data-[today]:after:bg-current",
  "data-[selected]:bg-[var(--orbit-primary)] data-[selected]:font-semibold data-[selected]:text-[var(--orbit-primary-foreground)] data-[selected]:hover:bg-[var(--orbit-primary)]",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-35 data-[disabled]:line-through data-[disabled]:hover:bg-transparent"
);

function WeekdayRow({ weekStartsOn, names }: { weekStartsOn: WeekStart; names: CalendarNames }) {
  // 2023-01-01 was a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((i + weekStartsOn) % 7)));
  return (
    <div role="row" className="grid grid-cols-7">
      {weekdays.map((d) => (
        <div
          key={d.getDay()}
          role="columnheader"
          aria-label={names.weekdayLong.format(d)}
          className="flex h-8 items-center justify-center text-xs font-medium text-[var(--orbit-muted-foreground)]"
        >
          {names.weekdayShort.format(d).slice(0, 3)}
        </div>
      ))}
    </div>
  );
}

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
  weekStartsOn?: WeekStart;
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
    // Runs after every render on purpose: it compares with the value of the last one
    // eslint-disable-next-line react-hooks/exhaustive-deps
    React.useEffect(() => {
      const before = followedValue.current;
      followedValue.current = value;
      if (!value || isSameDay(before, value)) return;
      setFocusDay(startOfDay(value));
      if (monthProp === undefined && !isSameMonth(value, month)) setMonth(value);
    });

    const names = useCalendarNames(locale, hydrated);
    const weeks = weeksOf(month, weekStartsOn);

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
      let next = dayForKey(event, day, weekStartsOn);
      if (!next) return;
      event.preventDefault();
      if (minDay && next < minDay) next = minDay;
      if (maxDay && next > maxDay) next = maxDay;
      moveFocus(next);
    };

    const monthLabel = names.month.format(month);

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
            className={calendarNavButton}
            aria-label={labels?.previousMonth ?? "Previous month"}
            // Not `disabled`: that would drop the keyboard focus at the limit
            aria-disabled={!canGoPrev || undefined}
            onClick={() => canGoPrev && setMonth(prevMonth)}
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
            className={calendarNavButton}
            aria-label={labels?.nextMonth ?? "Next month"}
            aria-disabled={!canGoNext || undefined}
            onClick={() => canGoNext && setMonth(nextMonth)}
          >
            <ChevronRight aria-hidden />
          </button>
        </div>

        <div ref={gridRef} role="grid" aria-label={monthLabel} data-slot="calendar-grid" className="w-full">
          <WeekdayRow weekStartsOn={weekStartsOn} names={names} />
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
                      aria-label={names.full.format(day)}
                      aria-current={isToday ? "date" : undefined}
                      aria-disabled={off || undefined}
                      onClick={() => {
                        setFocusDay(day);
                        select(day);
                      }}
                      onKeyDown={(e) => onKeyDown(e, day)}
                      className={DAY_BUTTON}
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

// ── Ranges ──
export interface DateRange {
  from: Date | null;
  to: Date | null;
}

/** What a range may hold. RangeCalendar takes these as props. */
export interface RangeRules {
  /** Earliest day that can be picked. */
  min?: Date;
  /** Latest day that can be picked. */
  max?: Date;
  /** Return true for days that cannot be picked. A range can't cross them. */
  disabled?: (date: Date) => boolean;
  /** Shortest range, in days. A single day counts as 1. */
  minDays?: number;
  /** Longest range, in days. */
  maxDays?: number;
}

/** Whole days in the right order. An end without a start is dropped. */
export function normalizeRange(range: DateRange | null | undefined): DateRange {
  const from = range?.from ? startOfDay(range.from) : null;
  const to = from && range?.to ? startOfDay(range.to) : null;
  return from && to && to < from ? { from: to, to: from } : { from, to };
}

export function isSameRange(a: DateRange, b: DateRange) {
  const same = (x: Date | null, y: Date | null) => (x && y ? isSameDay(x, y) : x === y);
  return same(a.from, b.from) && same(a.to, b.to);
}

/** Days in a range, both ends included. */
export function countDays(from: Date, to: Date) {
  // Rounded: a day is 23 or 25 hours when the clock changes.
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / 86_400_000) + 1;
}

function isDayOff(day: Date, { min, max, disabled }: RangeRules) {
  return (!!min && day < startOfDay(min)) || (!!max && day > startOfDay(max)) || (disabled?.(day) ?? false);
}

/** The last day a range from `from` can reach, looking no further than `until`. */
function lastReach(from: Date, until: Date, rules: RangeRules) {
  const longest = rules.maxDays ? addDays(from, rules.maxDays - 1) : until;
  const limit = longest < until ? longest : until;
  let end = from;
  for (let day = addDays(from, 1); day <= limit && !isDayOff(day, rules); day = addDays(day, 1)) end = day;
  return end;
}

/** True when both ends are set, the length fits and no day in it is disabled. */
export function isRangeAllowed({ from, to }: DateRange, rules: RangeRules = {}) {
  if (!from || !to || isDayOff(from, rules)) return false;
  return countDays(from, to) >= (rules.minDays ?? 1) && isSameDay(lastReach(from, to, rules), to);
}

/** The range after a press: start, then end, then a new start. Before the start, it moves the start. */
export function pickRangeDay({ from, to }: DateRange, day: Date): DateRange {
  return !from || to || day < from ? { from: day, to: null } : { from, to: day };
}

/**
 * True when a press on `day` does something: it can end the open range, or start a new
 * one with room for `minDays`. `reach` saves work when many days are checked at once.
 */
export function canPickRangeDay(
  day: Date,
  range: DateRange,
  rules: RangeRules = {},
  reach: Date | null = range.from && !range.to ? lastReach(range.from, day, rules) : null
) {
  if (reach && range.from && day >= range.from) {
    return day <= reach && countDays(range.from, day) >= (rules.minDays ?? 1);
  }
  return isRangeAllowed({ from: day, to: addDays(day, (rules.minDays ?? 1) - 1) }, rules);
}

/**
 * The first month to show for a range. One month shows the end; more show the start, moved
 * back when that hides a month after `max`. Without a range it is `today`, inside min and max.
 */
export function firstMonthFor(range: DateRange, count: number, { min, max }: RangeRules, today: Date) {
  const clamped = min && today < min ? min : max && today > max ? max : today;
  const start = range.from ?? clamped;
  const end = range.to ?? start;
  let first = startOfMonth(count === 1 ? end : start);
  let spare = count - 1 - ((end.getFullYear() - first.getFullYear()) * 12 + end.getMonth() - first.getMonth());
  while (spare > 0 && max && addMonths(first, count - 1) > max && (!min || first > min)) {
    first = addMonths(first, -1);
    spare--;
  }
  return first;
}

export interface RangeCalendarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange">,
    RangeRules {
  /** The picked range. `to` is null while only the start is picked. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onValueChange?: (range: DateRange) => void;
  /** Months side by side from the md breakpoint (768px) up, below each other on phones. Default 1. */
  numberOfMonths?: number;
  /** The first month on screen. Leave out to let the calendar manage it. */
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** BCP 47 language tag for month and weekday names, e.g. "id-ID". Default: the browser's. */
  locale?: string;
  /** First day of the week: 0 Sunday … 6 Saturday. Default 1 (Monday). */
  weekStartsOn?: WeekStart;
  /** Words for screen readers, which `locale` does not translate. */
  labels?: {
    previousMonth?: string;
    nextMonth?: string;
    /** Read after the date of the first day. Default "start of range". */
    rangeStart?: string;
    /** Read after the date of the last day. Default "end of range". */
    rangeEnd?: string;
    /** Read after the date of a one-day range. Default "start and end of range". */
    rangeOneDay?: string;
  };
}

const RangeCalendar = React.forwardRef<HTMLDivElement, RangeCalendarProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = null,
      onValueChange,
      numberOfMonths = 1,
      month: monthProp,
      defaultMonth,
      onMonthChange,
      min,
      max,
      disabled,
      minDays,
      maxDays,
      locale,
      weekStartsOn = 1,
      labels,
      onBlur,
      ...props
    },
    ref
  ) => {
    const [valueState, setValueState] = React.useState<DateRange | null>(defaultValue);
    const range = normalizeRange(valueProp !== undefined ? valueProp : valueState);
    const rules: RangeRules = { min, max, disabled, minDays, maxDays };
    const minDay = min && startOfDay(min);
    const maxDay = max && startOfDay(max);

    const hydrated = useHydrated();
    // null: no month given and none chosen yet, so the current one.
    const [monthState, setMonthState] = React.useState<Date | null>(
      () => defaultMonth ?? (range.from ? firstMonthFor(range, numberOfMonths, rules, range.from) : null)
    );
    const knownMonth = monthProp ?? monthState;
    const first = startOfMonth(
      knownMonth ?? (hydrated ? firstMonthFor(range, numberOfMonths, rules, new Date()) : PLACEHOLDER_MONTH)
    );
    const months = Array.from({ length: numberOfMonths }, (_, i) => addMonths(first, i));
    const afterLast = addMonths(first, numberOfMonths);
    const isVisible = (d: Date | null): d is Date => !!d && d >= first && d < afterLast;
    const setMonth = (next: Date) => {
      const m = startOfMonth(next);
      if (monthProp === undefined) setMonthState(m);
      onMonthChange?.(m);
    };

    // "Today" is read after mount, so server and first client render match.
    const [today, setToday] = React.useState<Date | null>(null);
    React.useEffect(() => setToday(startOfDay(new Date())), []);

    // The day in the tab order. Once it is off screen, the range or the first open day takes over.
    const [focusState, setFocusState] = React.useState<Date | null>(null);
    const firstOpen = minDay && isVisible(minDay) ? minDay : first;
    const focusDay = [focusState, range.from, range.to].find(isVisible) ?? firstOpen;
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const shouldFocus = React.useRef(false);
    React.useEffect(() => {
      if (!shouldFocus.current || !focusState) return;
      shouldFocus.current = false;
      rootRef.current?.querySelector<HTMLButtonElement>(`[data-day="${toKey(focusState)}"]`)?.focus();
    }, [focusState]);

    // Show a range that is set from outside, e.g. a quick pick. Own presses leave the months alone.
    const followed = React.useRef(range);
    // Runs after every render on purpose: it compares with the value of the last one
    // eslint-disable-next-line react-hooks/exhaustive-deps
    React.useEffect(() => {
      const before = followed.current;
      followed.current = range;
      if (!range.from || isSameRange(before, range)) return;
      setFocusState(null);
      if (monthProp !== undefined || (isVisible(range.from) && (!range.to || isVisible(range.to)))) return;
      const next = firstMonthFor(range, numberOfMonths, rules, range.from);
      if (!isSameMonth(next, first)) setMonth(next);
    });

    // The day under the pointer or with focus, for the preview while the end is not picked yet.
    const [pointed, setPointed] = React.useState<Date | null>(null);
    const picking = range.from && !range.to ? range.from : null;
    const reach = picking && lastReach(picking, addDays(afterLast, -1), rules);
    const canPick = (d: Date) => canPickRangeDay(d, range, rules, reach);
    const previewEnd = picking && isVisible(pointed) && pointed > picking && canPick(pointed) ? pointed : null;
    const bandEnd = range.to ?? previewEnd;

    const select = (d: Date) => {
      setFocusState(d);
      if (!canPick(d)) return;
      const next = pickRangeDay(range, d);
      // Without a month of its own the grid would jump to the month of this press
      if (monthState === null) setMonthState(first);
      followed.current = next;
      if (valueProp === undefined) setValueState(next);
      onValueChange?.(next);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, day: Date) => {
      let next = dayForKey(event, day, weekStartsOn);
      if (!next) return;
      event.preventDefault();
      if (minDay && next < minDay) next = minDay;
      if (maxDay && next > maxDay) next = maxDay;
      if (isSameDay(next, day)) return;
      shouldFocus.current = true;
      setFocusState(next);
      // Past the last month the next one comes in on the right, before the first on the left.
      if (next >= afterLast) setMonth(addMonths(startOfMonth(next), 1 - numberOfMonths));
      else if (next < first) setMonth(next);
    };

    const names = useCalendarNames(locale, hydrated);
    const canGoPrev = !minDay || addDays(first, -1) >= minDay;
    const canGoNext = !maxDay || afterLast <= maxDay;

    /** Where a day is in the range. The two ends are circles, the days between them a band. */
    const placeOf = (d: Date) => {
      const start = isSameDay(d, range.from);
      const end = isSameDay(d, range.to);
      return { start, end, between: !!range.from && !!bandEnd && d > range.from && d < bandEnd };
    };
    const placeLabel = (start: boolean, end: boolean) =>
      start && end
        ? (labels?.rangeOneDay ?? "start and end of range")
        : start
          ? (labels?.rangeStart ?? "start of range")
          : end
            ? (labels?.rangeEnd ?? "end of range")
            : null;

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        data-slot="range-calendar"
        className={cn(
          "flex w-full select-none flex-col gap-6 md:w-auto md:flex-row md:justify-center",
          !knownMonth && !hydrated && "invisible",
          className
        )}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget)) setPointed(null);
        }}
        {...props}
      >
        {months.map((month, index) => {
          const monthLabel = names.month.format(month);
          return (
            // Keyed by place, so the month buttons stay (with focus) when the months change.
            <div key={index} data-slot="range-calendar-month" className="w-full md:w-[15.75rem]">
              <div className="mb-2 flex items-center justify-between gap-2">
                {index === 0 ? (
                  <button
                    type="button"
                    className={calendarNavButton}
                    aria-label={labels?.previousMonth ?? "Previous month"}
                    // Not `disabled`: that would drop the keyboard focus at the limit
                    aria-disabled={!canGoPrev || undefined}
                    onClick={() => canGoPrev && setMonth(addMonths(first, -1))}
                  >
                    <ChevronLeft aria-hidden />
                  </button>
                ) : (
                  <span aria-hidden className="size-11 md:size-8" />
                )}
                <div
                  aria-live="polite"
                  data-slot="calendar-caption"
                  className="text-base font-semibold capitalize md:text-sm"
                >
                  {monthLabel}
                </div>
                {index === numberOfMonths - 1 ? (
                  <button
                    type="button"
                    className={calendarNavButton}
                    aria-label={labels?.nextMonth ?? "Next month"}
                    aria-disabled={!canGoNext || undefined}
                    onClick={() => canGoNext && setMonth(addMonths(first, 1))}
                  >
                    <ChevronRight aria-hidden />
                  </button>
                ) : (
                  <span aria-hidden className="size-11 md:size-8" />
                )}
              </div>

              <div
                role="grid"
                aria-label={monthLabel}
                aria-multiselectable
                data-slot="calendar-grid"
                className="w-full"
                onPointerLeave={() => setPointed(null)}
              >
                <WeekdayRow weekStartsOn={weekStartsOn} names={names} />
                {weeksOf(month, weekStartsOn).map((week) => (
                  <div role="row" key={toKey(week[0])} className="mt-1 grid grid-cols-7">
                    {week.map((day, column) => {
                      // Left empty, so a day never shows twice.
                      if (!isSameMonth(day, month)) {
                        return <div role="gridcell" key={toKey(day)} className="h-11 md:h-9" />;
                      }
                      const { start, end, between } = placeOf(day);
                      const isEnd = start || end;
                      const isPreviewEnd = isSameDay(day, previewEnd);
                      const isToday = isSameDay(day, today);
                      const off = !canPick(day);
                      const place = placeLabel(start, end);
                      // Half a band behind an end, up to its middle; none towards the edge of the week.
                      const band = between
                        ? "inset-x-0"
                        : start && bandEnd && bandEnd > day && column !== 6
                          ? "left-1/2 right-0"
                          : (isPreviewEnd || (end && !start)) && column !== 0
                            ? "left-0 right-1/2"
                            : null;
                      return (
                        <div
                          role="gridcell"
                          key={toKey(day)}
                          aria-selected={isEnd || (between && !!range.to) || undefined}
                          className="relative flex h-11 justify-center md:h-9"
                        >
                          {band && (
                            <span
                              aria-hidden
                              data-slot="range-calendar-band"
                              data-preview={range.to ? undefined : ""}
                              className={cn(
                                "pointer-events-none absolute inset-y-0 bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)]",
                                "data-[preview]:bg-[color-mix(in_srgb,var(--orbit-primary)_7%,transparent)]",
                                band,
                                // Round where only the week ends, flat where the month does.
                                between && column === 0 && "rounded-l-full",
                                between && column === 6 && "rounded-r-full"
                              )}
                            />
                          )}
                          <button
                            type="button"
                            data-day={toKey(day)}
                            data-selected={isEnd ? "" : undefined}
                            data-between={between && range.to ? "" : undefined}
                            data-preview={isPreviewEnd ? "" : undefined}
                            data-today={isToday ? "" : undefined}
                            // With minDays, days inside the range may not start a new one: no strike there.
                            data-disabled={off && !isEnd && !between ? "" : undefined}
                            tabIndex={isSameDay(day, focusDay) ? 0 : -1}
                            aria-label={names.full.format(day) + (place ? `, ${place}` : "")}
                            aria-current={isToday ? "date" : undefined}
                            aria-disabled={off || undefined}
                            onClick={() => select(day)}
                            onFocus={() => setPointed(day)}
                            onPointerEnter={() => setPointed(day)}
                            onKeyDown={(e) => onKeyDown(e, day)}
                            className={cn(
                              DAY_BUTTON,
                              // An outline on the day that would end the range, over the preview band.
                              "data-[preview]:bg-[var(--orbit-popover,var(--orbit-background))] data-[preview]:shadow-[inset_0_0_0_1.5px_var(--orbit-primary)] data-[preview]:hover:bg-[var(--orbit-popover,var(--orbit-background))]"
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
        })}
      </div>
    );
  }
);
RangeCalendar.displayName = "RangeCalendar";

export { Calendar, RangeCalendar };
