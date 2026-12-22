"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * glass-orbit Chart
 *
 * SVG charts without a chart library: area and line charts, vertical bars, a ranked
 * bar list, a sparkline and a gauge.
 *
 * <AreaChart
 *   title="Revenue, last 30 days"
 *   data={days}                       // [{ day: "1 Dec", revenue: 13200000 }, …]
 *   index="day"
 *   indexLabel="Day"
 *   series={[{ key: "revenue", label: "Revenue" }]}
 *   valueFormatter={(v) => rupiah(v)}
 * />
 *
 * Colours come from --orbit-chart-1 to --orbit-chart-5 (series 1 falls back to
 * --orbit-primary, the rest to teal, amber, violet and pink). Every chart is a
 * <figure> named by `title`, with a hidden data table (and your `summary`, if any) for
 * screen readers; the drawing itself is hidden from them.
 *
 * Mobile first: charts take the width of their container and draw at that size, so
 * text and lines stay sharp. Axis labels thin out to fit, and the value axis shows
 * from 480px of chart width up (only the grid lines below that). Tap a point or a bar
 * to see its value; the tooltip stays until you tap elsewhere. With a mouse it
 * follows the pointer. With the keyboard, focus the chart and use the arrow keys,
 * Home and End; Escape hides the tooltip.
 *
 * No <style> elements and no style attributes in server HTML, so the charts work
 * under a strict Content Security Policy (style-src 'self').
 *
 * @see https://orbit.bintangyoga.dev/docs/components/chart
 */

/* ---------------------------------------------------------------- colours */

export type ChartTone = 1 | 2 | 3 | 4 | 5;

// Written out in full so Tailwind finds every class.
const TONES: Record<ChartTone, { stroke: string; fill: string; bg: string; text: string }> = {
  1: {
    stroke: "stroke-[color:var(--orbit-chart-1,var(--orbit-primary))]",
    fill: "fill-[color:var(--orbit-chart-1,var(--orbit-primary))]",
    bg: "bg-[color:var(--orbit-chart-1,var(--orbit-primary))]",
    text: "text-[color:var(--orbit-chart-1,var(--orbit-primary))]",
  },
  2: {
    stroke: "stroke-[color:var(--orbit-chart-2,#14b8a6)]",
    fill: "fill-[color:var(--orbit-chart-2,#14b8a6)]",
    bg: "bg-[color:var(--orbit-chart-2,#14b8a6)]",
    text: "text-[color:var(--orbit-chart-2,#14b8a6)]",
  },
  3: {
    stroke: "stroke-[color:var(--orbit-chart-3,#f59e0b)]",
    fill: "fill-[color:var(--orbit-chart-3,#f59e0b)]",
    bg: "bg-[color:var(--orbit-chart-3,#f59e0b)]",
    text: "text-[color:var(--orbit-chart-3,#f59e0b)]",
  },
  4: {
    stroke: "stroke-[color:var(--orbit-chart-4,#a855f7)]",
    fill: "fill-[color:var(--orbit-chart-4,#a855f7)]",
    bg: "bg-[color:var(--orbit-chart-4,#a855f7)]",
    text: "text-[color:var(--orbit-chart-4,#a855f7)]",
  },
  5: {
    stroke: "stroke-[color:var(--orbit-chart-5,#ec4899)]",
    fill: "fill-[color:var(--orbit-chart-5,#ec4899)]",
    bg: "bg-[color:var(--orbit-chart-5,#ec4899)]",
    text: "text-[color:var(--orbit-chart-5,#ec4899)]",
  },
};

const toneAt = (i: number) => ((((i % 5) + 5) % 5) + 1) as ChartTone;

const GRID = "stroke-[color:color-mix(in_srgb,var(--orbit-foreground)_10%,transparent)]";
const GAUGE_TRACK = "stroke-[color:color-mix(in_srgb,var(--orbit-foreground)_12%,transparent)]";
const TRACK = "fill-[color:color-mix(in_srgb,var(--orbit-foreground)_10%,transparent)]";
const AXIS_TEXT = "fill-[color:var(--orbit-muted-foreground)] text-[11px] tabular-nums";

