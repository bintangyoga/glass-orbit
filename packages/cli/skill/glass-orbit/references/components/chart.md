# Chart

SVG charts without a chart library: area, line and bar charts, a bar list, a sparkline and a gauge. They draw at the width of their container, so text and lines stay sharp on a phone, and they need no style element, so a strict Content Security Policy is fine.

Docs: https://orbit.bintangyoga.dev/docs/components/chart

- Add: `npx glass-orbit add chart`
- Import from: `@/components/glass-orbit/chart` (use the project's own components alias)
- Brings along: `utils`

Exports of `chart.tsx`:

- Components and helpers: `AreaChart`, `LineChart`, `BarChart`, `BarList`, `Sparkline`, `Gauge`, `niceTicks`, `thinLabels`, `chartTones`

## Area chart

```tsx
<AreaChart
  title="Revenue, last 30 days"
  summary="Revenue rose 12.4% over the month."
  data={days}                 // [{ day: "1 Dec", revenue: 13600000 }, …]
  index="day"
  indexLabel="Day"
  series={[{ key: "revenue", label: "Revenue" }]}
  valueFormatter={rupiah}
  locale="id-ID"
  haptic                      // Android: a short buzz as a finger drag moves to the next point
/>
```

Move the mouse over the chart, or tap it on a phone. Narrower than 480px of chart width, the value axis hides and only the grid stays.

## Line chart

```tsx
<LineChart
  title="Orders by hour"
  data={hours}
  index="hour"
  indexLabel="Hour"
  series={[
    { key: "today", label: "Today" },
    { key: "yesterday", label: "Yesterday", tone: 3, dashed: true },
  ]}
  valueAxis={false}
/>
```

## Bar chart

```tsx
<BarChart
  title="Orders per hour, today"
  data={perHour}
  index="hour"
  indexLabel="Hour"
  series={{ key: "orders", label: "Orders" }}
  highlight={14}               // the current hour in full colour
  valueAxis={false}
/>
```

## Bar list

```tsx
<BarList
  title="Revenue by brand"
  items={[{ label: "Brand Satu", value: 156800000 }, …]}
  valueFormatter={juta}
/>
```

## Sparkline in a stat card

```tsx
<StatCard label="Orders" value="1.284" change={8} changeLabel="vs yesterday">
  <Sparkline data={orders14} />
</StatCard>
<StatCard label="Returns" value="17" change={-12} invert changeLabel="vs yesterday">
  <Sparkline data={returns14} />
</StatCard>
```

## Gauge

```tsx
<Gauge
  label="Revenue vs target"
  value={13.6}
  max={20}
  caption="Rp 13,6 jt of Rp 20 jt target today"
/>
```

## Colours

```css
:root {
  --orbit-chart-1: var(--orbit-primary); /* default */
  --orbit-chart-2: #14b8a6;
  --orbit-chart-3: #f59e0b;
  --orbit-chart-4: #a855f7;
  --orbit-chart-5: #ec4899;
}
/* pick one per series with tone={1…5} */
```

## Installation

```bash
npx glass-orbit add chart
```

## Usage

```tsx
import { AreaChart, LineChart, BarChart, BarList, Sparkline, Gauge } from "@/components/glass-orbit/chart"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `title` | `string` | names the chart for screen readers; required |
| `summary` | `ReactNode` | one sentence for screen readers, such as the trend |
| `data / index` | `object[] / string` | rows, and the key of each row's label (x axis) |
| `indexLabel` | `string` | heading of the label column in the hidden data table, such as Day; default the index key |
| `series` | `{ key, label, tone?, dashed?, area? }[]` | lines to draw; BarChart takes one |
| `valueFormatter` | `(v) => string` | values in the tooltip and table |
| `haptic` | `boolean` | short vibration each time a finger drag moves to another point (Android only; default false) |
| `axisFormatter` | `(v) => string` | value axis labels; default compact (20 jt) |
| `valueAxis` | `boolean \| "auto"` | "auto" shows it from 480px of chart width |
| `height` | `number` | drawing height in px; default 220 |
| `highlight` | `number \| (row, i) => boolean` | BarChart: bars in full colour, the rest lighter |
| `BarList items` | `{ label, value, tone? }[]` | ranked bars with a label and value above each |
| `Sparkline data` | `(number \| null)[]` | hidden from screen readers unless you pass label |
| `Gauge value / max` | `number` | fills a half circle; goes past 100% without overflowing |
