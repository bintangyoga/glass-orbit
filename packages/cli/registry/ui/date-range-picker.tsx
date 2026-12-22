"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  RangeCalendar,
  countDays,
  dateFormat,
  isRangeAllowed,
  isSameRange,
  normalizeRange,
  startOfDay,
  toKey,
  useHydrated,
  type DateRange,
  type RangeCalendarProps,
  type RangeRules,
} from "./calendar";
import {
  DatePicker,
  DatePickerApply,
  DatePickerCancel,
  DatePickerTrigger,
  useDatePicker,
  type DatePickerProps,
  type DatePickerTriggerProps,
} from "./date-picker";
import { PopoverContent, PopoverHeader, PopoverTitle, useIsDesktop, type PopoverContentProps } from "./popover";

/**
 * glass-orbit DateRangePicker
 *
 * A field for a period, such as a reporting period or a booking. It opens a bottom sheet
 * with one month on phones, and a panel with quick picks and two months from the md
 * breakpoint (768px) up.
 *
 * const [range, setRange] = React.useState<DateRange>({ from: null, to: null });
 * <DateRangePicker value={range} onValueChange={setRange}>
 *   <DateRangePickerTrigger placeholder="Pick a period" />
 *   <DateRangePickerContent title="Reporting period">
 *     <DateRangePickerPresets aria-label="Quick picks">
 *       <DateRangePickerPreset range={lastDays(7)}>Last 7 days</DateRangePickerPreset>
 *     </DateRangePickerPresets>
 *     <DateRangePickerCalendar max={new Date()} />
 *     <DateRangePickerFooter />
 *   </DateRangePickerContent>
 * </DateRangePicker>
 *
 * The first press sets the start, the second the end, a third begins again. A press before
 * the start moves the start. Nothing is saved until Apply: Cancel, Escape, the X or a press
 * outside puts the old range back.
 *
 * The limits go on DateRangePickerCalendar: min, max, disabled (a range can't cross such a
 * day), minDays and maxDays. A quick pick that breaks them is off.
 *
 * Inside a Field it takes the label, hint, error, invalid and disabled state. `name` posts
 * two hidden inputs with YYYY-MM-DD, "<name>.from" and "<name>.to". `required` stops a form
 * from being sent without a range. glass={false} gives a solid field and panel.
 *
 * Dates follow `locale`. The other words come from `labels` here and on
 * DateRangePickerCalendar, and from applyLabel and cancelLabel on DateRangePickerFooter.
 *
 * Built on DatePicker, Popover and RangeCalendar.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/date-range-picker
 */

export type { DateRange } from "./calendar";

export interface DateRangePickerLabels {
  /** Shown while nothing is picked. */
  pickStart: string;
  /** Shown while only the start is picked; `start` is that day, e.g. "8 Dec". */
  pickEnd: (start: string) => string;
  /** The length next to the range. */
  days: (count: number) => string;
}

const DEFAULT_LABELS: DateRangePickerLabels = {
  pickStart: "Pick a start date",
  pickEnd: (start) => `${start} – pick an end date`,
  days: (count) => (count === 1 ? "1 day" : `${count} days`),
};

interface DateRangePickerContextValue {
  value: DateRange;
  draft: DateRange;
  setDraft: (range: DateRange) => void;
  commit: () => void;
  /** Apply works: both ends are set, within the calendar's limits. */
  canApply: boolean;
  rules: RangeRules;
  setRules: (rules: RangeRules) => void;
  open: boolean;
  glass: boolean;
  locale?: string;
  labels: DateRangePickerLabels;
  /** "18 Nov – 9 Dec 2026", "16 Dec 2026" for one day, "18 Nov 2026 – …" without an end. */
  format: (range: DateRange) => string;
  /** The start without its year, for the hint while the end is not picked yet. */
  formatStart: (date: Date) => string;
}

