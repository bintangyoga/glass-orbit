"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar, isSameDay, startOfDay, type CalendarProps } from "./calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from "./popover";

/**
 * glass-orbit DatePicker
 *
 * A field-like trigger that opens a Calendar: a bottom sheet on phones, a glass
 * panel under the trigger from the md breakpoint (768px) up.
 *
 * <DatePicker value={expiry} onValueChange={setExpiry} locale="id-ID">
 *   <DatePickerTrigger placeholder="Pick a date" />
 *   <DatePickerContent title="Expiry date">
 *     <DatePickerPresets>
 *       <DatePickerPreset date={inDays(30)}>+30 days</DatePickerPreset>
 *       <DatePickerPreset date={inDays(90)}>+90 days</DatePickerPreset>
 *     </DatePickerPresets>
 *     <DatePickerCalendar min={new Date()} />
 *   </DatePickerContent>
 * </DatePicker>
 *
 * Quick picks are optional. Put DatePickerPresets in one place: inside
 * DatePickerContent (as above), or under the trigger, where they show without
 * opening the calendar and save at once. `date={null}` clears the date:
 *
 * <DatePicker value={expiry} onValueChange={setExpiry}>
 *   <DatePickerTrigger placeholder="No end date" />
 *   <DatePickerContent title="Expiry date">
 *     <DatePickerCalendar />
 *   </DatePickerContent>
 *   <DatePickerPresets>
 *     <DatePickerPreset date={inDays(30)}>30 days</DatePickerPreset>
 *     <DatePickerPreset date={null}>No end date</DatePickerPreset>
 *   </DatePickerPresets>
 * </DatePicker>
 *
 * Picking a day saves it and closes. With `confirm`, picking only marks the day
 * and DatePickerFooter's Apply saves it (Cancel throws it away):
 *
 * <DatePicker confirm ...>
 *   ...
 *   <DatePickerContent>
 *     <DatePickerCalendar />
 *     <DatePickerFooter applyLabel="Simpan" cancelLabel="Batal" />
 *   </DatePickerContent>
 * </DatePicker>
 *
 * Works inside a Field: give DatePickerTrigger an id and the FieldLabel htmlFor,
 * and `name` on DatePicker adds a hidden input (YYYY-MM-DD) for plain forms.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/date-picker
 */

interface DatePickerContextValue {
  value: Date | null;
  draft: Date | null;
  setDraft: (date: Date | null) => void;
  pick: (date: Date | null) => void;
  /** Saves straight away, also with `confirm` (quick picks outside the panel). */
  select: (date: Date | null) => void;
  commit: () => void;
  cancel: () => void;
  locale?: string;
  confirm: boolean;
  format: (date: Date) => string;
}

const DatePickerContext = React.createContext<DatePickerContextValue | null>(null);
/** True inside DatePickerContent, so a preset knows whether it is in the panel. */
const InPanelContext = React.createContext(false);

function useDatePicker() {
  const ctx = React.useContext(DatePickerContext);
  if (!ctx) throw new Error("DatePicker parts must be inside <DatePicker>.");
  return ctx;
}

function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** BCP 47 tag for names and the trigger text, e.g. "id-ID". Default: the browser's. */
  locale?: string;
  /** How the trigger shows the date. Default: e.g. "8 Dec 2026" in the locale. */
  formatOptions?: Intl.DateTimeFormatOptions;
  /** Picking a day only marks it; Apply in DatePickerFooter saves it. Default false. */
  confirm?: boolean;
  /** Adds a hidden input with YYYY-MM-DD, for forms that post. */
  name?: string;
  children?: React.ReactNode;
}

function DatePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  locale,
  formatOptions,
  confirm = false,
  name,
  children,
}: DatePickerProps) {
  const [valueState, setValueState] = React.useState<Date | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : valueState;
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp !== undefined ? openProp : openState;
  const [draft, setDraft] = React.useState<Date | null>(value);

  const setOpen = (next: boolean) => {
    if (next) setDraft(value);
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };

  const save = (date: Date | null) => {
    const next = date ? startOfDay(date) : null;
    if (valueProp === undefined) setValueState(next);
    if (!isSameDay(next, value) || (next === null) !== (value === null)) onValueChange?.(next);
  };

  const formatter = React.useMemo(
    () => new Intl.DateTimeFormat(locale, formatOptions ?? { day: "numeric", month: "short", year: "numeric" }),
    [locale, formatOptions]
  );

  const ctx: DatePickerContextValue = {
    value,
    draft,
    setDraft,
    locale,
    confirm,
    format: (d) => formatter.format(d),
    pick: (date) => {
      if (confirm) {
        setDraft(date);
      } else {
        save(date);
        setOpen(false);
      }
    },
    select: (date) => {
      setDraft(date);
      save(date);
      if (open) setOpen(false);
    },
    commit: () => {
      save(draft);
      setOpen(false);
    },
    cancel: () => {
      setDraft(value);
      setOpen(false);
    },
  };

  return (
    <DatePickerContext.Provider value={ctx}>
      <Popover open={open} onOpenChange={(next) => setOpen(next)}>
        {children}
      </Popover>
      {name && <input type="hidden" name={name} value={value ? toIso(value) : ""} />}
    </DatePickerContext.Provider>
  );
}

