"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { chartTones, type ChartTone } from "./chart";

/**
 * glass-orbit ComparisonList
 *
 * A ranked list for one period against the one before: a label and value, a bar
 * scaled to the largest value, and a sentence with the earlier value and whether it
 * went up or down.
 *
 * <ComparisonList
 *   title="Spending by category"
 *   items={[
 *     { id: "software", label: "Software", value: 650000, previous: 520000 },
 *     { id: "ads", label: "Ads", value: 400000, previous: 400000 },
 *   ]}
 *   valueFormatter={(n) => `Rp ${n.toLocaleString("id-ID")}`}
 *   onSelect={(item) => showTransactions(item.id)}
 * />
 *
 * With onSelect every row is a button (aria-pressed, at least 44px tall) and
 * `selectedId` marks the chosen one; without it the rows are plain text. The bars are
 * decoration: the value and the comparison are text, so direction never rests on
 * colour. Words for the comparison come from `comparison` (default English). Bar colours
 * follow --orbit-chart-1 to --orbit-chart-5, as in Chart. Use BarList in Chart for
 * a plain ranked bar without a comparison.
 *
 * @see https://orbit.bintangyoga.dev/docs/components/comparison-list
 */

export interface ComparisonItem {
  id: string;
  label: React.ReactNode;
  value: number;
  /** The value in the period before. Without it the row has no comparison line. */
  previous?: number;
  /** Bar colour 1 to 5. Default: the row's position. */
  tone?: ChartTone;
}

export interface ComparisonLabels {
  /** Before the earlier value, such as "Last month". */
  previous: string;
  up: string;
  down: string;
  same: string;
}

const DEFAULT_LABELS: ComparisonLabels = { previous: "Previous", up: "up", down: "down", same: "same" };

export interface ComparisonListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "title" | "onSelect"> {
  /** Names the list for screen readers. */
  title: string;
  items: ComparisonItem[];
  /** Makes each row a button. */
  onSelect?: (item: ComparisonItem, index: number) => void;
  selectedId?: string | null;
  /** The value of a full bar. Default: the largest value. */
  max?: number;
  valueFormatter?: (value: number) => string;
  comparison?: Partial<ComparisonLabels>;
  /** Glass highlight for the chosen row (default) or opaque. */
  glass?: boolean;
}

const ComparisonList = React.forwardRef<HTMLUListElement, ComparisonListProps>(
  ({ title, items, onSelect, selectedId, max, valueFormatter, comparison, glass = true, className, ...props }, ref) => {
    const fmt = valueFormatter ?? ((n: number) => n.toLocaleString());
    const words = { ...DEFAULT_LABELS, ...comparison };
    const top = max ?? Math.max(0, ...items.map((item) => item.value));
    return (
      <ul
        ref={ref}
        data-slot="comparison-list"
        data-orbit-glass={glass ? undefined : "off"}
        aria-label={title}
        className={cn("m-0 flex list-none flex-col gap-2 p-0", className)}
        {...props}
      >
        {items.map((item, i) => {
          const pct = top > 0 ? Math.max(0, Math.min(100, (item.value / top) * 100)) : 0;
          const selected = selectedId != null && item.id === selectedId;
          const tone = chartTones[item.tone ?? (((i % 5) + 1) as ChartTone)];
          const diff = item.previous == null ? null : item.value - item.previous;
          const body = (
            <>
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <span className={cn("min-w-0 truncate text-[var(--orbit-foreground)]", selected ? "font-semibold" : "font-medium")}>{item.label}</span>
                <span className="shrink-0 tabular-nums text-[var(--orbit-foreground)]">{fmt(item.value)}</span>
              </span>
              <svg aria-hidden width="100%" height="8" className="block overflow-visible">
                <rect width="100%" height="8" rx="4" className="fill-[var(--orbit-muted)]" />
                {pct > 0 && <rect width={`${Math.max(2, pct)}%`} height="8" rx="4" className={tone.fill} />}
              </svg>
              {diff != null && item.previous != null ? (
                <span className="text-xs tabular-nums text-[var(--orbit-muted-foreground)]">
                  {words.previous} {fmt(item.previous)} · {diff === 0 ? words.same : `${diff > 0 ? words.up : words.down} ${fmt(Math.abs(diff))}`}
                </span>
              ) : null}
            </>
          );
          const rowClass = cn(
            "grid w-full gap-1.5 rounded-[var(--orbit-radius)] border border-transparent px-3 py-2.5 text-left",
            selected &&
              "border-[var(--orbit-primary)] bg-[color-mix(in_srgb,var(--orbit-primary)_10%,color-mix(in_srgb,var(--orbit-card)_65%,transparent))] [[data-orbit-glass=off]_&]:bg-[color-mix(in_srgb,var(--orbit-primary)_10%,var(--orbit-card))]"
          );
          return (
            <li key={item.id} data-selected={selected ? "" : undefined}>
              {onSelect ? (
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(item, i)}
                  className={cn(
                    rowClass,
                    "min-h-11 cursor-[var(--orbit-cursor,pointer)] outline-none transition-colors duration-150 motion-reduce:transition-none",
                    "hover:bg-[var(--orbit-muted)] focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_35%,transparent)]"
                  )}
                >
                  {body}
                </button>
              ) : (
                <div className={rowClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }
);
ComparisonList.displayName = "ComparisonList";

export { ComparisonList };