const DateRangePickerContext = React.createContext<DateRangePickerContextValue | null>(null);
const LayoutContext = React.createContext<NonNullable<PopoverContentProps["layout"]>>("responsive");

function useDateRangePicker() {
  const ctx = React.useContext(DateRangePickerContext);
  if (!ctx) throw new Error("DateRangePicker parts must be inside <DateRangePicker>.");
  return ctx;
}

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

export interface DateRangePickerProps
  extends Pick<
    DatePickerProps,
    "open" | "defaultOpen" | "onOpenChange" | "locale" | "formatOptions" | "disabled" | "required" | "children"
  > {
  /** The saved range. Use with onValueChange. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called by Apply, with both ends set to the start of their day. */
  onValueChange?: (range: DateRange) => void;
  /** Adds two hidden inputs with YYYY-MM-DD: "<name>.from" and "<name>.to". Not sent while disabled. */
  name?: string;
  /** Words that `locale` does not translate. */
  labels?: Partial<DateRangePickerLabels>;
  /** false gives a solid field and panel. Default true. */
  glass?: boolean;
}

function DateRangePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  locale,
  formatOptions = DEFAULT_FORMAT,
  name,
  labels,
  glass = true,
  children,
  ...props
}: DateRangePickerProps) {
  const [valueState, setValueState] = React.useState<DateRange | null>(defaultValue);
  const value = normalizeRange(valueProp !== undefined ? valueProp : valueState);
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp !== undefined ? openProp : openState;
  const [draft, setDraft] = React.useState(value);
  const [rules, setRules] = React.useState<RangeRules>({});

  // Every opening starts from the saved range, also when `open` is set from outside.
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(value);
  }

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  // Without `locale` the dates are in the browser's language, which the server doesn't know.
  const hydrated = useHydrated();
  const formatLocale = locale ?? (hydrated ? undefined : "en-US");
  const formatters = React.useMemo(
    () => ({
      day: dateFormat(formatLocale, formatOptions),
      start: dateFormat(formatLocale, { ...formatOptions, year: undefined }),
    }),
    [formatLocale, formatOptions]
  );
  const format = ({ from, to }: DateRange) => {
    if (!from) return "";
    if (!to) return `${formatters.day.format(from)} – …`;
    // Browsers put different thin spaces around the dash than Node, which would break hydration.
    return formatters.day.formatRange(from, to).replace(/[\u2009\u202f\u00a0]/g, " ");
  };

  const canApply = isRangeAllowed(draft, rules);
  const commit = () => {
    if (!canApply) return;
    if (valueProp === undefined) setValueState(draft);
    if (!isSameRange(draft, value)) onValueChange?.(draft);
    setOpen(false);
  };

  // DatePicker brings the Field, the popover and the required check; it only knows the start.
  return (
    <DatePicker
      {...props}
      value={value.to ? value.from : null}
      open={open}
      onOpenChange={setOpen}
      locale={locale}
      formatOptions={formatOptions}
    >
      <DateRangePickerContext.Provider
        value={{
          value,
          draft,
          setDraft,
          commit,
          canApply,
          rules,
          setRules,
          open,
          glass,
          locale,
          labels: { ...DEFAULT_LABELS, ...labels },
          format,
          formatStart: (date) => formatters.start.format(date),
        }}
      >
        {children}
        {name && <RangeInputs name={name} />}
      </DateRangePickerContext.Provider>
    </DatePicker>
  );
}

function RangeInputs({ name }: { name: string }) {
  const { value } = useDateRangePicker();
  const { disabled } = useDatePicker();
  return (
    <>
      <input type="hidden" name={`${name}.from`} value={value.from ? toKey(value.from) : ""} disabled={disabled} />
      <input type="hidden" name={`${name}.to`} value={value.to ? toKey(value.to) : ""} disabled={disabled} />
    </>
  );
}

// ── Trigger ──
export interface DateRangePickerTriggerProps extends Omit<DatePickerTriggerProps, "children"> {
  /** Replace the text, e.g. (range, format) => `Period: ${format(range)}`. */
  children?: (range: DateRange, format: (range: DateRange) => string) => React.ReactNode;
}

