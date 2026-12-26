"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "./input";

/**
 * glass-orbit CurrencyInput
 *
 * A money field for whole amounts, Rupiah by default: people type digits and see
 * "1.250.000" grouped as they type, while your code gets the plain number 1250000.
 * There are no decimals, so a price can never be saved as 12500.5 by mistake.
 *
 * <CurrencyInput value={price} onValueChange={setPrice} />          // Rp, id-ID
 * <CurrencyInput locale="en-US" prefix="$" value={v} onValueChange={setV} />
 * <CurrencyInput locale="en-US" currency="USD" value={v} onValueChange={setV} />   // $ from the code
 * <CurrencyInput currency="EUR" currencyPlacement="suffix" currencyDisplay="code" />   // 100 EUR
 *
 * The unit can be anything: prefix="Rp", suffix="/bulan", prefix="US$". The field makes room
 * for it by measuring it, so a long label never runs into the number.
 *
 * Mobile first: the number keypad opens on phones (inputMode="numeric"), the field is
 * 44px tall with 16px text like Input. Pasting "Rp 1.250.000,00" or "1,250,000.00"
 * gives 1250000: the cents are dropped, never read as part of the number. Cents typed
 * after the decimal mark show while people type, are not in the value, and go on blur.
 * `name` adds a hidden input with the plain number, so a plain <form> posts 1250000.
 * The caret stays next to the digit you typed, even when a separator is added.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/currency-input
 */

/** The grouping character a locale uses ("." for id-ID, "," for en-US). */
export function groupSeparator(locale: string) {
  const part = new Intl.NumberFormat(locale).formatToParts(1000000).find((p) => p.type === "group");
  return part?.value ?? ",";
}

/** 1250000 → "1.250.000" (id-ID). Whole numbers only; null or NaN give "". */
export function formatCurrencyNumber(value: number | null | undefined, locale = "id-ID") {
  if (value == null || !Number.isFinite(value)) return "";
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0, useGrouping: true }).format(Math.trunc(value));
}

const digitsOf = (text: string) => text.replace(/\D/g, "");

function toAmount(digits: string): number | null {
  if (!digits) return null;
  const value = Number(digits);
  return Number.isSafeInteger(value) ? value : Number.MAX_SAFE_INTEGER;
}

// The digits before the decimals. The last "." or "," starts them when the other mark comes
// before it, or when it is not followed by exactly 3 digits: "1.250" is 1250, "1.25" is 1.
function wholeDigits(text: string): string {
  const number = text.match(/\d(?:[\s\S]*\d)?/)?.[0] ?? "";
  const last = Math.max(number.lastIndexOf("."), number.lastIndexOf(","));
  if (last === -1) return digitsOf(number);
  const mark = number[last];
  const head = number.slice(0, last);
  const before = digitsOf(head);
  const once = !head.includes(mark);
  const mixed = once && /[.,]/.test(head);
  // "0,250" and "1250.000" cannot be thousands: a first group has 1 to 3 digits and no leading 0
  const thousands = digitsOf(number.slice(last)).length === 3 && !(once && /^0|^\d{4}/.test(before));
  return !mixed && thousands ? digitsOf(number) : before;
}

/**
 * A written amount to a whole number: "Rp 1.250.000,00" → 1250000, "$1,250.75" → 1250.
 * Decimals are dropped, not rounded. No digits gives null; the cap is Number.MAX_SAFE_INTEGER.
 */
export function parseCurrencyInput(text: string): number | null {
  return toAmount(wholeDigits(text));
}

/**
 * Reads the field after an edit. Typed separators are only grouping ("1.2500" is 12500); decimals can
 * only come in a piece pasted, dropped or autofilled from `insertedFrom` to the caret (null: none).
 */
export function readCurrencyEdit(text: string, caret: number, insertedFrom: number | null) {
  const from = insertedFrom ?? caret;
  const before = digitsOf(text.slice(0, from)) + wholeDigits(text.slice(from, caret));
  return {
    value: toAmount(before + digitsOf(text.slice(caret))),
    /** How many digits sit left of the caret, for caretAfterDigits. */
    digitsBefore: before.replace(/^0+(?=\d)/, "").length,
  };
}

