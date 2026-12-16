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
 *
 * Mobile first: the number keypad opens on phones (inputMode="numeric"), the field is
 * 44px tall with 16px text like Input. Pasting "Rp 1.250.000,-" keeps the digits.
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

/**
 * "Rp 1.250.000" → 1250000. Every character that is not a digit is dropped, so
 * separators, the currency sign and spaces do not matter. Returns null when there
 * are no digits. Amounts past Number.MAX_SAFE_INTEGER are capped there.
 */
export function parseCurrencyInput(text: string): number | null {
  const digits = text.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  if (!digits) return null;
  const value = Number(digits);
  return Number.isSafeInteger(value) ? value : Number.MAX_SAFE_INTEGER;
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

function clamp(value: number | null, min?: number, max?: number) {
  if (value == null) return value;
  if (max != null && value > max) return max;
  if (min != null && value < min) return min;
  return value;
}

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
  /** Text before the number, inside the field. Default "Rp". Pass null for none. */
  prefix?: React.ReactNode;
  /** Text after the number, e.g. "/bulan". */
  suffix?: React.ReactNode;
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
      prefix = "Rp",
      suffix,
      max,
      min,
      name,
      className,
      wrapperClassName,
      onBlur,
      size,
      disabled,
      ...props
    },
    forwardedRef
  ) => {
    const controlled = valueProp !== undefined;
    const [own, setOwn] = React.useState<number | null>(defaultValue);
    const value = controlled ? valueProp : own;
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const caret = React.useRef<number | null>(null);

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

    const text = formatCurrencyNumber(value, locale);

    // Put the caret back next to the digit that was typed, after React wrote the new text.
    React.useLayoutEffect(() => {
      const node = inputRef.current;
      if (caret.current == null || !node || document.activeElement !== node) return;
      node.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    });

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value;
      const end = event.target.selectionStart ?? raw.length;
      const digitsBefore = raw.slice(0, end).replace(/\D/g, "").replace(/^0+(?=\d)/, "").length;
      let next = parseCurrencyInput(raw);
      next = clamp(next, undefined, max ?? Number.MAX_SAFE_INTEGER);
      const formatted = formatCurrencyNumber(next, locale);
      caret.current = caretAfterDigits(formatted, digitsBefore);
      // A typed separator alone changes nothing: restore the text and the caret now.
      if (next === value) {
        event.target.value = formatted;
        event.target.setSelectionRange(caret.current, caret.current);
        caret.current = null;
        return;
      }
      commit(next);
    };

    const handleBlur: NonNullable<InputProps["onBlur"]> = (event) => {
      const clamped = clamp(value, min, max);
      if (clamped !== value) commit(clamped);
      onBlur?.(event);
    };

    const hasPrefix = prefix != null && prefix !== false;
    const hasSuffix = suffix != null && suffix !== false;
    const affix =
      "pointer-events-none absolute inset-y-0 flex items-center text-[var(--orbit-muted-foreground)] select-none";

    return (
      <div
        data-slot="currency-input"
        data-disabled={disabled ? "" : undefined}
        className={cn("relative flex w-full items-center", wrapperClassName)}
      >
        {hasPrefix && (
          <span
            aria-hidden
            data-slot="currency-input-prefix"
            className={cn(affix, "left-0 pl-3.5 text-base md:pl-3 md:text-sm", size === "lg" && "pl-5 text-lg md:pl-4 md:text-base")}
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
          className={cn(
            "tabular-nums",
            hasPrefix && (size === "lg" ? "pl-14 md:pl-12" : size === "sm" ? "pl-10 md:pl-8" : "pl-11 md:pl-10"),
            hasSuffix && "pr-16",
            className
          )}
          {...props}
        />
        {hasSuffix && (
          <span
            aria-hidden
            data-slot="currency-input-suffix"
            className={cn(affix, "right-0 pr-3.5 text-sm md:pr-3")}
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