/** The field. While the panel is open it follows the range being picked. */
const DateRangePickerTrigger = React.forwardRef<HTMLButtonElement, DateRangePickerTriggerProps>(
  ({ placeholder = "Pick a period", variant, children, ...props }, ref) => {
    const { value, draft, open, glass, format } = useDateRangePicker();
    const shown = open ? draft : value;
    return (
      <DatePickerTrigger
        ref={ref}
        data-slot="date-range-picker-trigger"
        variant={variant ?? (glass ? "glass" : "solid")}
        {...props}
      >
        {() => {
          if (children) return children(shown, format);
          if (!shown.from) return placeholder;
          // Before the first Apply the field is still empty, so its text has the placeholder colour.
          return open ? <span className="text-[var(--orbit-foreground)]">{format(shown)}</span> : format(shown);
        }}
      </DatePickerTrigger>
    );
  }
);
DateRangePickerTrigger.displayName = "DateRangePickerTrigger";

// ── Content ──
export interface DateRangePickerContentProps extends Omit<PopoverContentProps, "title"> {
  /**
   * Heading of the sheet on phones. Hidden on the desktop panel, but still its name for
   * screen readers. Without it the trigger's label names the panel.
   */
  title?: React.ReactNode;
}

const DateRangePickerContent = React.forwardRef<HTMLDivElement, DateRangePickerContentProps>(
  ({ className, title, children, align = "start", layout, variant, ...props }, ref) => {
    const { glass } = useDateRangePicker();
    const { triggerId } = useDatePicker();
    const resolved = layout ?? "responsive";
    return (
      <PopoverContent
        ref={ref}
        align={align}
        layout={layout}
        variant={variant ?? (glass ? "glass" : "solid")}
        data-slot="date-range-picker-content"
        className={cn(
          // Quick picks and calendar side by side, the footer below both.
          resolved !== "sheet" && "md:grid md:w-auto md:grid-cols-[auto_auto] md:gap-x-0",
          resolved === "popover" && "w-auto",
          className
        )}
        {...props}
      >
        <PopoverHeader
          data-slot="date-range-picker-header"
          className={cn("gap-0.5", resolved === "responsive" && "md:hidden", resolved === "popover" && "hidden")}
        >
          {title != null && (
            <PopoverTitle render={<div />} className="text-lg leading-7 md:text-lg">
              {title}
            </PopoverTitle>
          )}
          <DateRangePickerSummary className="text-sm text-[var(--orbit-muted-foreground)]" separator=" · " />
        </PopoverHeader>
        {/* Draws nothing: it only points the panel's aria-labelledby at the trigger. */}
        {title == null && !props["aria-label"] && <PopoverTitle id={triggerId} render={() => <></>} />}
        <LayoutContext.Provider value={resolved}>{children}</LayoutContext.Provider>
      </PopoverContent>
    );
  }
);
DateRangePickerContent.displayName = "DateRangePickerContent";

/** The range in words, read out when it changes. The copy that is not on screen stays silent. */
function DateRangePickerSummary({ className, separator }: { className?: string; separator: string }) {
  const { draft, labels, format, formatStart } = useDateRangePicker();
  const { from, to } = draft;
  return (
    <p aria-live="polite" data-slot="date-range-picker-summary" data-complete={to ? "" : undefined} className={className}>
      {from && to ? (
        <>
          {format(draft)}
          <span className="font-normal text-[var(--orbit-muted-foreground)]">
            {separator}
            {labels.days(countDays(from, to))}
          </span>
        </>
      ) : from ? (
        labels.pickEnd(formatStart(from))
      ) : (
        labels.pickStart
      )}
    </p>
  );
}

// ── Calendar ──
export type DateRangePickerCalendarProps = Omit<
  RangeCalendarProps,
  "value" | "defaultValue" | "onValueChange" | "locale"
