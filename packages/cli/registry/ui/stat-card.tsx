"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, type CardProps } from "./card";
import { Skeleton } from "./skeleton";

/**
 * glass-orbit StatCard
 *
 * One number that matters, with how it moved since the period before:
 *
 * <StatCardGrid>
 *   <StatCard
 *     label="Penjualan"
 *     value="Rp 12.450.000"
 *     change={percentChange(12450000, 10100000)}   // 23.3
 *     changeLabel="vs minggu lalu"
 *     icon={<Wallet />}
 *   />
 * </StatCardGrid>
 *
 * Mobile first: two cards to a row on phones, up to four from the lg breakpoint
 * (1024px) up. StatCardGrid goes by its own width too, so inside a narrow panel it
 * keeps fewer cards to a row. The number is 24px on phones and 28px from 640px, and
 * gets smaller to stay on one line in a narrow card. The change is green when it
 * goes up and red when it goes down; pass `invert` for numbers where down is good
 * (returns, cancelled orders). It is spelled out for screen readers ("up 23.3%"),
 * not only shown with colour and an arrow. `loading` shows skeleton bars.
 * glass={false} gives a solid card.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/stat-card
 */

/**
 * The change from `previous` to `current` in percent: percentChange(120, 100) → 20.
 * Returns null when there is nothing to compare with (previous is 0, null or missing).
 */
export function percentChange(current: number | null | undefined, previous: number | null | undefined) {
  if (current == null || previous == null || previous === 0 || !Number.isFinite(current) || !Number.isFinite(previous)) {
    return null;
  }
  return ((current - previous) / Math.abs(previous)) * 100;
}

/** 23.25 → "+23,3%" (id-ID) or "+23.3%" (en-US); 0 → "0%". */
export function formatPercentChange(change: number, locale?: string, fractionDigits = 1) {
  const rounded = Number(change.toFixed(fractionDigits));
  const text = new Intl.NumberFormat(locale, {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  }).format(Math.abs(rounded));
  if (rounded > 0) return `+${text}%`;
  if (rounded < 0) return `−${text}%`;
  return `${text}%`;
}

type Direction = "up" | "down" | "flat";

function directionOf(change: number, fractionDigits: number): Direction {
  const rounded = Number(change.toFixed(fractionDigits));
  if (rounded > 0) return "up";
  if (rounded < 0) return "down";
  return "flat";
}

/** The words of a value, or undefined when a part of it can't be read (a component without children). */
function textOf(node: React.ReactNode): string | undefined {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number" || typeof node === "bigint") return String(node);
  if (Array.isArray(node)) {
    const parts = node.map(textOf);
    return parts.includes(undefined) ? undefined : parts.join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.props.children != null) {
    return textOf(node.props.children);
  }
  return undefined;
}

/**
 * About how wide a text is, in em, a little on the wide side: "128" → 1.86.
 * The card divides its width by this to find the largest size that fits on one line.
 */
