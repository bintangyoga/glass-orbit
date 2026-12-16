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
 * Mobile first: two cards to a row on phones with the number at 24px, four to a row
 * from the lg breakpoint (1024px) up (StatCardGrid). The change is green when it
 * goes up and red when it goes down; pass `invert` for numbers where down is good
 * (returns, cancelled orders). It is spelled out for screen readers ("up 23.3%"),
 * not only shown with colour and an arrow. `loading` shows skeleton bars.
 * glass={false} gives a solid card, `tint` colours it like Card.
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
            <p
              data-slot="stat-card-value"
              className="text-2xl font-semibold leading-tight tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-[1.75rem]"
            >
              {value}
            </p>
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
                  good === true && "bg-[color-mix(in_srgb,var(--orbit-success,#169a4f)_14%,transparent)] text-[var(--orbit-success,#169a4f)]",
                  good === false && "bg-[color-mix(in_srgb,var(--orbit-destructive)_14%,transparent)] text-[var(--orbit-destructive)]",
                  good === undefined && "bg-[color-mix(in_srgb,var(--orbit-foreground)_8%,transparent)] text-[var(--orbit-muted-foreground)]"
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

/** Two cards to a row on phones, four from 1024px up. `columns` changes the desktop count. */
const StatCardGrid = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { columns?: 2 | 3 | 4 }
>(({ className, columns = 4, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="stat-card-grid"
    className={cn(
      "grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4",
      columns === 3 && "lg:grid-cols-3",
      columns === 4 && "lg:grid-cols-4",
      className
    )}
    {...props}
  />
));
StatCardGrid.displayName = "StatCardGrid";

export { StatCard, StatCardGrid };