/* ---------------------------------------------------------------- helpers */

/** Round tick values for an axis from min to max, about `count` steps. */
export function niceTicks(min: number, max: number, count = 4) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (max === min) max = min + (min === 0 ? 1 : Math.abs(min));
  const rough = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const norm = rough / magnitude;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * magnitude;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toPrecision(12)));
  return ticks;
}

/** Which of `count` labels to show so they are at least `minGap` px apart. Keeps the first and last. */
export function thinLabels(count: number, width: number, minGap = 64) {
  if (count <= 0) return [];
  if (count === 1) return [0];
  const fit = Math.max(2, Math.floor(width / minGap) + 1);
  if (fit >= count) return Array.from({ length: count }, (_, i) => i);
  // Even steps. Prefer a step that lands on the last label; otherwise drop the label
  // before the last when the two would be closer than one step.
  const last = count - 1;
  const minStep = Math.ceil(last / (fit - 1));
  let step = minStep;
  for (let s = minStep; s <= minStep * 2; s++) {
    if (last % s === 0) {
      step = s;
      break;
    }
  }
  const out: number[] = [];
  for (let i = 0; i <= last; i += step) out.push(i);
  if (out[out.length - 1] !== last) {
    if (last - out[out.length - 1] < step && out.length > 1) out.pop();
    out.push(last);
  }
  return out;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** The width of an element, kept up to date. `fallback` until it is measured (and on the server). */
function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(fallback);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.getBoundingClientRect().width);
      if (w > 0) setWidth(w);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

function defaultNumber(locale?: string) {
  const format = new Intl.NumberFormat(locale);
  return (v: number) => format.format(v);
}

function defaultCompact(locale?: string) {
  const format = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 });
  return (v: number) => format.format(v);
}

type Datum = Record<string, unknown>;