/** The marks that start decimals in a locale: "," for id-ID, "." for en-US, both where neither groups. */
export function decimalMarks(locale: string) {
  const group = groupSeparator(locale);
  return [",", "."].filter((mark) => mark !== group);
}

/**
 * Takes the decimals off the end of the field after an edit, so their digits never join the number.
 * `had`: the decimals the field showed before the edit ("" for none). A mark typed between digits is
 * grouping, not decimals.
 */
export function splitDecimals(text: string, caret: number, insertedFrom: number | null, had: string, marks: string[]) {
  const from = insertedFrom ?? caret;
  let cut = -1;
  if (had) {
    // Right of the caret, or left of what was just typed: the old mark is still there
    const right = text.indexOf(had[0], caret);
    const left = text.slice(0, from).indexOf(had[0]);
    cut = right !== -1 ? right : left;
    // It is gone, and what is right of the caret are the decimals it left behind
    if (cut === -1) text = text.slice(0, caret);
  }
  const typed = insertedFrom == null ? text[caret - 1] : undefined;
  if (cut === -1 && typed && marks.includes(typed) && !/\d/.test(text.slice(caret))) cut = caret - 1;
  if (cut === -1) return { whole: text, decimals: "", decimalsBefore: 0 };
  const decimals = digitsOf(text.slice(cut)).slice(0, 2);
  return {
    whole: text.slice(0, cut),
    decimals: text[cut] + decimals,
    /** Characters of the decimals left of the caret, the mark included; 0 while the caret is in the number. */
    decimalsBefore: caret > cut ? 1 + Math.min(digitsOf(text.slice(cut, caret)).length, decimals.length) : 0,
  };
}

/** Where a piece that came in at once starts and ends in the field, or null when someone typed. */
function insertedRange(event: InputEvent, input: HTMLInputElement, pastedAt: number | null) {
  const end = input.selectionEnd ?? input.value.length;
  const { inputType, data } = event;
  if (inputType === "insertFromPaste" && pastedAt != null) return [pastedAt, end] as const;
  // Phone keyboards insert a clipboard suggestion as text, without a paste
  if (inputType === "insertText" && data && data.length > 1) return [Math.max(0, end - data.length), end] as const;
  // The browser selects what was dropped
  if (inputType === "insertFromDrop" && input.selectionStart !== end) return [input.selectionStart ?? 0, end] as const;
  // Autofill: the whole field is new
  if (!inputType || /^insert(FromPaste|FromDrop|ReplacementText)$/.test(inputType)) return [0, input.value.length] as const;
  return null;
}

/** Where the caret goes in `formatted` so that `digitsBefore` digits sit to its left. */
export function caretAfterDigits(formatted: string, digitsBefore: number) {
  if (digitsBefore <= 0) {
    const first = formatted.search(/\d/);
    return first === -1 ? formatted.length : first;
  }
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen++;
    if (seen === digitsBefore) return i + 1;
  }
  return formatted.length;
}

/** "USD" → "$", "IDR" → "Rp", "EUR" → "€" (or the code itself with display "code"). */
export function currencyLabel(currency: string, locale = "id-ID", display: "symbol" | "code" = "symbol") {
  const code = currency.toUpperCase();
  if (display === "code") return code;
  try {
    const part = new Intl.NumberFormat(locale, { style: "currency", currency: code, currencyDisplay: "narrowSymbol" })
      .formatToParts(0)
      .find((p) => p.type === "currency");
    return part?.value ?? code;
  } catch {
    return code;
  }
}

function clamp(value: number | null, min?: number, max?: number) {
  if (value == null) return value;
  if (max != null && value > max) return max;
  if (min != null && value < min) return min;
  return value;
}

/** The shape sets the radius and the side inset on the wrapper, so the unit and the field both see them */
const SHAPE_CLASS = {
  rounded: "[--orbit-control-radius:var(--orbit-radius)] [--orbit-control-inset:0rem]",
  pill: "[--orbit-control-radius:9999px] [--orbit-control-inset:0.375rem]",
} as const;