>;

/**
 * The month grid: one month on phones and in a sheet, two from 768px up (or numberOfMonths).
 * Takes RangeCalendar's min, max, disabled, minDays, maxDays, weekStartsOn and labels.
 */
const DateRangePickerCalendar = React.forwardRef<HTMLDivElement, DateRangePickerCalendarProps>(
  ({ className, numberOfMonths, min, max, disabled, minDays, maxDays, ...props }, ref) => {
    const { draft, setDraft, setRules, locale } = useDateRangePicker();
    const layout = React.useContext(LayoutContext);
    const isDesktop = useIsDesktop();

    // Apply and the quick picks keep to the same limits. Times, so a new Date() each render is fine.
    const minTime = min && startOfDay(min).getTime();
    const maxTime = max && startOfDay(max).getTime();
    // An inline `disabled` is new each render; as a dependency it would set the rules forever
    const latestDisabled = React.useRef(disabled);
    React.useLayoutEffect(() => {
      latestDisabled.current = disabled;
    });
    const hasDisabled = disabled != null;
    React.useEffect(() => {
      setRules({
        min: minTime === undefined ? undefined : new Date(minTime),
        max: maxTime === undefined ? undefined : new Date(maxTime),
        disabled: hasDisabled ? (date) => latestDisabled.current?.(date) ?? false : undefined,
        minDays,
        maxDays,
      });
    }, [setRules, minTime, maxTime, hasDisabled, minDays, maxDays]);

    return (
      <RangeCalendar
        ref={ref}
        data-slot="date-range-picker-calendar"
        locale={locale}
        value={draft}
        onValueChange={setDraft}
        numberOfMonths={numberOfMonths ?? (isDesktop && layout !== "sheet" ? 2 : 1)}
        min={min}
        max={max}
        disabled={disabled}
        minDays={minDays}
        maxDays={maxDays}
        className={cn(layout !== "sheet" && "md:col-start-2 md:row-start-1", className)}
        {...props}
      />
    );
  }
);
DateRangePickerCalendar.displayName = "DateRangePickerCalendar";

// ── Quick picks ──
/** Quick picks: chips that wrap on phones, a list left of the calendar from 768px up. */
const DateRangePickerPresets = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    return (
      <div
        ref={ref}
        role="group"
        data-slot="date-range-picker-presets"
        className={cn(
          "flex flex-wrap gap-2 pb-1",
          layout !== "sheet" &&
            "md:col-start-1 md:row-start-1 md:mr-3 md:w-[8.8125rem] md:flex-col md:flex-nowrap md:gap-0.5 md:border-r md:border-[var(--orbit-border)] md:pb-0 md:pr-3",
          className
        )}
        {...props}
      />
    );
  }
);
DateRangePickerPresets.displayName = "DateRangePickerPresets";

export interface DateRangePickerPresetProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The range it marks, both ends set. Off when it breaks the calendar's limits. */
  range: DateRange;
}

const DateRangePickerPreset = React.forwardRef<HTMLButtonElement, DateRangePickerPresetProps>(
  ({ className, range: rangeProp, onClick, disabled = false, type = "button", ...props }, ref) => {
    const { draft, setDraft, rules } = useDateRangePicker();
    const layout = React.useContext(LayoutContext);
    const range = normalizeRange(rangeProp);
    const active = isSameRange(draft, range);
    return (
      <button
        ref={ref}
        type={type}
        data-slot="date-range-picker-preset"
        data-active={active ? "" : undefined}
        aria-pressed={active}
        disabled={disabled || !isRangeAllowed(range, rules)}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) setDraft(range);
        }}
        className={cn(
          "inline-flex h-11 shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center whitespace-nowrap rounded-full border border-[var(--orbit-border)] px-3.5 text-sm font-medium outline-none",
          "bg-[color-mix(in_srgb,var(--orbit-background)_50%,transparent)] hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
          "transition-[background-color,transform] duration-150 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:cursor-not-allowed disabled:opacity-50",
          // Plain primary on its own tint is under 4.5:1, so the text is mixed towards the foreground.
          "data-[active]:border-transparent data-[active]:bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)] data-[active]:text-[color-mix(in_srgb,var(--orbit-primary)_65%,var(--orbit-foreground))]",
          layout !== "sheet" &&
            "md:h-8 md:w-full md:rounded-[var(--orbit-radius)] md:border-transparent md:px-2.5 md:text-[13px] md:[&:not([data-active]):not(:hover)]:bg-transparent",
          className
        )}
        {...props}
      />
    );
  }
);
DateRangePickerPreset.displayName = "DateRangePickerPreset";

