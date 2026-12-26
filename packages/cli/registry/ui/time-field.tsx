"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger, useIsDesktop } from "./popover";

/**
 * glass-orbit TimeField
 *
 * A time people type. The value is always 24-hour "HH:mm" ("09:30"), or null while it
 * is empty or half filled in, whatever the field shows.
 *
 * <Field>
 *   <FieldLabel>Opens at</FieldLabel>
 *   <TimeField value={time} onValueChange={setTime} />
 * </Field>
 *
 * With a list of times to pick from, opened by its own button:
 *
 * <TimeField value={time} onValueChange={setTime} min="08:00" max="17:00" step={30}>
 *   <TimeFieldInput />
 *   <TimeFieldList />
 * </TimeField>
 *
 * Mobile first: on phones and touch tablets it is a real <input type="time">, 44px tall
 * on phones, so a tap opens the device's own picker; the device's setting decides 12 or
 * 24 hours there, and there is no list button. With a mouse, from the md breakpoint
 * (768px) up, it is typed in parts: 0930 gives 09:30, Up and Down change a part, Left and
 * Right move, Backspace clears, A and P set AM and PM, and a pasted "9:30 pm" fills all
 * of it. `hourCycle` is 12 or 24; without it the `locale` decides.
 *
 * `min` and `max` do not block typing: a time outside them, or a half filled one, is
 * marked invalid when the field loses focus. A `min` later than `max` runs past midnight.
 * A form can't be sent while it is half filled. Its value is null already then, so to
 * empty it from outside give the field a new `key`; a form reset empties it too.
 *
 * Inside a Field it takes the label, hint, error, invalid and disabled state. `name` posts
 * "HH:mm" in a form. glass={false} gives a solid field. All words change with `labels`.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/time-field
 */

export type HourCycle = 12 | 24;
type Period = "am" | "pm";
type Part = "hour" | "minute" | "period";

const two = (n: number) => String(n).padStart(2, "0");