// ── Trigger ──
const triggerVariants = cva(
  [
    "flex w-full min-w-0 items-center gap-2 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border border-[color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))] text-left cursor-[var(--orbit-cursor,pointer)]",
    "text-[var(--orbit-foreground)] outline-none transition-[border-color,box-shadow] duration-150",
    "focus-visible:border-[var(--orbit-ring)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "data-[popup-open]:border-[var(--orbit-ring)]",
    "aria-[invalid=true]:border-[var(--orbit-destructive)]",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        glass: "bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))] backdrop-blur-md",
        solid: "bg-[var(--orbit-background)]",
      },
      // Same heights as Input and SelectTrigger.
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

export interface DatePickerTriggerProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children">,
    VariantProps<typeof triggerVariants> {
  /** Shown while no date is picked. */
  placeholder?: React.ReactNode;
  /** Replace the text, e.g. (date) => `Expires ${format(date)}`. */
  children?: (date: Date | null, format: (d: Date) => string) => React.ReactNode;
  /** Replace the calendar icon. Pass null to hide it. */
  icon?: React.ReactNode;
}

const DatePickerTrigger = React.forwardRef<HTMLButtonElement, DatePickerTriggerProps>(
  ({ className, variant, size, shape, placeholder = "Pick a date", children, icon, ...props }, ref) => {
    const { value, format } = useDatePicker();
    return (
      <PopoverTrigger
        ref={ref}
        data-slot="date-picker-trigger"
        className={cn(triggerVariants({ variant, size, shape }), className)}
        {...props}
      >
        {icon !== null && (
          <span className="flex shrink-0 text-[var(--orbit-muted-foreground)] [&_svg]:size-4">
            {icon ?? <CalendarDays aria-hidden />}
          </span>
        )}
        <span
          data-placeholder={value ? undefined : ""}
          className="min-w-0 flex-1 truncate data-[placeholder]:text-[var(--orbit-muted-foreground)]"
        >
          {children ? children(value, format) : value ? format(value) : placeholder}
        </span>
      </PopoverTrigger>
    );
  }
);
DatePickerTrigger.displayName = "DatePickerTrigger";

// ── Content ──
export interface DatePickerContentProps extends Omit<PopoverContentProps, "title"> {
  /** Heading of the sheet on phones. Hidden on the desktop panel. */
  title?: React.ReactNode;
}

const DatePickerContent = React.forwardRef<HTMLDivElement, DatePickerContentProps>(
  ({ className, title, children, align = "start", layout, ...props }, ref) => (
    <PopoverContent
      ref={ref}
      align={align}
      layout={layout}
      data-slot="date-picker-content"
      className={cn("md:w-auto", className)}
      {...props}
    >
      {title != null && (layout ?? "responsive") !== "popover" && (
        <div
          data-slot="date-picker-title"
          className={cn(
            "min-h-11 content-center pr-12 text-lg font-semibold tracking-tight",
            (layout ?? "responsive") === "responsive" && "grid md:hidden"
          )}
        >
          {title}
        </div>
      )}
      <InPanelContext.Provider value={true}>{children}</InPanelContext.Provider>
    </PopoverContent>
  )
);
DatePickerContent.displayName = "DatePickerContent";

/** The month grid inside DatePickerContent. Takes Calendar's min, max, disabled, weekStartsOn... */
function DatePickerCalendar(
  props: Omit<CalendarProps, "value" | "defaultValue" | "onValueChange" | "locale">
) {
  const { draft, value, pick, confirm, locale } = useDatePicker();
  return (
    <Calendar
      data-slot="date-picker-calendar"
      locale={locale}
      defaultMonth={(confirm ? draft : value) ?? undefined}
      value={confirm ? draft : value}
      onValueChange={(d) => pick(d)}
      {...props}
    />
  );
}

/**
 * A row of quick picks, e.g. "30 days". Scrolls sideways on phones. Optional:
 * use it inside DatePickerContent or under the trigger, not both.
 */
const DatePickerPresets = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      data-slot="date-picker-presets"
      className={cn(
        "-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] md:flex-wrap md:overflow-visible",
        className
      )}
      {...props}
    />
  )
);
DatePickerPresets.displayName = "DatePickerPresets";

