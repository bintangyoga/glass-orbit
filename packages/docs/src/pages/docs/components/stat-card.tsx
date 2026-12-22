import { useState } from "react";
import { PackageCheck, RotateCcw, ShoppingBag, Wallet } from "lucide-react";
import { StatCard, StatCardGrid, percentChange } from "@registry/stat-card";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const rupiah = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(n)}`;

export default function StatCardPage() {
  const [loading, setLoading] = useState(false);

  return (
    <DocPage
      usage={{ use: ["A key number with a label and a trend", "Dashboards"], avoid: ["Long explanations: use Card", "A chart: put the chart in a Card"] }}
      accessibility={["The label and value read together as text.", "A trend is written out, not shown by colour alone."]}
      title="Stat Card"
      description="One number that matters, with how it moved since the period before. Two to a row on phones, up to four on desktop."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<StatCardGrid>
  <StatCard
    label="Sales"
    value="Rp 12.450.000"
    change={percentChange(12450000, 10100000)}
    changeLabel="vs last week"
    icon={<Wallet />}
  />
  <StatCard label="Orders" value="128" change={8} changeLabel="vs last week" icon={<ShoppingBag />} />
  <StatCard label="Shipped" value="117" change={0} changeLabel="vs last week" icon={<PackageCheck />} />
  <StatCard label="Returns" value="3" change={-40} invert changeLabel="vs last week" icon={<RotateCcw />} />
</StatCardGrid>`}
        >
          <div className="flex w-full flex-col gap-3">
            <StatCardGrid className="w-full">
              <StatCard
                label="Sales"
                value={rupiah(12450000)}
                change={percentChange(12450000, 10100000)}
                changeLabel="vs last week"
                icon={<Wallet />}
                loading={loading}
              />
              <StatCard label="Orders" value="128" change={8} changeLabel="vs last week" icon={<ShoppingBag />} loading={loading} />
              <StatCard label="Shipped" value="117" change={0} changeLabel="vs last week" icon={<PackageCheck />} loading={loading} />
              <StatCard label="Returns" value="3" change={-40} invert changeLabel="vs last week" icon={<RotateCcw />} loading={loading} />
            </StatCardGrid>
            <Button variant="outline" size="sm" className="self-start" onClick={() => setLoading((v) => !v)}>
              {loading ? "Show numbers" : "Show loading"}
            </Button>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Up is green and down is red; <code>invert</code> flips that for numbers where down is good, like returns. The
          direction is also spelled out for screen readers, so it never rests on colour alone.
        </p>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A long number gets smaller to stay on one line in a narrow card, and never breaks inside. The grid goes by its
          own width as well as the screen: beside a sidebar or in a panel it keeps fewer cards to a row.
        </p>
      </DocSection>

      <DocSection title="The change">
        <CodeBlock>{`percentChange(120, 100)   // 20
percentChange(80, 100)    // -20
percentChange(5, 0)       // null: nothing to compare with, so no change is shown`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Pass <code>locale="id-ID"</code> to show "+23,3%" with a comma, and <code>directionLabels</code> for the words
          screen readers hear (default "up", "down", "no change").
        </p>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview code={`<StatCard glass={false} label="Active codes" value="42" />
<StatCard label="Stock left" value="1.204" />`}>
          <StatCardGrid columns={2} className="w-full max-w-xl">
            <StatCard glass={false} label="Active codes" value="42" />
            <StatCard label="Stock left" value="1.204" />
          </StatCardGrid>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="stat-card" />

      <DocSection title="Usage">
        <CodeBlock>{`import { StatCard, StatCardGrid, percentChange } from "@/components/glass-orbit/stat-card"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "label", type: "ReactNode", description: "what the number is" },
          { name: "value", type: "ReactNode", description: "the number, already formatted" },
          { name: "change", type: "number | null", description: "percent since the period before; null hides it" },
          { name: "changeLabel", type: "ReactNode", description: 'e.g. "vs last week"' },
          { name: "invert", type: "boolean", description: "down is good: flips the colours" },
          { name: "icon", type: "ReactNode", description: "shown in a tile at the top right" },
          { name: "loading", type: "boolean", description: "skeletons in place of the number and change" },
          { name: "locale / fractionDigits", type: "string / number", description: "how the percent is written; default 1 digit" },
          { name: "glass", type: "boolean", description: "false gives a solid card" },
          { name: "StatCardGrid columns", type: "2 | 3 | 4", description: "most cards per row from 1024px, fewer when the grid itself is narrow; default 4" },
        ]}
      />
    </DocPage>
  );
}