export interface CurrencyInputProps
  extends Omit<InputProps, "value" | "defaultValue" | "onValueChange" | "onChange" | "type" | "prefix" | "name"> {
  /** The amount as a whole number, or null for empty. Use with onValueChange. */
  value?: number | null;
  /** Starting amount when you do not control it. */
  defaultValue?: number | null;
  /** Called with the new whole number (or null when the field is emptied). */
  onValueChange?: (value: number | null) => void;
  /** How the digits are grouped. Default "id-ID" (1.250.000). */
  locale?: string;
  /** Text before the number, inside the field, for the unit: "Rp", "$", "US$". Default "Rp". Pass null for none. */
  prefix?: React.ReactNode;
  /** Text after the number, e.g. "/bulan", "IDR" or "€". */
  suffix?: React.ReactNode;
  /**
   * A currency code ("IDR", "USD", "EUR"): shows its symbol as the unit, so you do not type "$" yourself.
   * `prefix` and `suffix`, when given, win over it.
   */
  currency?: string;
  /** Where the `currency` unit goes: before the number (default) or after it. */
  currencyPlacement?: "prefix" | "suffix";
  /** "symbol" (Rp, $, €) or "code" (IDR, USD, EUR) for the `currency` unit. Default "symbol". */
  currencyDisplay?: "symbol" | "code";
  /** Largest amount people can type. Default Number.MAX_SAFE_INTEGER. */
  max?: number;
  /** Smallest amount, applied when the field loses focus. */
  min?: number;
  /** Adds a hidden input with this name holding the plain number, for forms. */
  name?: string;
  /** Classes for the wrapper around the field, prefix and suffix. */
  wrapperClassName?: string;
}

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  (
    {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      locale = "id-ID",
      prefix: prefixProp,
      suffix: suffixProp,
      currency,
      currencyPlacement = "prefix",
      currencyDisplay = "symbol",
      shape,
      max,
      min,
      name,
      className,
      wrapperClassName,
      onBlur,
      onPaste,
      size,
      disabled,
      style,
      ...props
    },
    forwardedRef
  ) => {
    const controlled = valueProp !== undefined;
    const [own, setOwn] = React.useState<number | null>(defaultValue);
    const value = controlled ? valueProp : own;
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const caret = React.useRef<number | null>(null);
    const pastedAt = React.useRef<number | null>(null);
    // Typed decimals, only shown: they belong to the amount they were typed after
    const [typed, setTyped] = React.useState<{ decimals: string; value: number | null } | null>(null);
    const decimals = typed && typed.value === value ? typed.decimals : "";

    const setRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef]
    );

    const commit = (next: number | null) => {
      if (!controlled) setOwn(next);
      if (next !== value) onValueChange?.(next);
    };

    const text = formatCurrencyNumber(value, locale) + decimals;

    // Put the caret back next to the digit that was typed, after React wrote the new text.
    React.useLayoutEffect(() => {
      const node = inputRef.current;
      if (caret.current == null || !node || document.activeElement !== node) return;
      node.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    });

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const input = event.target;
      const range = insertedRange(event.nativeEvent as InputEvent, input, pastedAt.current);
      pastedAt.current = null;
      const end = range?.[1] ?? input.selectionStart ?? input.value.length;
      const from = range?.[0] ?? null;
      const split = splitDecimals(input.value, end, from, decimals, decimalMarks(locale));
      const inNumber = Math.min(end, split.whole.length);
      const edit = readCurrencyEdit(split.whole, inNumber, from != null && from < inNumber ? from : null);
      const next = clamp(edit.value, undefined, max ?? Number.MAX_SAFE_INTEGER);
      const formatted = formatCurrencyNumber(next, locale);
      caret.current = split.decimalsBefore
        ? formatted.length + split.decimalsBefore
        : caretAfterDigits(formatted, edit.digitsBefore);
      if (split.decimals !== decimals || next !== value) {
        setTyped(split.decimals ? { decimals: split.decimals, value: next } : null);
      }
      // A typed grouping mark changes nothing: restore the text and the caret now.
      if (next === value && split.decimals === decimals) {
        input.value = formatted + decimals;
        input.setSelectionRange(caret.current, caret.current);
        caret.current = null;
        return;
      }
      commit(next);
    };

    const handleBlur: NonNullable<InputProps["onBlur"]> = (event) => {
      setTyped(null);
      const clamped = clamp(value, min, max);
      if (clamped !== value) commit(clamped);
      onBlur?.(event);
    };

    const handlePaste: NonNullable<InputProps["onPaste"]> = (event) => {
      onPaste?.(event);
      pastedAt.current = event.currentTarget.selectionStart;
    };

    // The unit: `prefix` / `suffix` win, then `currency` (placed before or after), then "Rp".
    const unit = currency ? currencyLabel(currency, locale, currencyDisplay) : undefined;
    const prefix = prefixProp !== undefined ? prefixProp : unit != null ? (currencyPlacement === "prefix" ? unit : null) : "Rp";
    const suffix = suffixProp !== undefined ? suffixProp : unit != null && currencyPlacement === "suffix" ? unit : undefined;
    const hasPrefix = prefix != null && prefix !== false;
    const hasSuffix = suffix != null && suffix !== false;
    const affix =
      "pointer-events-none absolute inset-y-0 z-10 flex items-center text-[var(--orbit-muted-foreground)] select-none";

    // Measure the unit so the number never runs into it, whatever its length
    const prefixRef = React.useRef<HTMLSpanElement | null>(null);
    const suffixRef = React.useRef<HTMLSpanElement | null>(null);
    const [widths, setWidths] = React.useState({ prefix: 0, suffix: 0 });
    React.useLayoutEffect(() => {
      const measure = () =>
        setWidths((w) => {
          const next = { prefix: prefixRef.current?.offsetWidth ?? 0, suffix: suffixRef.current?.offsetWidth ?? 0 };
          return next.prefix === w.prefix && next.suffix === w.suffix ? w : next;
        });
      measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(measure);
      if (prefixRef.current) observer.observe(prefixRef.current);
      if (suffixRef.current) observer.observe(suffixRef.current);
      return () => observer.disconnect();
    }, [hasPrefix, hasSuffix, prefix, suffix]);
    // Side padding of the field for its size (pill fields add --orbit-control-inset)
    const pad =
      size === "lg"
        ? "[--orbit-cp:1.25rem] md:[--orbit-cp:1rem]"
        : size === "sm"
          ? "[--orbit-cp:0.75rem] md:[--orbit-cp:0.625rem]"
          : "[--orbit-cp:0.875rem]";
    const edge = "calc(var(--orbit-cp) + var(--orbit-control-inset,0rem))";

    return (
      <div
        data-slot="currency-input"
        data-disabled={disabled ? "" : undefined}
        className={cn("relative flex w-full items-center", pad, shape && SHAPE_CLASS[shape], wrapperClassName)}
      >
        {hasPrefix && (
          <span
            ref={prefixRef}
            aria-hidden
            data-slot="currency-input-prefix"
            style={{ left: edge }}
            className={cn(affix, "text-[17px] md:text-[15px]", size === "lg" && "text-xl md:text-[17px]", size === "sm" && "text-base md:text-[13px]")}
          >
            {prefix}
          </span>
        )}
        <Input
          ref={setRef}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          size={size}
          disabled={disabled}
          value={text}
          onChange={handleChange}
          onBlur={handleBlur}
          onPaste={handlePaste}
          className={cn(
            "tabular-nums",
            className
          )}
          style={{
            ...(hasPrefix ? { paddingLeft: `calc(${edge} + ${widths.prefix}px + 0.5rem)` } : null),
            ...(hasSuffix ? { paddingRight: `calc(${edge} + ${widths.suffix}px + 0.5rem)` } : null),
            ...style,
          }}
          {...props}
        />
        {hasSuffix && (
          <span
            ref={suffixRef}
            aria-hidden
            data-slot="currency-input-suffix"
            style={{ right: edge }}
            className={cn(affix, "text-base md:text-sm")}
          >
            {suffix}
          </span>
        )}
        {name ? <input type="hidden" name={name} value={value ?? ""} disabled={disabled} /> : null}
      </div>
    );
  }
);
CurrencyInput.displayName = "CurrencyInput";

export { CurrencyInput };