const numberAt = (d: Datum | undefined, key: string) => {
  const v = d?.[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
};

/* ---------------------------------------------------------------- shared frame */

interface ChartFrameProps {
  title: string;
  summary?: React.ReactNode;
  table: { head: string[]; rows: string[][] };
  className?: string;
  children: React.ReactNode;
}

/** <figure> with a hidden summary and data table for screen readers. */
function ChartFigure({ title, summary, table, className, children }: ChartFrameProps) {
  return (
    <figure data-slot="chart" aria-label={title} className={cn("relative m-0 w-full min-w-0", className)}>
      {children}
      <figcaption className="sr-only">
        {summary ? <span>{summary} </span> : null}
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              {table.head.map((cell, i) => (
                <th key={i} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row">
                      {cell}
                    </th>
                  ) : (
                    <td key={c}>{cell}</td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- cartesian (area, line, bar) */

export interface ChartSeries {
  /** Key of the value in each data row. */
  key: string;
  /** Name in the legend, tooltip and data table. */
  label: string;
  /** Colour 1 to 5 (--orbit-chart-n). Default: the series' position. */
  tone?: ChartTone;
  /** Dashed line, such as for last period. */
  dashed?: boolean;
  /** Fill under the line (AreaChart fills the first series by default). */
  area?: boolean;
}

interface CartesianProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Names the chart for screen readers (and is the data table caption). */
  title: string;
  /** One sentence for screen readers about what the chart shows, such as the trend. */
  summary?: React.ReactNode;
  data: Datum[];
  /** Key of the label in each data row (the x axis): a day, an hour, a name. */
  index: string;
  /** Heading of the label column in the data table for screen readers, e.g. "Day". Default: the `index` key. */
  indexLabel?: string;
  /** Height of the drawing in px. Default 220. */
  height?: number;
  /** Values in the tooltip and table. Default: the locale's number format. */
  valueFormatter?: (value: number) => string;
  /** Labels on the value axis. Default: compact numbers (20 jt, 20M). */
  axisFormatter?: (value: number) => string;
  /** x labels. Default: the value as text. */
  indexFormatter?: (value: unknown, i: number) => string;
  /** Show the value axis: "auto" (default) from 480px of chart width, or always/never. */
  valueAxis?: boolean | "auto";
  /** Grid lines across the chart. Default true. */
  grid?: boolean;
  /** Legend above the chart. Default: when there is more than one series. */
  legend?: boolean;
  /** Locale for the default number formats, such as "id-ID". */
  locale?: string;
  /** Width used before the chart is measured (server render). Default 640. */
  initialWidth?: number;
  /** Short vibration each time a finger drag moves to another point (Android; iOS has none). Default false. */
  haptic?: boolean;
}

export interface LineChartProps extends CartesianProps {
  series: ChartSeries[];
  /** Start the value axis at 0. Default true. */
  startAtZero?: boolean;
}

export interface BarChartProps extends CartesianProps {
  /** One series: the bars. */
  series: ChartSeries;
  /** Bars to show in full colour; the rest are lighter. A row index or a test. */
  highlight?: number | ((row: Datum, i: number) => boolean);
}

type Kind = "line" | "bar";

const PAD = { top: 8, right: 8, bottom: 26, left: 0 };

function useCartesian(
  props: CartesianProps & { kind: Kind; series: ChartSeries[]; startAtZero?: boolean },
  width: number
) {
  const { data, series, height = 220, kind, valueAxis = "auto", locale, startAtZero = true } = props;
  const showAxis = valueAxis === "auto" ? width >= 480 : valueAxis;
  const axisFormat = props.axisFormatter ?? defaultCompact(locale);

  const values = data.flatMap((d) => series.map((s) => numberAt(d, s.key)).filter((v): v is number => v != null));
  const rawMin = values.length ? Math.min(...values) : 0;
  const rawMax = values.length ? Math.max(...values) : 1;
  const ticks = niceTicks(startAtZero || kind === "bar" ? Math.min(0, rawMin) : rawMin, rawMax, height < 160 ? 2 : 4);
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];

  const axisWidth = showAxis ? Math.max(...ticks.map((t) => axisFormat(t).length)) * 6.5 + 10 : 0;
  const left = PAD.left + axisWidth;
  const plotW = Math.max(1, width - left - PAD.right);
  const plotH = Math.max(1, height - PAD.top - PAD.bottom);
  const n = data.length;

  const band = kind === "bar" ? plotW / Math.max(1, n) : 0;
  const x = (i: number) =>
    kind === "bar" ? left + band * i + band / 2 : left + (n <= 1 ? plotW / 2 : (plotW * i) / (n - 1));
  const y = (v: number) => PAD.top + plotH - ((v - lo) / (hi - lo || 1)) * plotH;

  return { showAxis, axisFormat, ticks, left, plotW, plotH, x, y, band, height, n };
}

function linePath(points: Array<[number, number] | null>) {
  let d = "";
  let pen = false;
  for (const p of points) {
    if (!p) {
      pen = false;
      continue;
    }
    d += `${pen ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    pen = true;
  }
  return d;
}

function areaPaths(points: Array<[number, number] | null>, baseline: number) {
  // One closed shape per unbroken run of points
  const runs: Array<Array<[number, number]>> = [[]];
  for (const p of points) {
    if (p) runs[runs.length - 1].push(p);
    else if (runs[runs.length - 1].length) runs.push([]);
  }
  return runs
    .filter((run) => run.length > 1)
    .map(
      (run) =>
        `M${run[0][0].toFixed(1)} ${baseline.toFixed(1)}` +
        run.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") +
        `L${run[run.length - 1][0].toFixed(1)} ${baseline.toFixed(1)}Z`
    )
    .join("");
}

/** Active point: follows the mouse, sticks on tap, moves with the arrow keys. */
function useActiveIndex(count: number) {
  const [active, setActive] = React.useState<number | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const sticky = React.useRef(false);

  React.useEffect(() => {
    if (active == null || !sticky.current) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        sticky.current = false;
        setActive(null);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!count) return;
    const keys: Record<string, () => number | null> = {
      ArrowRight: () => Math.min(count - 1, (active ?? -1) + 1),
      ArrowLeft: () => Math.max(0, (active ?? count) - 1),
      Home: () => 0,
      End: () => count - 1,
      Escape: () => null,
    };
    const next = keys[event.key];
    if (!next) return;
    event.preventDefault();
    sticky.current = false;
    setActive(next());
  };

  return { active, setActive, rootRef, sticky, onKeyDown, onBlur: () => !sticky.current && setActive(null) };
}

function Legend({ series }: { series: ChartSeries[] }) {
  return (
    <ul data-slot="chart-legend" className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--orbit-foreground)]">
      {series.map((s, i) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span aria-hidden className={cn("size-2.5 rounded-[3px]", TONES[s.tone ?? toneAt(i)].bg)} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

function Tooltip({
  label,
  rows,
  x,
  y,
  width,
}: {
  label: string;
  rows: Array<{ label: string; value: string; tone: ChartTone; showKey: boolean }>;
  x: number;
  /** The point's height: the tooltip goes above it when there is room, else below. */
  y: number;
  width: number;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  // Placed after it renders (style set from script, which a strict CSP allows), and
  // kept inside the chart.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth;
    const left = Math.min(Math.max(0, x - w / 2), Math.max(0, width - w));
    const h = el.offsetHeight;
    const top = y - h - 12 >= 0 ? y - h - 12 : y + 12;
    el.style.setProperty("left", `${left}px`);
    el.style.setProperty("top", `${top}px`);
    el.style.setProperty("visibility", "visible");
  });
  return (
    <div
      ref={ref}
      data-slot="chart-tooltip"
      aria-hidden
      className={cn(
        "pointer-events-none invisible absolute left-0 top-0 z-10 min-w-[8rem] rounded-[calc(var(--orbit-radius)*0.75)] border border-[var(--orbit-border)] px-3 py-2 text-left shadow-lg",
        "bg-[color-mix(in_srgb,var(--orbit-popover,var(--orbit-card))_92%,transparent)] backdrop-blur-xl text-[var(--orbit-popover-foreground,var(--orbit-card-foreground))]",
        "[[data-orbit-glass=off]_&]:bg-[var(--orbit-popover,var(--orbit-card))] [[data-orbit-glass=off]_&]:backdrop-blur-none"
      )}
    >
      <p className="text-xs text-[var(--orbit-muted-foreground)]">{label}</p>
      {rows.map((row) => (
        <p key={row.label} className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold tabular-nums">
          {row.showKey && <span className={cn("size-2 shrink-0 rounded-full", TONES[row.tone].bg)} />}
          {row.showKey && <span className="font-normal text-[var(--orbit-muted-foreground)]">{row.label}</span>}
          <span className={row.showKey ? "ml-auto pl-2" : undefined}>{row.value}</span>
        </p>
      ))}
    </div>
  );
}

function Cartesian(props: (LineChartProps | BarChartProps) & { kind: Kind; defaultArea?: boolean }) {
  const {
    kind,
    title,
    summary,
    data,
    index,
    indexLabel = index,
    series: seriesProp,
    grid = true,
    legend,
    locale,
    initialWidth = 640,
    haptic = false,
    valueFormatter,
    indexFormatter,
    className,
    defaultArea,
    // not DOM props
    height: _height,
    axisFormatter: _axisFormatter,
    valueAxis: _valueAxis,
    ...rest
  } = props as LineChartProps & BarChartProps & { kind: Kind; defaultArea?: boolean };
  const series = Array.isArray(seriesProp) ? seriesProp : [seriesProp];
  const highlight = kind === "bar" ? (props as BarChartProps).highlight : undefined;
  const startAtZero = kind === "line" ? (props as LineChartProps).startAtZero : true;
  const domProps = { ...rest } as Record<string, unknown>;
  delete domProps.highlight;
  delete domProps.startAtZero;

  const [measureRef, width] = useWidth<HTMLDivElement>(initialWidth);
  const s = useCartesian({ ...props, series, kind, startAtZero }, width);
  const fmt = valueFormatter ?? defaultNumber(locale);
  const label = (i: number) => (indexFormatter ? indexFormatter(data[i]?.[index], i) : String(data[i]?.[index] ?? ""));
  const { active, setActive, rootRef, sticky, onKeyDown, onBlur } = useActiveIndex(data.length);
  const pressed = React.useRef(false);
  const gradientId = React.useId().replace(/:/g, "");

  const isHighlighted = (i: number) =>
    highlight == null ? true : typeof highlight === "number" ? highlight === i : highlight(data[i], i);

  const buzz = (next: number | null) => {
    if (haptic && next != null && next !== active && typeof navigator !== "undefined") navigator.vibrate?.(8);
  };

  const indexAt = (clientX: number) => {
    const box = measureRef.current?.getBoundingClientRect();
    if (!box || !data.length) return null;
    const px = clientX - box.left;
    if (kind === "bar") return Math.min(data.length - 1, Math.max(0, Math.floor((px - s.left) / (s.band || 1))));
    const step = data.length <= 1 ? 1 : s.plotW / (data.length - 1);
    return Math.min(data.length - 1, Math.max(0, Math.round((px - s.left) / step)));
  };

  const xLabels = thinLabels(data.length, s.plotW, kind === "bar" ? 40 : 64);
  const baseline = s.y(Math.max(s.ticks[0], Math.min(0, s.ticks[s.ticks.length - 1])));
  const showLegend = legend ?? series.length > 1;

  const table = {
    head: [indexLabel, ...series.map((x) => x.label)],
    rows: data.map((d, i) => [label(i), ...series.map((x) => (numberAt(d, x.key) == null ? "" : fmt(numberAt(d, x.key)!)))]),
  };

  return (
    <ChartFigure title={title} summary={summary} table={table} className={className}>
      {showLegend && <Legend series={series} />}
      <div
        ref={(el) => {
          (measureRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
          (rootRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        }}
        data-slot="chart-plot"
        tabIndex={data.length ? 0 : undefined}
        role="group"
        aria-label={title}
        aria-roledescription="chart"
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onPointerMove={(event) => {
          // Touch and pen follow the finger only while pressed; the mouse follows on hover.
          if (event.pointerType === "mouse" || pressed.current) {
            const next = indexAt(event.clientX);
            if (event.pointerType !== "mouse") buzz(next);
            setActive(next);
          }
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse" && !sticky.current) setActive(null);
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") {
            event.currentTarget.setPointerCapture(event.pointerId);
            sticky.current = true;
            pressed.current = true;
            const next = indexAt(event.clientX);
            buzz(next);
            setActive(next);
          }
        }}
        onPointerUp={() => (pressed.current = false)}
        onPointerCancel={() => (pressed.current = false)}
        className="relative w-full touch-pan-y select-none rounded-[calc(var(--orbit-radius)*0.5)] outline-none focus-visible:ring-[3px] focus-visible:ring-[color-mix(in_srgb,var(--orbit-ring)_30%,transparent)]"
        {...(domProps as React.HTMLAttributes<HTMLDivElement>)}
      >
        <svg width={width} height={s.height} viewBox={`0 0 ${width} ${s.height}`} aria-hidden className="block overflow-visible">
          {kind === "line" && (
            <defs>
              <linearGradient id={`${gradientId}-fade`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="white" stopOpacity="0.45" />
                <stop offset="1" stopColor="white" stopOpacity="0.02" />
              </linearGradient>
              <mask id={`${gradientId}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={s.height}>
                <rect x="0" y={8} width={width} height={s.height - 8 - 26} fill={`url(#${gradientId}-fade)`} />
              </mask>
            </defs>
          )}

          {grid &&
            s.ticks.map((t) => (
              <line key={t} x1={s.left} x2={width - 8} y1={s.y(t)} y2={s.y(t)} strokeWidth={1} className={GRID} />
            ))}

          {s.showAxis &&
            s.ticks.map((t) => (
              <text key={t} x={s.left - 8} y={s.y(t)} dy="0.32em" textAnchor="end" className={AXIS_TEXT}>
                {s.axisFormat(t)}
              </text>
            ))}

          {xLabels.map((i) => {
            const anchor = kind === "line" && i === 0 ? "start" : kind === "line" && i === data.length - 1 && data.length > 1 ? "end" : "middle";
            return (
              <text key={i} x={s.x(i)} y={s.height - 8} textAnchor={anchor} className={AXIS_TEXT}>
                {label(i)}
              </text>
            );
          })}

          {kind === "bar" &&
            data.map((d, i) => {
              const v = numberAt(d, series[0].key);
              if (v == null) return null;
              const w = Math.max(2, Math.min(28, s.band * 0.62));
              const top = Math.min(s.y(v), baseline);
              const h = Math.max(1, Math.abs(baseline - s.y(v)));
              return (
                <rect
                  key={i}
                  data-slot="chart-bar"
                  data-highlighted={isHighlighted(i) ? "" : undefined}
                  x={s.x(i) - w / 2}
                  y={top}
                  width={w}
                  height={h}
                  rx={Math.min(3, w / 3)}
                  fillOpacity={isHighlighted(i) && (active == null || active === i) ? 1 : 0.35}
                  className={TONES[series[0].tone ?? 1].fill}
                />
              );
            })}

          {kind === "line" &&
            series.map((sr, si) => {
              const points = data.map((d, i) => {
                const v = numberAt(d, sr.key);
                return v == null ? null : ([s.x(i), s.y(v)] as [number, number]);
              });
              const tone = TONES[sr.tone ?? toneAt(si)];
              const filled = sr.area ?? (defaultArea && si === 0);
              return (
                <g key={sr.key} data-slot="chart-series">
                  {filled && <path d={areaPaths(points, baseline)} mask={`url(#${gradientId}-mask)`} className={tone.fill} />}
                  <path
                    d={linePath(points)}
                    fill="none"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeDasharray={sr.dashed ? "5 4" : undefined}
                    className={tone.stroke}
                  />
                </g>
              );
            })}

          {active != null && kind === "line" && (
            <g data-slot="chart-cursor">
              <line x1={s.x(active)} x2={s.x(active)} y1={8} y2={s.height - 26} strokeWidth={1} className="stroke-[color:var(--orbit-muted-foreground)] [stroke-opacity:0.5]" />
              {series.map((sr, si) => {
                const v = numberAt(data[active], sr.key);
                return v == null ? null : (
                  <circle
                    key={sr.key}
                    cx={s.x(active)}
                    cy={s.y(v)}
                    r={4}
                    strokeWidth={2}
                    className={cn(TONES[sr.tone ?? toneAt(si)].fill, "stroke-[color:var(--orbit-card)]")}
                  />
                );
              })}
            </g>
          )}
        </svg>

        {active != null && (
          <Tooltip
            label={label(active)}
            x={s.x(active)}
            y={Math.min(
              ...series.map((sr) => numberAt(data[active], sr.key)).filter((v): v is number => v != null).map((v) => s.y(v)),
              s.height - 26
            )}
            width={width}
            rows={series
              .map((sr, si) => ({ sr, si, v: numberAt(data[active], sr.key) }))
              .filter((r) => r.v != null)
              .map(({ sr, si, v }) => ({
                label: sr.label,
                value: fmt(v!),
                tone: sr.tone ?? toneAt(si),
                showKey: series.length > 1,
              }))}
          />
        )}
        <span className="sr-only" aria-live="polite">
          {active != null
            ? `${label(active)}: ${series
                .map((sr) => {
                  const v = numberAt(data[active], sr.key);
                  return `${series.length > 1 ? `${sr.label} ` : ""}${v == null ? "–" : fmt(v)}`;
                })
                .join(", ")}`
            : ""}
        </span>
      </div>
    </ChartFigure>
  );
}

/** Line chart with the first series filled. */
const AreaChart = (props: LineChartProps) => <Cartesian {...props} kind="line" defaultArea />;
AreaChart.displayName = "AreaChart";

/** Lines only; set `area` on a series to fill it. `dashed` for last period. */
const LineChart = (props: LineChartProps) => <Cartesian {...props} kind="line" />;
LineChart.displayName = "LineChart";

/** Vertical bars for one series, such as orders per hour. */
const BarChart = (props: BarChartProps) => <Cartesian {...props} kind="bar" />;
BarChart.displayName = "BarChart";

/* ---------------------------------------------------------------- bar list */

export interface BarListItem {
  label: React.ReactNode;
  value: number;
  /** Colour 1 to 5. Default: the item's position, or the list's `tone`. */
  tone?: ChartTone;
  /** Text for the data table when `label` is not a string. */
  name?: string;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  summary?: React.ReactNode;
  items: BarListItem[];
  /** The value of a full bar. Default: the largest value. */
  max?: number;
  /** One colour for every bar. Default: a colour per row. */
  tone?: ChartTone;
  valueFormatter?: (value: number) => string;
  locale?: string;
}

/** Ranked horizontal bars with a label and a value above each, such as revenue by brand. */
const BarList = React.forwardRef<HTMLElement, BarListProps>(
  ({ title, summary, items, max, tone, valueFormatter, locale, className, ...props }, ref) => {
    const fmt = valueFormatter ?? defaultNumber(locale);
    const top = max ?? Math.max(0, ...items.map((item) => item.value));
    const nameOf = (item: BarListItem) => item.name ?? (typeof item.label === "string" ? item.label : "");
    return (
      <ChartFigure
        title={title}
        summary={summary}
        table={{ head: ["", title], rows: items.map((item) => [nameOf(item), fmt(item.value)]) }}
        className={className}
      >
        <ul ref={ref as React.Ref<HTMLUListElement>} data-slot="bar-list" aria-hidden className="flex flex-col gap-3.5" {...(props as React.HTMLAttributes<HTMLUListElement>)}>
          {items.map((item, i) => {
            const pct = top > 0 ? Math.max(0, Math.min(100, (item.value / top) * 100)) : 0;
            return (
              <li key={i} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="min-w-0 truncate font-medium text-[var(--orbit-foreground)]">{item.label}</span>
                  <span className="shrink-0 tabular-nums text-[var(--orbit-muted-foreground)]">{fmt(item.value)}</span>
                </div>
                <svg width="100%" height="8" className="block overflow-visible">
                  <rect width="100%" height="8" rx="4" className={TRACK} />
                  {pct > 0 && (
                    <rect width={`${pct}%`} height="8" rx="4" className={TONES[item.tone ?? tone ?? toneAt(i)].fill} />
                  )}
                </svg>
              </li>
            );
          })}
        </ul>
      </ChartFigure>
    );
  }
);
BarList.displayName = "BarList";

/* ---------------------------------------------------------------- sparkline */

export interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, "values"> {
  /** The values, oldest first. Empty slots (null) break the line. */
  data: Array<number | null>;
  tone?: ChartTone;
  /** Fill under the line. Default true. */
  area?: boolean;
  /**
   * Name it for screen readers, such as "Orders, last 14 days, rising". Without it the
   * sparkline is decoration (hidden), because the number beside it says the same.
   */
  label?: string;
}

/** A small line with no axes, for a stat card or a table cell. 32px tall; set the height with className. */
const Sparkline = React.forwardRef<SVGSVGElement, SparklineProps>(
  ({ data, tone = 1, area = true, label, className, ...props }, ref) => {
    const id = React.useId().replace(/:/g, "");
    const W = 100;
    const H = 32;
    const nums = data.filter((v): v is number => v != null && Number.isFinite(v));
    const lo = nums.length ? Math.min(...nums) : 0;
    const hi = nums.length ? Math.max(...nums) : 1;
    const span = hi - lo || 1;
    const points = data.map((v, i) =>
      v == null || !Number.isFinite(v)
        ? null
        : ([data.length <= 1 ? W / 2 : (W * i) / (data.length - 1), 2 + (H - 4) * (1 - (v - lo) / span)] as [number, number])
    );
    const t = TONES[tone];
    return (
      <svg
        ref={ref}
        data-slot="sparkline"
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn("block h-8 w-full overflow-visible", className)}
        {...props}
      >
        {area && (
          <>
            <defs>
              <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="white" stopOpacity="0.4" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </linearGradient>
              <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                <rect width={W} height={H} fill={`url(#${id}-fade)`} />
              </mask>
            </defs>
            <path d={areaPaths(points, H)} mask={`url(#${id}-mask)`} className={t.fill} />
          </>
        )}
        <path
          d={linePath(points)}
          fill="none"
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className={t.stroke}
        />
      </svg>
    );
  }
);
Sparkline.displayName = "Sparkline";

/* ---------------------------------------------------------------- gauge */

export interface GaugeProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  /** Default 100. */
  max?: number;
  /** Big text in the middle. Default: the percentage. */
  valueLabel?: React.ReactNode;
  /** Line under the gauge, such as "Rp 13,6 jt of Rp 20 jt target". */
  caption?: React.ReactNode;
  /** Names the gauge for screen readers, such as "Revenue vs target". */
  label: string;
  /** Text read for the value. Default: the percentage. */
  valueText?: string;
  tone?: ChartTone;
  locale?: string;
}