export interface DatePickerPresetProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** The day it picks; null clears the date (e.g. "No end date"). */
  date: Date | null;
}

const DatePickerPreset = React.forwardRef<HTMLButtonElement, DatePickerPresetProps>(
  ({ className, date, onClick, type = "button", ...props }, ref) => {
    const { draft, value, confirm, pick, select } = useDatePicker();
    const inPanel = React.useContext(InPanelContext);
    // In the panel a preset acts like a day in the calendar (with `confirm` it
    // only marks it). Under the trigger it saves at once.
    const current = inPanel && confirm ? draft : value;
    const active = date === null ? current === null : isSameDay(current, date);
    return (
      <button
        ref={ref}
        type={type}
        data-slot="date-picker-preset"
        data-active={active ? "" : undefined}
        aria-pressed={active}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          const next = date ? startOfDay(date) : null;
          if (inPanel) pick(next);
          else select(next);
        }}
        className={cn(
          "cursor-[var(--orbit-cursor,pointer)] inline-flex h-9 shrink-0 items-center rounded-full border border-[var(--orbit-border)] px-3.5 text-sm font-medium whitespace-nowrap outline-none md:h-8 md:px-3 md:text-xs",
          "bg-[color-mix(in_srgb,var(--orbit-background)_50%,transparent)] hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
          "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] active:scale-[0.97]",
          "data-[active]:border-transparent data-[active]:bg-[color-mix(in_srgb,var(--orbit-primary)_14%,transparent)] data-[active]:text-[var(--orbit-primary)]",
          className
        )}
        {...props}
      />
    );
  }
);
DatePickerPreset.displayName = "DatePickerPreset";

export interface DatePickerFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  applyLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** Replace the buttons; use DatePickerApply / DatePickerCancel inside. */
  children?: React.ReactNode;
}

const FOOTER_BUTTON =
  "cursor-[var(--orbit-cursor,pointer)] inline-flex h-11 items-center justify-center rounded-[var(--orbit-radius)] px-4 text-base font-medium outline-none md:h-9 md:text-sm focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] active:scale-[0.98] disabled:opacity-50";

/** Apply and Cancel for <DatePicker confirm>. Stacked full width on phones. */
const DatePickerFooter = React.forwardRef<HTMLDivElement, DatePickerFooterProps>(
  ({ className, applyLabel = "Apply", cancelLabel = "Cancel", children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="date-picker-footer"
      className={cn(
        "flex flex-col-reverse gap-2 border-t border-[var(--orbit-border)] pt-3 md:flex-row md:justify-end",
        className
      )}
      {...props}
    >
      {children ?? (
        <>
          <DatePickerCancel>{cancelLabel}</DatePickerCancel>
          <DatePickerApply>{applyLabel}</DatePickerApply>
        </>
      )}
    </div>
  )
);
DatePickerFooter.displayName = "DatePickerFooter";

const DatePickerApply = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, onClick, type = "button", ...props }, ref) => {
    const { commit } = useDatePicker();
    return (
      <button
        ref={ref}
        type={type}
        data-slot="date-picker-apply"
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) commit();
        }}
        className={cn(FOOTER_BUTTON, "bg-[var(--orbit-foreground)] text-[var(--orbit-background)]", className)}
        {...props}
      />
    );
  }
);
DatePickerApply.displayName = "DatePickerApply";

const DatePickerCancel = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, onClick, type = "button", ...props }, ref) => {
    const { cancel } = useDatePicker();
    return (
      <button
        ref={ref}
        type={type}
        data-slot="date-picker-cancel"
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) cancel();
        }}
        className={cn(
          FOOTER_BUTTON,
          "border border-[var(--orbit-border)] hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_6%,transparent)]",
          className
        )}
        {...props}
      />
    );
  }
);
DatePickerCancel.displayName = "DatePickerCancel";

export {
  DatePicker,
  DatePickerTrigger,
  DatePickerContent,
  DatePickerCalendar,
  DatePickerPresets,
  DatePickerPreset,
  DatePickerFooter,
  DatePickerApply,
  DatePickerCancel,
  useDatePicker,
};
