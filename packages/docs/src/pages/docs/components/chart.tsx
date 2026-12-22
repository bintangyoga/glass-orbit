import { AreaChart, BarChart, BarList, Gauge, LineChart, Sparkline } from "@registry/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@registry/card";
import { StatCard, StatCardGrid } from "@registry/stat-card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const rupiah = (v: number) => `Rp ${new Intl.NumberFormat("id-ID").format(v)}`;
const juta = (v: number) => `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }).format(v / 1e6)} jt`;

const revenue = [
  13.6, 11.7, 12.3, 12.1, 9.1, 9.2, 11.7, 11.5, 12.0, 15.0, 14.6, 11.9, 12.3, 12.1, 9.8, 11.2, 14.2, 13.9, 14.1, 16.24,
  14.5, 11.8, 12.6, 12.8, 11.5, 13.9, 16.6, 15.6, 15.3, 16.5,
].map((m, i) => ({ day: `${i + 1} Dec`, revenue: Math.round(m * 1e6) }));

const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((h, i) => ({
  hour: String(h).padStart(2, "0"),
  today: [52, 58, 52, 58, 58, 44, 46, 60, 60, 65, 86, 86, 76][i],
  yesterday: [45, 46, 48, 38, 37, 49, 52, 53, 67, 68, 55, 56, 60][i],
}));

const perHour = [70, 59, 55, 61, 36, 18, 35, 44, 39, 62, 72, 54, 48, 50, 27, 21, 48, 57, 51, 69, 71, 40, 33, 41].map(
  (orders, h) => ({ hour: String(h).padStart(2, "0"), orders })
);

const brands = [
  { label: "Brand Satu", value: 156_800_000 },
  { label: "Brand Dua", value: 111_400_000 },
  { label: "Brand Tiga", value: 74_300_000 },
  { label: "Brand Empat", value: 45_400_000 },
  { label: "Lainnya", value: 24_800_000 },
];

const orders14 = [88, 90, 86, 92, 91, 84, 85, 89, 90, 95, 92, 99, 98, 97];
const returns14 = [3, 3, 2, 1, 2, 2, 1, 2, 3, 2, 2, 1, 1, 1];