/** A half circle that fills up to a value, such as progress against a target. Goes past 100% without overflowing. */
const Gauge = React.forwardRef<HTMLDivElement, GaugeProps>(
  ({ value, max = 100, valueLabel, caption, label, valueText, tone = 1, locale, className, ...props }, ref) => {
    const ratio = max > 0 ? value / max : 0;
    const shown = Math.max(0, Math.min(1, ratio));
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(ratio);
    // Half circle: 200 wide, radius 84, stroke 16
    const arc = "M 16 100 A 84 84 0 0 1 184 100";
    return (
      <div
        ref={ref}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.max(0, Math.min(max, value))}
        aria-valuetext={valueText ?? percent}
        data-slot="gauge"
        className={cn("flex w-full flex-col items-center gap-2", className)}
        {...props}
      >
        <div className="relative w-full max-w-[15rem]">
          <svg viewBox="0 0 200 110" className="block w-full" aria-hidden>
            <path d={arc} fill="none" strokeWidth={16} strokeLinecap="round" className={GAUGE_TRACK} />
            {shown > 0 && (
              <path
                d={arc}
                fill="none"
                strokeWidth={16}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${(shown * 100).toFixed(2)} 100`}
                className={TONES[tone].stroke}
              />
            )}
          </svg>
          <p className="absolute inset-x-0 bottom-1 text-center text-3xl font-semibold tabular-nums tracking-tight text-[var(--orbit-foreground)] md:text-[32px]">
            {valueLabel ?? percent}
          </p>
        </div>
        {caption && <p className="text-center text-sm text-[var(--orbit-muted-foreground)]">{caption}</p>}
      </div>
    );
  }
);
Gauge.displayName = "Gauge";

export { AreaChart, LineChart, BarChart, BarList, Sparkline, Gauge, TONES as chartTones };