// ── Footer ──
export interface DateRangePickerFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  applyLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** Replace the buttons; use DateRangePickerApply and DateRangePickerCancel inside. */
  children?: React.ReactNode;
}

/** The range in words, Cancel and Apply. On phones only Apply: the X, a tap outside and Escape cancel. */
const DateRangePickerFooter = React.forwardRef<HTMLDivElement, DateRangePickerFooterProps>(
  ({ className, applyLabel = "Apply", cancelLabel = "Cancel", children, ...props }, ref) => {
    const layout = React.useContext(LayoutContext);
    const row = "flex-row flex-wrap items-center justify-end border-t border-[var(--orbit-border)] pt-3";
    const mdRow =
      "md:flex-row md:items-center md:justify-end md:border-t md:border-[var(--orbit-border)] md:pt-3";
    return (
      <div
        ref={ref}
        data-slot="date-range-picker-footer"
        className={cn(
          "flex flex-col gap-2 pt-1",
          layout === "popover" && row,
          layout === "responsive" && mdRow,
          layout !== "sheet" && "md:col-span-2",
          className
        )}
        {...props}
      >
        <DateRangePickerSummary
          separator="  "
          className={cn(
            "mr-auto whitespace-pre-wrap text-sm text-[var(--orbit-muted-foreground)]",
            "data-[complete]:font-medium data-[complete]:text-[var(--orbit-foreground)]",
            layout === "responsive" && "max-md:hidden",
            layout === "sheet" && "hidden"
          )}
        />
        {children ?? (
          <>
            <DateRangePickerCancel>{cancelLabel}</DateRangePickerCancel>
            <DateRangePickerApply>{applyLabel}</DateRangePickerApply>
          </>
        )}
      </div>
    );
  }
);
DateRangePickerFooter.displayName = "DateRangePickerFooter";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

/** Saves the range and closes. Off until both ends are set within the calendar's limits. */
const DateRangePickerApply = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ onClick, disabled = false, ...props }, ref) => {
    const { canApply, commit } = useDateRangePicker();
    return (
      <DatePickerApply
        ref={ref}
        data-slot="date-range-picker-apply"
        disabled={disabled || !canApply}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          // DatePicker's own Apply would save a single day.
          e.preventDefault();
          commit();
        }}
        {...props}
      />
    );
  }
);
DateRangePickerApply.displayName = "DateRangePickerApply";

/** Closes and puts the old range back. Hidden in the sheet, which has the X. */
const DateRangePickerCancel = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, ...props }, ref) => {
  const layout = React.useContext(LayoutContext);
  return (
    <DatePickerCancel
      ref={ref}
      data-slot="date-range-picker-cancel"
      className={cn(layout === "responsive" && "max-md:hidden", layout === "sheet" && "hidden", className)}
      {...props}
    />
  );
});
DateRangePickerCancel.displayName = "DateRangePickerCancel";

export {
  DateRangePicker,
  DateRangePickerTrigger,
  DateRangePickerContent,
  DateRangePickerPresets,
  DateRangePickerPreset,
  DateRangePickerCalendar,
  DateRangePickerFooter,
  DateRangePickerApply,
  DateRangePickerCancel,
  useDateRangePicker,
};