export default function ChartPage() {
  return (
    <DocPage
      usage={{
        use: ["A trend over time on a dashboard", "Comparing a few values, such as revenue by brand", "Progress against a target"],
        avoid: ["Exact numbers people need to read or copy: use Table", "More than five series: split the chart or use a table"],
      }}
      accessibility={[
        "Every chart is a figure named by its title, with a hidden data table (and your summary) for screen readers.",
        "Focus a chart and use the arrow keys, Home and End to read point by point; Escape hides the tooltip.",
        "Series differ by more than colour: a legend names them, and a second line can be dashed.",
        "Gauge is a meter with its value spelled out (aria-valuetext).",
      ]}
      title="Chart"
      description="SVG charts without a chart library: area, line and bar charts, a bar list, a sparkline and a gauge. They draw at the width of their container, so text and lines stay sharp on a phone, and they need no style element, so a strict Content Security Policy is fine."
    >
      <DocSection title="Area chart">
        <ComponentPreview
          code={`<AreaChart
  title="Revenue, last 30 days"
  summary="Revenue rose 12.4% over the month."
  data={days}                 // [{ day: "1 Dec", revenue: 13600000 }, …]
  index="day"
  indexLabel="Day"
  series={[{ key: "revenue", label: "Revenue" }]}
  valueFormatter={rupiah}
  locale="id-ID"
  haptic                      // Android: a short buzz as a finger drag moves to the next point
/>`}
        >
          <Card className="w-full">
            <CardHeader>
              <p className="text-sm text-[var(--orbit-muted-foreground)]">Revenue, last 30 days</p>
              <CardTitle className="flex items-baseline gap-2 text-2xl">
                Rp 412.580.000 <span className="text-sm font-medium text-[var(--orbit-success,#16a34a)]">+12.4%</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AreaChart
                title="Revenue, last 30 days"
                summary="Revenue rose 12.4% over the month, with the highest day on 27 Dec."
                data={revenue}
                index="day"
                indexLabel="Day"
                series={[{ key: "revenue", label: "Revenue" }]}
                valueFormatter={rupiah}
                locale="id-ID"
                haptic
              />
            </CardContent>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Move the mouse over the chart, or tap it on a phone. Narrower than 480px of chart width, the value axis hides and
          only the grid stays.
        </p>
      </DocSection>

      <DocSection title="Line chart">
        <ComponentPreview
          code={`<LineChart
  title="Orders by hour"
  data={hours}
  index="hour"
  indexLabel="Hour"
  series={[
    { key: "today", label: "Today" },
    { key: "yesterday", label: "Yesterday", tone: 3, dashed: true },
  ]}
  valueAxis={false}
/>`}
        >
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-base">Orders by hour</CardTitle>
            </CardHeader>
            <CardContent>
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
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Bar chart">
        <ComponentPreview
          code={`<BarChart
  title="Orders per hour, today"
  data={perHour}
  index="hour"
  indexLabel="Hour"
  series={{ key: "orders", label: "Orders" }}
  highlight={14}               // the current hour in full colour
  valueAxis={false}
/>`}
        >
          <Card className="w-full">
            <CardHeader>
              <CardTitle className="text-base">Orders per hour, today</CardTitle>
            </CardHeader>
            <CardContent>
              <BarChart
                title="Orders per hour, today"
                data={perHour}
                index="hour"
                indexLabel="Hour"
                series={{ key: "orders", label: "Orders" }}
                highlight={14}
                valueAxis={false}
              />
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Bar list">
        <ComponentPreview
          code={`<BarList
  title="Revenue by brand"
  items={[{ label: "Brand Satu", value: 156800000 }, …]}
  valueFormatter={juta}
/>`}
        >
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-base">Revenue by brand</CardTitle>
            </CardHeader>
            <CardContent>
              <BarList title="Revenue by brand" items={brands} valueFormatter={juta} />
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sparkline in a stat card">
        <ComponentPreview
          code={`<StatCard label="Orders" value="1.284" change={8} changeLabel="vs yesterday">
  <Sparkline data={orders14} />
</StatCard>
<StatCard label="Returns" value="17" change={-12} invert changeLabel="vs yesterday">
  <Sparkline data={returns14} />
</StatCard>`}
        >
          <div className="flex w-full flex-col gap-4">
            <StatCardGrid columns={2} className="w-full max-w-md">
              <StatCard label="Orders" value="1.284" change={8} changeLabel="vs yesterday" locale="id-ID">
                <Sparkline data={orders14} />
              </StatCard>
              <StatCard label="Returns" value="17" change={-12} invert changeLabel="vs yesterday" locale="id-ID">
                <Sparkline data={returns14} />
              </StatCard>
            </StatCardGrid>
            <StatCardGrid columns={2} className="w-full max-w-md">
              <StatCard glass={false} label="Orders (glass off)" value="1.284" change={8} changeLabel="vs yesterday" locale="id-ID">
                <Sparkline data={orders14} />
              </StatCard>
            </StatCardGrid>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Gauge">
        <ComponentPreview
          code={`<Gauge
  label="Revenue vs target"
  value={13.6}
  max={20}
  caption="Rp 13,6 jt of Rp 20 jt target today"
/>`}
        >
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle className="text-base">Revenue vs target</CardTitle>
            </CardHeader>
            <CardContent>
              <Gauge label="Revenue vs target" value={13.6} max={20} caption="Rp 13,6 jt of Rp 20 jt target today" />
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Colours">
        <CodeBlock>{`:root {
  --orbit-chart-1: var(--orbit-primary); /* default */
  --orbit-chart-2: #14b8a6;
  --orbit-chart-3: #f59e0b;
  --orbit-chart-4: #a855f7;
  --orbit-chart-5: #ec4899;
}
/* pick one per series with tone={1…5} */`}</CodeBlock>
      </DocSection>

      <InstallSection name="chart" />

      <DocSection title="Usage">
        <CodeBlock>{`import { AreaChart, LineChart, BarChart, BarList, Sparkline, Gauge } from "@/components/glass-orbit/chart"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "title", type: "string", description: "names the chart for screen readers; required" },
          { name: "summary", type: "ReactNode", description: "one sentence for screen readers, such as the trend" },
          { name: "data / index", type: "object[] / string", description: "rows, and the key of each row's label (x axis)" },
          { name: "indexLabel", type: "string", description: "heading of the label column in the hidden data table, such as Day; default the index key" },
          { name: "series", type: "{ key, label, tone?, dashed?, area? }[]", description: "lines to draw; BarChart takes one" },
          { name: "valueFormatter", type: "(v) => string", description: "values in the tooltip and table" },
          { name: "haptic", type: "boolean", description: "short vibration each time a finger drag moves to another point (Android only; default false)" },
          { name: "axisFormatter", type: "(v) => string", description: "value axis labels; default compact (20 jt)" },
          { name: "valueAxis", type: 'boolean | "auto"', description: '"auto" shows it from 480px of chart width' },
          { name: "height", type: "number", description: "drawing height in px; default 220" },
          { name: "highlight", type: "number | (row, i) => boolean", description: "BarChart: bars in full colour, the rest lighter" },
          { name: "BarList items", type: "{ label, value, tone? }[]", description: "ranked bars with a label and value above each" },
          { name: "Sparkline data", type: "(number | null)[]", description: "hidden from screen readers unless you pass label" },
          { name: "Gauge value / max", type: "number", description: "fills a half circle; goes past 100% without overflowing" },
        ]}
      />
    </DocPage>
  );
}