export function estimateValueWidth(text: string) {
  let width = 0;
  for (const char of text) {
    if (/[\s.,:;'|!ilj()]/.test(char)) width += 0.3;
    else if (/[mwMW%@]/.test(char)) width += 0.92;
    else if (/[A-Z]/.test(char)) width += 0.7;
    else if (/[a-z]/.test(char)) width += 0.58;
    else width += 0.62;
  }
  return Math.max(1, Math.round(width * 100) / 100);
}

// Darker than the tint in the light theme, for 4.5:1 on it; the dark theme keeps the plain colour.
const CHANGE_TONES = {
  good: "bg-[color-mix(in_srgb,var(--orbit-success,#169a4f)_14%,transparent)] text-[color-mix(in_srgb,var(--orbit-success,#169a4f)_70%,var(--orbit-foreground))] [.dark_&]:text-[var(--orbit-success,#169a4f)]",
  bad: "bg-[color-mix(in_srgb,var(--orbit-destructive)_14%,transparent)] text-[color-mix(in_srgb,var(--orbit-destructive)_70%,var(--orbit-foreground))] [.dark_&]:text-[var(--orbit-destructive)]",
  flat: "bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] text-[color-mix(in_srgb,var(--orbit-muted-foreground)_88%,var(--orbit-foreground))] [.dark_&]:text-[var(--orbit-muted-foreground)]",
};

export interface StatCardProps extends Omit<CardProps, "children" | "variant"> {
  /** What the number is, e.g. "Penjualan". */
  label: React.ReactNode;
  /** The number, already formatted (e.g. "Rp 12.450.000" or "128"). */
  value: React.ReactNode;
  /** Change in percent since the period before, e.g. 23.3 or -4. Leave out or null to hide it. */
  change?: number | null;
  /** What the change compares with, e.g. "vs minggu lalu". */
  changeLabel?: React.ReactNode;
  /** Down is good for this number (returns, cancellations): flips the colours. */
  invert?: boolean;
  /** An icon in a small tile at the top right. */
  icon?: React.ReactNode;
  /** Skeleton bars in place of the number and the change. */
  loading?: boolean;
  /** Read to screen readers while loading. Default "Loading". */
  loadingLabel?: string;
  /** Glass surface (default) or solid. */
  glass?: boolean;
  /** Locale for the percent, e.g. "id-ID" gives "+23,3%". Defaults to the browser's. */
  locale?: string;
  /** Digits after the decimal point in the change. Default 1. */
  fractionDigits?: number;
  /** Words read to screen readers for each direction. Default "up", "down", "no change". */
  directionLabels?: { up: string; down: string; flat: string };
  /** Anything under the change, e.g. a small chart. */
  children?: React.ReactNode;
}

const DEFAULT_DIRECTION_LABELS = { up: "up", down: "down", flat: "no change" };

const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      label,
      value,
      change,
      changeLabel,
      invert = false,
      icon,
      loading = false,
      loadingLabel = "Loading",
      glass = true,
      locale,
      fractionDigits = 1,
      directionLabels = DEFAULT_DIRECTION_LABELS,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const hasChange = change != null && Number.isFinite(change);
    const direction = hasChange ? directionOf(change, fractionDigits) : "flat";
    const good = direction === "flat" ? undefined : (direction === "up") !== invert;
    const text = textOf(value);
    // 7em is about "Rp 12.450.000"
    const valueWidth = text === undefined ? 7 : estimateValueWidth(text);
    const Arrow = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;

    return (
      <Card
        ref={ref}
        data-slot="stat-card"
        variant={glass ? "glass" : "solid"}
        data-orbit-glass={glass ? undefined : "off"}
        aria-busy={loading || undefined}
        className={cn("gap-2 py-4 sm:gap-3 sm:py-5", className)}
        {...props}
      >
        <div className="flex items-start justify-between gap-3 px-4 sm:px-5">
          <p
            data-slot="stat-card-label"
            className="min-w-0 pt-0.5 text-sm font-medium text-[var(--orbit-muted-foreground)] [overflow-wrap:anywhere]"
          >
            {label}
          </p>
          {icon != null && (
            <span
              aria-hidden
              data-slot="stat-card-icon"
              className="flex size-9 shrink-0 items-center justify-center rounded-[calc(var(--orbit-radius)*0.9)] bg-[color-mix(in_srgb,var(--orbit-primary)_12%,transparent)] text-[var(--orbit-primary)] [&_svg]:size-[18px]"
            >
              {icon}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5 px-4 sm:px-5">
          {loading ? (
            <>
              <span className="sr-only">{loadingLabel}</span>
              <Skeleton glass={glass} className="h-7 w-28 rounded-full sm:h-8" />
            </>
          ) : (
            // A size container, so the number can shrink to the card's width. The intrinsic
            // size keeps room for it at 16px where the card is as wide as its content.
            <div
              style={{ "--orbit-stat-value-em": valueWidth } as React.CSSProperties}
              className="[contain-intrinsic-inline-size:calc(min(var(--orbit-stat-value-em),8)*1rem)] [container-type:inline-size]"
            >
              <p
                data-slot="stat-card-value"
                className={cn(
                  "font-semibold leading-tight tracking-tight tabular-nums [overflow-wrap:normal]",
                  "[font-size:clamp(0.75rem,calc(100cqi/var(--orbit-stat-value-em)),1.5rem)]",
                  "sm:[font-size:clamp(0.75rem,calc(100cqi/var(--orbit-stat-value-em)),1.75rem)]"
                )}
              >
                {value}
              </p>
            </div>
          )}
          {loading ? (
            <Skeleton glass={glass} className="h-4 w-36 rounded-full" />
          ) : hasChange ? (
            <p data-slot="stat-card-change" className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs sm:text-sm">
              <span
                data-direction={direction}
                data-good={good === undefined ? undefined : String(good)}
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums",
                  good === undefined ? CHANGE_TONES.flat : good ? CHANGE_TONES.good : CHANGE_TONES.bad
                )}
              >
                <Arrow aria-hidden className="size-3.5" />
                <span className="sr-only">{directionLabels[direction]} </span>
                {formatPercentChange(change, locale, fractionDigits)}
              </span>
              {changeLabel != null && <span className="text-[var(--orbit-muted-foreground)]">{changeLabel}</span>}
            </p>
          ) : null}
        </div>
        {children != null && <div className="px-4 sm:px-5">{children}</div>}
      </Card>
    );
  }
);
StatCard.displayName = "StatCard";

// Cards to a row by the grid's own width, with no container query: a term like
// (20rem - 100%) * 999 is huge while the grid is narrower than 20rem and drops out of max()
// from there. A minimum just over 1/(n+1) of the width gives n columns, whatever the gap.
const GRID_COLUMNS = {
  phone: "grid-cols-[repeat(auto-fill,minmax(max(33.4%,min(100%,(20rem_-_100%)*999)),1fr))]",
  3: "lg:grid-cols-[repeat(auto-fill,minmax(max(25.1%,min(33.4%,(33rem_-_100%)*999),min(100%,(20rem_-_100%)*999)),1fr))]",
  4: "lg:grid-cols-[repeat(auto-fill,minmax(max(20.1%,min(33.4%,(44rem_-_100%)*999),min(100%,(20rem_-_100%)*999)),1fr))]",
};

/**
 * Two cards to a row on phones, four from 1024px up; `columns` changes the desktop count.
 * A grid under 44rem (33rem for three) keeps two to a row, and one under 20rem keeps one.
 */
const StatCardGrid = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { columns?: 2 | 3 | 4 }
>(({ className, columns = 4, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="stat-card-grid"
    className={cn(
      "grid gap-3 sm:gap-4",
      GRID_COLUMNS.phone,
      columns === 3 && GRID_COLUMNS[3],
      columns === 4 && GRID_COLUMNS[4],
      className
    )}
    {...props}
  />
));
StatCardGrid.displayName = "StatCardGrid";

export { StatCard, StatCardGrid };