/** "09:30" (seconds are ignored) → 570. Anything else gives null. */
function toMinutes(time: string | null | undefined): number | null {
  const match = time?.match(/^([01]\d|2[0-3]):([0-5]\d)(?!\d)/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

const fromMinutes = (minutes: number) => `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;

/** A written time to "HH:mm": "9:30 pm" → "21:30", "0930" and "9.30" → "09:30". Not a time gives null. */
export function parseTime(text: string): string | null {
  const match = text.trim().toLowerCase().match(/^(\d{1,2})(?:[:.]?(\d{2}))?(?::\d{2})?\s*(?:([ap])\.?(?:m\.?)?)?$/);
  if (!match) return null;
  const minute = Number(match[2] ?? 0);
  let hour = Number(match[1]);
  if (match[3]) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (match[3] === "p" ? 12 : 0);
  }
  return hour > 23 || minute > 59 ? null : `${two(hour)}:${two(minute)}`;
}

/** Whether a time lies between min and max, both included. A min later than max runs past midnight. */
export function isTimeInRange(time: string, min?: string, max?: string): boolean {
  const at = toMinutes(time);
  if (at === null) return false;
  const from = toMinutes(min) ?? 0;
  const to = toMinutes(max) ?? 1439;
  return from <= to ? at >= from && at <= to : at >= from || at <= to;
}

/** Every `step` minutes from min to max: the times in the list. */
export function timeOptions(min?: string, max?: string, step = 30): string[] {
  const from = toMinutes(min) ?? 0;
  let to = toMinutes(max) ?? 1439;
  if (to < from) to += 1440;
  const by = Math.max(1, Math.floor(step) || 1);
  const times: string[] = [];
  for (let at = from; at <= to; at += by) times.push(fromMinutes(at % 1440));
  return times;
}

/** 12 or 24, the way a locale writes the time. Without a locale: the browser's. */
export function localeHourCycle(locale?: string): HourCycle {
  return new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 ? 12 : 24;
}

/** What a locale calls AM and PM. */
function periodNames(locale?: string): Record<Period, string> {
  const format = new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true, timeZone: "UTC" });
  const name = (hour: number) =>
    format.formatToParts(new Date(Date.UTC(2026, 0, 1, hour))).find((part) => part.type === "dayPeriod")?.value;
  return { am: name(9) ?? "AM", pm: name(21) ?? "PM" };
}

// ── The parts while someone types ──
interface Draft {
  /** 0 to 23, or 1 to 12 in a 12-hour field. */
  hour: number | null;
  minute: number | null;
  period: Period | null;
  /** A first digit that waits for a second one: "3–". */
  typed: { part: Part; digit: number } | null;
}

function toDraft(value: string | null, cycle: HourCycle): Draft {
  const at = toMinutes(value);
  if (at === null) return { hour: null, minute: null, period: null, typed: null };
  const hour = Math.floor(at / 60);
  return {
    hour: cycle === 12 ? hour % 12 || 12 : hour,
    minute: at % 60,
    period: hour < 12 ? "am" : "pm",
    typed: null,
  };
}

function fromDraft({ hour, minute, period }: Draft, cycle: HourCycle): string | null {
  if (hour === null || minute === null) return null;
  if (cycle === 24) return `${two(hour)}:${two(minute)}`;
  return period === null ? null : `${two((hour % 12) + (period === "pm" ? 12 : 0))}:${two(minute)}`;
}

/** Puts a typed number in its part. In a 12-hour field 0 means 12. */
function fill(draft: Draft, part: Part, n: number, cycle: HourCycle): Draft {
  return { ...draft, typed: null, [part]: part === "hour" && cycle === 12 && n === 0 ? 12 : n };
}

/** One digit in the hours or minutes. `done` means the part is full and focus moves on. */
function typeDigit(draft: Draft, part: "hour" | "minute", digit: number, cycle: HourCycle): { draft: Draft; done: boolean } {
  const max = part === "minute" ? 59 : cycle === 12 ? 12 : 23;
  if (draft.typed?.part === part) {
    const n = draft.typed.digit * 10 + digit;
    if (n <= max) return { draft: fill(draft, part, n, cycle), done: true };
  }
  if (digit * 10 > max) return { draft: fill(draft, part, digit, cycle), done: true };
  return { draft: { ...draft, typed: { part, digit } }, done: false };
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Up (1) or Down (-1) in one part. It wraps; minutes land on the times `step` allows. */
function stepPart(draft: Draft, part: Part, by: 1 | -1, cycle: HourCycle, step: number, offset: number): Draft {
  if (part === "period") {
    const next: Period = draft.period === null ? (by === 1 ? "am" : "pm") : draft.period === "am" ? "pm" : "am";
    return { ...draft, typed: null, period: next };
  }
  if (part === "hour") {
    const count = cycle === 12 ? 12 : 24;
    const next = draft.hour === null ? (by === 1 ? 0 : count - 1) : ((draft.hour % count) + by + count) % count;
    return fill(draft, "hour", next, cycle);
  }
  const grid = gcd(Math.max(1, Math.floor(step) || 1), 60);
  const allowed = Array.from({ length: 60 / grid }, (_, i) => (offset % grid) + i * grid);
  const { minute } = draft;
  if (by === -1) allowed.reverse();
  const next = minute === null ? undefined : allowed.find((m) => (by === 1 ? m > minute : m < minute));
  return fill(draft, "minute", next ?? allowed[0], cycle);
}

// ── Desktop or the device's own picker ──
const TOUCH_QUERY = "(pointer: coarse)";
function subscribeTouch(onChange: () => void) {
  const query = window.matchMedia(TOUCH_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True where people type: from md up, without a touch screen as the main pointer (no keyboard opens for the parts). */
function useTypedParts() {
  const isDesktop = useIsDesktop();
  const touch = React.useSyncExternalStore(subscribeTouch, () => window.matchMedia(TOUCH_QUERY).matches, () => true);
  return isDesktop && !touch;
}

export interface TimeFieldLabels {
  hour: string;
  minute: string;
  period: string;
  /** Read out for a part without a value. */
  empty: string;
  /** The list button and the list. */
  list: string;
  /** The browser's message when a form is sent with a half filled time. */
  incomplete: string;
  /** Default: what the locale uses, e.g. "AM". */
  am?: string;
  pm?: string;
}

const defaultLabels: TimeFieldLabels = {
  hour: "hours",
  minute: "minutes",
  period: "AM / PM",
  empty: "empty",
  list: "Choose a time",
  incomplete: "Fill in the whole time.",
};

type Control = React.ComponentPropsWithRef<"input">;

interface TimeFieldContextValue {
  control: Control;
  /** Typed in parts, or the device's own input. */
  parts: boolean;
  value: string | null;
  draft: Draft;
  cycle: HourCycle;
  names: Record<Period, string>;
  labels: TimeFieldLabels;
  min?: string;
  max?: string;
  step?: number;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  glass: boolean;
  /** Name and hint for the group of parts. */
  aria: Pick<React.AriaAttributes, "aria-label" | "aria-labelledby" | "aria-describedby">;
  rootRef: React.RefObject<HTMLDivElement | null>;
  popupRef: React.RefObject<HTMLDivElement | null>;
  live: React.RefObject<Draft>;
  edit: (draft: Draft) => void;
  settle: () => void;
  setTime: (time: string | null) => void;
  focusPart: () => void;
}

const TimeFieldContext = React.createContext<TimeFieldContextValue | null>(null);
function useTimeField(part: string) {
  const context = React.useContext(TimeFieldContext);
  if (!context) throw new Error(`${part} must be inside <TimeField>.`);
  return context;
}

// ── Root ──
const timeFieldVariants = cva(
  [
    "relative flex w-full min-w-0 cursor-text items-center gap-2 rounded-[var(--orbit-control-radius,var(--orbit-radius))] border text-[var(--orbit-foreground)]",
    "bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_1%,var(--orbit-background)))] [.dark_&]:bg-[var(--orbit-field,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] backdrop-blur-md",
    "border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_36%,var(--orbit-input))))] [.dark_&]:border-[color:color-mix(in_srgb,var(--orbit-foreground)_var(--orbit-field-lift,0%),var(--orbit-field-border,color-mix(in_srgb,var(--orbit-foreground)_18%,var(--orbit-input))))]",
    "outline-none transition-[border-color,box-shadow] duration-150 motion-reduce:transition-none",
    // The list is open
    "has-[button[data-popup-open]]:border-[var(--orbit-ring)]",
    "has-[:is([role=spinbutton],input):focus]:ring-[3px]",
    "has-[:is([role=spinbutton],input):focus:not([aria-invalid=true])]:border-[var(--orbit-ring)] has-[:is([role=spinbutton],input):focus:not([aria-invalid=true])]:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]",
    "has-[:is([role=spinbutton],input)[aria-invalid=true]]:border-[var(--orbit-destructive)] has-[:is([role=spinbutton],input)[aria-invalid=true]]:ring-[color-mix(in_srgb,var(--orbit-destructive)_25%,transparent)]",
    // Glass off and disabled only change the variables, so both themes follow
    "[[data-orbit-glass=off]_&:not([data-disabled]):not([data-readonly])]:[--orbit-field:var(--orbit-background)] [&[data-orbit-glass=off]:not([data-disabled]):not([data-readonly])]:[--orbit-field:var(--orbit-background)]",
    "[[data-orbit-glass=off]_&]:backdrop-blur-none data-[orbit-glass=off]:backdrop-blur-none",
    "data-[disabled]:[--orbit-field:var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background)))] data-[disabled]:[--orbit-field-border:var(--orbit-field-disabled-border,var(--orbit-border))]",
    "[.dark_&]:data-[disabled]:[--orbit-field:var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background)))]",
    // Read-only: the same grey as disabled, with the text and border of a ready field
    "[&[data-readonly]:not([data-disabled])]:[--orbit-field:var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_7%,var(--orbit-background))))] [.dark_&[data-readonly]:not([data-disabled])]:[--orbit-field:var(--orbit-field-readonly,var(--orbit-field-disabled,color-mix(in_srgb,var(--orbit-foreground)_2.5%,var(--orbit-background))))]",
    // Hover mixes some of the text colour into the border. Focus and error have borders of their own
    "[@media(hover:hover)]:[&:hover:not([data-readonly]):not([data-disabled])]:[--orbit-field-lift:var(--orbit-field-hover,20%)]",
    "data-[disabled]:cursor-not-allowed data-[disabled]:text-[var(--orbit-muted-foreground)]",
  ].join(" "),
  {
    variants: {
      // Corner shape. Without it, --orbit-shape (on <html> or a parent) decides: rounded by default.
      shape: {
        rounded: "[--orbit-control-radius:var(--orbit-radius)] [--orbit-control-inset:0rem]",
        pill: "[--orbit-control-radius:9999px] [--orbit-control-inset:0.375rem]",
      },
      // Same heights as Input
      size: {
        sm: "h-9 px-[calc(0.75rem+var(--orbit-control-inset,0rem))] text-base md:h-8 md:px-[calc(0.625rem+var(--orbit-control-inset,0rem))] md:text-[13px]",
        default: "h-11 px-[calc(0.875rem+var(--orbit-control-inset,0rem))] text-[17px] md:h-10 md:text-[15px]",
        lg: "h-14 px-[calc(1.25rem+var(--orbit-control-inset,0rem))] text-xl md:h-12 md:px-[calc(1rem+var(--orbit-control-inset,0rem))] md:text-[17px]",
      },
    },
    defaultVariants: { size: "default" },
  }
);

export interface TimeFieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange">,
    VariantProps<typeof timeFieldVariants> {
  /** The time as 24-hour "HH:mm", or null for empty. Use with onValueChange. */
  value?: string | null;
  /** Starting time when you do not control it. */
  defaultValue?: string | null;
  /** Called with "HH:mm" once every part is filled in, and with null when a part is cleared. */
  onValueChange?: (value: string | null) => void;
  /** Earliest time, "HH:mm". An earlier one is marked invalid. */
  min?: string;
  /** Latest time, "HH:mm". A later one is marked invalid. */
  max?: string;
  /** Minutes between the times in the list (default 30), and what Up and Down add to the minutes (default 1). */
  step?: number;
  /** 12 or 24 hours. Default: from `locale`. Phones and touch tablets use the device's setting. */
  hourCycle?: HourCycle;
  /** BCP 47 tag, e.g. "id-ID", for the hour cycle and the AM / PM names. Default: the browser's. */
  locale?: string;
  /** Posts "HH:mm" in a form. Not sent while disabled. */
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** A form can't be sent until a time is filled in. */
  required?: boolean;
  /** Glass field (default) or solid. */
  glass?: boolean;
  /** Replace the clock. Pass null to hide it. */
  icon?: React.ReactNode;
  /** Words for screen readers, and your own AM / PM. */
  labels?: Partial<TimeFieldLabels>;
}

/** The field. Without children it is just the time; add TimeFieldInput and TimeFieldList for the list. */
const TimeField = React.forwardRef<HTMLDivElement, TimeFieldProps>(
  (
    {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      id,
      name,
      disabled = false,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const [own, setOwn] = React.useState<string | null>(defaultValue);
    const [initial] = React.useState(own);
    const at = toMinutes(valueProp !== undefined ? valueProp : own);
    const value = at === null ? null : fromMinutes(at);
    const setValue = (next: string | null) => {
      if (next === value) return;
      if (valueProp === undefined) setOwn(next);
      onValueChange?.(next);
    };

    // Field.Control makes this the Field's control and hands over its id, label, hint and state.
    return (
      <FieldPrimitive.Control
        id={id}
        name={name}
        value={value ?? ""}
        disabled={disabled}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        render={(control, state) => (
          <TimeFieldRoot
            {...props}
            ref={ref}
            control={control as Control}
            // An id of your own wins over the Field's, so two controls can share one Field
            controlId={id ?? control.id}
            ariaLabel={ariaLabel}
            ariaLabelledBy={ariaLabelledBy ?? (ariaLabel ? undefined : control["aria-labelledby"])}
            value={value}
            setValue={setValue}
            onFormReset={() => setOwn(initial)}
            disabled={state.disabled}
          />
        )}
      />
    );
  }
);
TimeField.displayName = "TimeField";

interface TimeFieldRootProps extends Omit<TimeFieldProps, "value" | "defaultValue" | "onValueChange" | "name"> {
  control: Control;
  controlId?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  value: string | null;
  setValue: (value: string | null) => void;
  onFormReset: () => void;
}

const TimeFieldRoot = React.forwardRef<HTMLDivElement, TimeFieldRootProps>(
  (
    {
      control,
      controlId,
      ariaLabel,
      ariaLabelledBy,
      value,
      setValue,
      onFormReset,
      min,
      max,
      step,
      hourCycle,
      locale,
      disabled = false,
      readOnly = false,
      required = false,
      glass = true,
      icon,
      labels: labelsProp,
      size,
      shape,
      className,
      children,
      onBlur,
      onFocus,
      onMouseDown,
      onClick,
      ...props
    },
    forwardedRef
  ) => {
    const parts = useTypedParts();
    // The browser's own language is only read here after hydration: the server renders the device's input.
    const cycle = hourCycle ?? (parts ? localeHourCycle(locale) : 24);
    const localeNames = React.useMemo(() => (parts ? periodNames(locale) : { am: "AM", pm: "PM" }), [parts, locale]);
    const labels = { ...defaultLabels, ...labelsProp };
    const names = { am: labels.am ?? localeNames.am, pm: labels.pm ?? localeNames.pm };

    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const popupRef = React.useRef<HTMLDivElement | null>(null);
    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    const [own, setOwn] = React.useState<Draft>(() => toDraft(value, cycle));
    // null: start again from the value, whatever was typed
    const [seen, setSeen] = React.useState<{ value: string | null; cycle: HourCycle } | null>({ value, cycle });
    // Changed from outside: start again from the value. A part cleared here also gives null, and stays.
    if (!seen || seen.value !== value || seen.cycle !== cycle) {
      setSeen({ value, cycle });
      if (!seen || seen.cycle !== cycle || fromDraft(own, cycle) !== value) setOwn(toDraft(value, cycle));
    }
    // A full time that the parent did not take shows the parent's value
    const full = fromDraft(own, cycle);
    const draft = full !== null && full !== value ? toDraft(value, cycle) : own;
    // Moving focus runs the blur handler before React renders, so handlers read the newest draft here
    const live = React.useRef(draft);
    live.current = draft;

    // Nothing is marked invalid while someone is still typing
    const [editing, setEditing] = React.useState(false);
    const unfinished = value === null && (draft.hour !== null || draft.minute !== null || draft.period !== null);
    const outside = value !== null && !isTimeInRange(value, min, max);
    const ariaInvalid = control["aria-invalid"];
    const invalid =
      !disabled && ((ariaInvalid != null && ariaInvalid !== "false" && ariaInvalid !== false) || (!editing && (unfinished || outside)));

    const formInput = () => rootRef.current?.querySelector<HTMLInputElement>('input[type="time"]');
    // The device's own input reports a half filled time by itself
    const problem = parts && unfinished && !disabled ? labels.incomplete : "";
    React.useLayoutEffect(() => {
      const input = formInput();
      if (!input || !problem) return;
      input.setCustomValidity(problem);
      return () => input.setCustomValidity("");
    }, [problem]);

    React.useEffect(() => {
      const owner = formInput()?.form;
      const reset = (event: Event) =>
        setTimeout(() => {
          if (event.defaultPrevented) return;
          onFormReset();
          setSeen(null);
          setEditing(false);
        }, 0);
      owner?.addEventListener("reset", reset);
      return () => owner?.removeEventListener("reset", reset);
    });

    const edit = (next: Draft) => {
      live.current = next;
      setOwn(next);
      setEditing(true);
      setValue(fromDraft(next, cycle));
    };
    const settle = () => {
      const { typed } = live.current;
      if (typed) edit(fill(live.current, typed.part, typed.digit, cycle));
    };
    const setTime = (time: string | null) => {
      const next = toDraft(time, cycle);
      live.current = next;
      setOwn(next);
      setEditing(true);
      setValue(time);
    };
    const focusPart = () => {
      const all = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="spinbutton"]') ?? []);
      (all.find((part) => !part.hasAttribute("aria-valuenow")) ?? all[0])?.focus();
    };

    // A plain <label htmlFor>, outside a Field, names the group of parts too.
    const [nativeLabelId, setNativeLabelId] = React.useState<string>();
    React.useEffect(() => {
      const input = controlId ? (document.getElementById(controlId) as HTMLInputElement | null) : null;
      const label = input?.labels?.[0];
      if (label && !label.id) label.id = `${controlId}-label`;
      setNativeLabelId(label?.id);
    }, [controlId, parts]);

    const describedBy = control["aria-describedby"];
    const context: TimeFieldContextValue = {
      control: { ...control, id: controlId, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy },
      parts,
      value,
      draft,
      cycle,
      names,
      labels,
      min,
      max,
      step,
      required,
      disabled,
      readOnly,
      invalid,
      glass,
      aria: {
        "aria-label": ariaLabel,
        "aria-labelledby": ariaLabelledBy ?? (ariaLabel ? undefined : nativeLabelId),
        "aria-describedby": describedBy,
      },
      rootRef,
      popupRef,
      live,
      edit,
      settle,
      setTime,
      focusPart,
    };

    /** A press on the icon or the empty space, not on a part, the input, the list button or the list. */
    const onSpace = (event: React.MouseEvent) =>
      !disabled &&
      !event.defaultPrevented &&
      event.currentTarget.contains(event.target as Element) &&
      !(event.target as Element).closest("[role=spinbutton],button,input");

    return (
      <TimeFieldContext.Provider value={context}>
        <div
          ref={setRootRef}
          data-slot="time-field"
          data-disabled={disabled ? "" : undefined}
          data-readonly={readOnly ? "" : undefined}
          data-invalid={invalid ? "" : undefined}
          data-orbit-glass={glass ? undefined : "off"}
          className={cn(timeFieldVariants({ size, shape }), className)}
          onMouseDown={(event) => {
            onMouseDown?.(event);
            // Keeps the focus where it is until the click
            if (onSpace(event)) event.preventDefault();
          }}
          onClick={(event) => {
            onClick?.(event);
            if (!onSpace(event)) return;
            if (parts) return focusPart();
            const input = event.currentTarget.querySelector("input");
            input?.focus();
            try {
              if (!readOnly) input?.showPicker?.();
            } catch {
              // Not allowed here (an iframe): the focused input still works
            }
          }}
          onFocus={(event) => {
            onFocus?.(event);
            if (parts) control.onFocus?.(event as unknown as React.FocusEvent<HTMLInputElement>);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            const to = event.relatedTarget as Element | null;
            if (to && (rootRef.current?.contains(to) || popupRef.current?.contains(to))) return;
            settle();
            setEditing(false);
            // The parent kept its value although a part was cleared: show it again
            if (value !== null && fromDraft(live.current, cycle) === null) setOwn(toDraft(value, cycle));
            if (parts) {
              // The Field checks the value of the input that holds it, not of this box
              const input = { value: fromDraft(live.current, cycle) ?? "" };
              // The last digit can complete the time right here, before the next render
              if (input.value) formInput()?.setCustomValidity("");
              control.onBlur?.(Object.create(event, { currentTarget: { value: input } }) as React.FocusEvent<HTMLInputElement>);
            }
          }}
          {...props}
        >
          {icon !== null && (
            <span
              data-slot="time-field-icon"
              className="pointer-events-none flex shrink-0 text-[var(--orbit-muted-foreground)] [&_svg]:size-4"
            >
              {icon ?? <Clock aria-hidden />}
            </span>
          )}
          {children ?? <TimeFieldInput />}
        </div>
      </TimeFieldContext.Provider>
    );
  }
);
TimeFieldRoot.displayName = "TimeFieldRoot";

// ── Input ──
/** The time itself: typed parts on desktop, <input type="time"> on phones and touch tablets. */
const TimeFieldInput = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, onPaste, onBlur, ...props }, ref) => {
    const field = useTimeField("TimeFieldInput");
    const { control, parts, value, min, max, required, disabled, readOnly, invalid, cycle, aria, settle, setTime, focusPart } = field;
    // One input holds the form value in both forms, so a form and a Field check it the same way.
    const input = {
      ref: control.ref,
      id: control.id,
      name: control.name,
      type: "time",
      value: value ?? "",
      min,
      max,
      required,
      disabled,
      readOnly,
    } as const;

    if (!parts) {
      return (
        <div
          ref={ref}
          onBlur={onBlur}
          onPaste={onPaste}
          data-slot="time-field-input"
          className={cn("relative flex min-w-0 flex-1 items-center self-stretch tabular-nums", className)}
          {...props}
        >
          <input
            {...control}
            {...input}
            data-slot="time-field-native"
            data-empty={value === null ? "" : undefined}
            aria-invalid={invalid || undefined}
            onChange={(event) => {
              const next = toMinutes(event.target.value);
              setTime(next === null ? null : fromMinutes(next));
            }}
            className={cn(
              "peer m-0 h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-left text-inherit outline-none [font:inherit] disabled:cursor-not-allowed disabled:opacity-100 [.dark_&]:[color-scheme:dark]",
              "[&::-webkit-date-and-time-value]:text-left [&::-webkit-calendar-picker-indicator]:hidden",
              // Some phones draw nothing for an empty time, others their own dashes: ours show instead
              "data-[empty]:[&:not(:focus)]:text-transparent"
            )}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 hidden items-center text-[var(--orbit-muted-foreground)] peer-[[data-empty]:not(:focus)]:flex"
          >
            -- : --
          </span>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        role="group"
        dir="ltr"
        data-slot="time-field-input"
        {...aria}
        onPaste={(event) => {
          onPaste?.(event);
          if (event.defaultPrevented || disabled || readOnly) return;
          event.preventDefault();
          const time = parseTime(event.clipboardData.getData("text"));
          if (time) setTime(time);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          settle();
        }}
        className={cn("-ml-[3px] flex min-w-0 flex-1 items-center whitespace-nowrap tabular-nums", className)}
        {...props}
      >
        <Segment part="hour" />
        <span aria-hidden className="px-px text-[var(--orbit-muted-foreground)]">
          :
        </span>
        <Segment part="minute" />
        {cycle === 12 && <Segment part="period" />}
        <input
          {...input}
          tabIndex={-1}
          aria-hidden
          className="sr-only"
          onChange={() => {}}
          // Reached by the label, or by the browser when the form can't be sent
          onFocus={focusPart}
        />
      </div>
    );
  }
);
TimeFieldInput.displayName = "TimeFieldInput";

function Segment({ part }: { part: Part }) {
  const { draft, cycle, names, labels, min, step, required, disabled, readOnly, invalid, live, edit, settle } =
    useTimeField("TimeFieldInput");
  const typed = draft.typed?.part === part ? draft.typed.digit : null;
  const current = draft[part];
  const [low, high] = part === "period" ? [0, 1] : part === "minute" ? [0, 59] : cycle === 12 ? [1, 12] : [0, 23];
  const now = part === "period" ? (current === null ? null : current === "am" ? 0 : 1) : (typed ?? (current as number | null));
  const text =
    typed !== null
      ? `${typed}–`
      : current === null
        ? "--"
        : part === "period"
          ? names[current as Period]
          : two(current as number);

  const move = (from: HTMLElement, by: 1 | -1) => {
    const all = Array.from(from.parentElement?.querySelectorAll<HTMLElement>('[role="spinbutton"]') ?? []);
    all[all.indexOf(from) + by]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    const { key, currentTarget } = event;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault();
      move(currentTarget, key === "ArrowRight" ? 1 : -1);
      return;
    }
    if (disabled || readOnly || key === "Tab") return;
    const now = live.current;
    const letter = key.toLowerCase();
    const period =
      cycle === 12 && key.length === 1
        ? letter === "a" || letter === names.am[0]?.toLowerCase()
          ? "am"
          : letter === "p" || letter === names.pm[0]?.toLowerCase()
            ? "pm"
            : null
        : null;

    if (/^\d$/.test(key) && part !== "period") {
      const next = typeDigit(now, part, Number(key), cycle);
      edit(next.draft);
      if (next.done) move(currentTarget, 1);
    } else if (period) {
      settle();
      edit({ ...live.current, period });
    } else if (key === "ArrowUp" || key === "ArrowDown") {
      edit(stepPart(now, part, key === "ArrowUp" ? 1 : -1, cycle, step ?? 1, toMinutes(min) ?? 0));
    } else if (key === "Home" || key === "End") {
      if (part === "period") edit({ ...now, period: key === "Home" ? "am" : "pm" });
      else edit(fill(now, part, key === "Home" ? low : high, cycle));
    } else if (key === "Backspace" || key === "Delete") {
      // The first press clears the part, the next one goes back
      if (now.typed || now[part] !== null) edit({ ...now, typed: null, [part]: null });
      else if (key === "Backspace") move(currentTarget, -1);
    } else if (key === "Enter") {
      settle();
      return;
    } else if (/^[:. ]$/.test(key)) {
      if (now.typed) move(currentTarget, 1);
    } else {
      return;
    }
    event.preventDefault();
  };

  return (
    <span
      role="spinbutton"
      tabIndex={disabled ? undefined : 0}
      data-slot="time-field-segment"
      data-part={part}
      data-empty={typed === null && current === null ? "" : undefined}
      aria-label={labels[part]}
      aria-valuemin={low}
      aria-valuemax={high}
      aria-valuenow={now ?? undefined}
      aria-valuetext={now === null ? labels.empty : typed !== null ? String(typed) : text}
      aria-invalid={invalid || undefined}
      aria-required={required || undefined}
      aria-disabled={disabled || undefined}
      aria-readonly={readOnly || undefined}
      onKeyDown={onKeyDown}
      className={cn(
        "cursor-text select-none rounded-[5px] px-[3px] py-0.5 leading-none outline-none data-[empty]:text-[var(--orbit-muted-foreground)]",
        "focus:bg-[color-mix(in_srgb,var(--orbit-ring)_22%,transparent)] focus:text-[var(--orbit-foreground)] aria-disabled:cursor-not-allowed",
        part === "period" && "ml-1.5"
      )}
    >
      {text}
    </span>
  );
}

// ── List ──
export interface TimeFieldListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Classes for the button in the field. className goes to the list. */
  triggerClassName?: string;
}

/**
 * A button at the end of the field that opens the times from `min` to `max`, every `step`
 * minutes (30 without one). A pick saves and closes. Nothing on phones and touch tablets.
 */
const TimeFieldList = React.forwardRef<HTMLDivElement, TimeFieldListProps>(
  ({ className, triggerClassName, ...props }, forwardedRef) => {
    const { parts, value, cycle, names, labels, min, max, step, disabled, readOnly, glass, rootRef, popupRef, setTime } =
      useTimeField("TimeFieldList");
    const [open, setOpen] = React.useState(false);
    const activeRef = React.useRef<HTMLDivElement | null>(null);
    const setPopupRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        popupRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef, popupRef]
    );
    if (!parts) return null;

    return (
      <Popover open={open} onOpenChange={(next) => setOpen(next)}>
        <PopoverTrigger
          data-slot="time-field-list-trigger"
          aria-label={labels.list}
          disabled={disabled || readOnly}
          className={cn(
            "ml-auto -mr-2 inline-flex size-7 shrink-0 cursor-[var(--orbit-cursor,pointer)] items-center justify-center rounded-[calc(var(--orbit-control-radius,var(--orbit-radius))*0.75)] text-[var(--orbit-muted-foreground)] outline-none",
            "hover:bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,transparent)] data-[popup-open]:bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,transparent)]",
            "focus-visible:ring-2 focus-visible:ring-[var(--orbit-ring)] disabled:cursor-not-allowed disabled:bg-transparent",
            triggerClassName
          )}
        >
          <ChevronDown className="size-4" aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          ref={setPopupRef}
          layout="popover"
          variant={glass ? "glass" : "solid"}
          anchor={rootRef}
          align="start"
          aria-label={labels.list}
          initialFocus={activeRef}
          data-slot="time-field-list"
          className={cn(
            "max-h-[min(var(--available-height),14.25rem)] w-auto min-w-[var(--anchor-width)] gap-0 overflow-hidden rounded-[calc(var(--orbit-radius)*1.1)] p-1",
            "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover)] [[data-orbit-glass=off]_&]:backdrop-blur-none",
            className
          )}
          {...props}
        >
          <TimeOptions
            activeRef={activeRef}
            times={timeOptions(min, max, step)}
            value={value}
            label={labels.list}
            text={(time) => {
              const { hour, minute, period } = toDraft(time, cycle);
              return `${two(hour ?? 0)}:${two(minute ?? 0)}${cycle === 12 && period ? ` ${names[period]}` : ""}`;
            }}
            onPick={(time) => {
              setTime(time);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    );
  }
);
TimeFieldList.displayName = "TimeFieldList";

interface TimeOptionsProps {
  activeRef: React.RefObject<HTMLDivElement | null>;
  times: string[];
  value: string | null;
  label: string;
  text: (time: string) => string;
  onPick: (time: string) => void;
}

function TimeOptions({ activeRef, times, value, label, text, onPick }: TimeOptionsProps) {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const search = React.useRef({ text: "", at: 0 });
  // Opens at the picked time, or at the next one in the list
  const picked = value === null ? 0 : times.indexOf(value);
  const active = Math.max(0, picked === -1 ? times.findIndex((time) => time >= value!) : picked);

  // Only the list scrolls, never the page
  React.useLayoutEffect(() => {
    const list = listRef.current;
    const option = activeRef.current;
    if (!list || !option) return;
    // About in the middle, on a whole row
    const row = option.offsetHeight || 1;
    list.scrollTop = Math.round((option.offsetTop - (list.clientHeight - row) / 2) / row) * row;
  }, [activeRef]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(event.currentTarget.children) as HTMLElement[];
    const at = options.indexOf(event.target as HTMLElement);
    const { key } = event;
    let next: number;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (at !== -1) onPick(times[at]);
      return;
    }
    if (key === "ArrowDown") next = Math.min(options.length - 1, at + 1);
    else if (key === "ArrowUp") next = Math.max(0, at - 1);
    else if (key === "Home") next = 0;
    else if (key === "End") next = options.length - 1;
    else if (/^[\d:]$/.test(key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Typing 10 goes to 10:00; a pause starts over
      const { text: before, at: last } = search.current;
      const typed = (event.timeStamp - last < 800 ? before : "") + (key === ":" ? "" : key);
      search.current = { text: typed, at: event.timeStamp };
      const starts = (prefix: string) => times.findIndex((time) => text(time).replace(":", "").startsWith(prefix));
      next = starts(typed);
      if (next === -1) next = starts(`0${typed}`);
    } else return;
    event.preventDefault();
    options[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      data-slot="time-field-options"
      onKeyDown={onKeyDown}
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-py-1"
    >
      {times.map((time, index) => (
        <div
          key={time}
          ref={index === active ? activeRef : undefined}
          role="option"
          tabIndex={index === active ? 0 : -1}
          aria-selected={time === value}
          data-slot="time-field-option"
          data-selected={time === value ? "" : undefined}
          onClick={() => onPick(time)}
          onPointerMove={(event) => {
            if (event.currentTarget.ownerDocument.activeElement !== event.currentTarget) event.currentTarget.focus({ preventScroll: true });
          }}
          className={cn(
            "flex min-h-9 cursor-[var(--orbit-cursor,pointer)] select-none items-center gap-2 rounded-[calc(var(--orbit-control-radius,var(--orbit-radius))*0.8)] px-2.5 py-1.5 text-sm tabular-nums outline-none",
            "focus:bg-[color-mix(in_srgb,var(--orbit-foreground)_7%,transparent)] data-[selected]:font-medium"
          )}
        >
          <span className="flex-1">{text(time)}</span>
          {time === value && <Check className="size-4 shrink-0 text-[var(--orbit-primary)]" aria-hidden />}
        </div>
      ))}
    </div>
  );
}

export { TimeField, TimeFieldInput, TimeFieldList };
