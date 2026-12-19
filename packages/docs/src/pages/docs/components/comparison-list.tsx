import { useState } from "react";
import { ComparisonList, type ComparisonItem } from "@registry/comparison-list";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const rupiah = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(n)}`;

const ITEMS: ComparisonItem[] = [
  { id: "freelance", label: "Freelancers", value: 1000000, previous: 0 },
  { id: "software", label: "Software", value: 650000, previous: 520000 },
  { id: "ads", label: "Ads", value: 400000, previous: 400000 },
  { id: "transport", label: "Transport", value: 120000, previous: 310000 },
];

export default function ComparisonListPage() {
  const [selected, setSelected] = useState<string | null>("freelance");

  return (
    <DocPage
      usage={{
        use: ["Spending or sales by category, this month against last month", "A ranked list where each row can open the entries behind it"],
        avoid: ["A plain ranked bar with no comparison: use BarList in Chart", "A trend over time: use AreaChart or LineChart"],
      }}
      accessibility={[
        "With onSelect every row is a button with aria-pressed, at least 44px tall.",
        "The value and the comparison are real text; the bar is decoration, so direction never rests on colour.",
        "Name the list with `title`; it becomes the accessible name of the list.",
      ]}
      title="Comparison List"
      description="A ranked list for one period against the one before: a value, a bar, and a sentence with the earlier value and whether it went up or down. Rows can be tapped."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<ComparisonList
  title="Spending by category"
  items={[
    { id: "freelance", label: "Freelancers", value: 1000000, previous: 0 },
    { id: "software", label: "Software", value: 650000, previous: 520000 },
    { id: "ads", label: "Ads", value: 400000, previous: 400000 },
    { id: "transport", label: "Transport", value: 120000, previous: 310000 },
  ]}
  valueFormatter={rupiah}
  selectedId={selected}
  onSelect={(item) => setSelected(item.id)}
/>`}
        >
          <ComparisonList
            title="Spending by category"
            items={ITEMS}
            valueFormatter={rupiah}
            selectedId={selected}
            onSelect={(item) => setSelected(item.id === selected ? null : item.id)}
            className="w-full max-w-xl"
          />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Tap a row to select it, tap it again to clear. Use the list to filter something next to it, such as a table of the entries.
        </p>
      </DocSection>

      <DocSection title="Your own words">
        <ComponentPreview
          code={`<ComparisonList
  title="Uang keluar per kategori"
  items={items}
  valueFormatter={rupiah}
  comparison={{ previous: "Bulan lalu", up: "naik", down: "turun", same: "sama" }}
/>`}
        >
          <ComparisonList
            title="Uang keluar per kategori"
            items={ITEMS}
            valueFormatter={rupiah}
            comparison={{ previous: "Bulan lalu", up: "naik", down: "turun", same: "sama" }}
            className="w-full max-w-xl"
          />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Without a comparison">
        <ComponentPreview
          code={`<ComparisonList title="Spending by category" items={items.map(({ previous, ...item }) => item)} glass={false} />`}
        >
          <ComparisonList
            title="Spending by category"
            items={ITEMS.map(({ previous: _previous, ...item }) => item)}
            valueFormatter={rupiah}
            glass={false}
            className="w-full max-w-xl"
          />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Rows without <code>previous</code> have no comparison line.
        </p>
      </DocSection>

      <InstallSection name="comparison-list" />

      <DocSection title="Usage">
        <CodeBlock>{`import { ComparisonList } from "@/components/glass-orbit/comparison-list"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "title", type: "string", description: "accessible name of the list" },
          { name: "items", type: "{ id, label, value, previous?, tone? }[]", description: "previous is the value in the period before" },
          { name: "onSelect", type: "(item, index) => void", description: "makes every row a button" },
          { name: "selectedId", type: "string | null", description: "marks the chosen row" },
          { name: "valueFormatter", type: "(value) => string", description: "formats the value and the earlier value" },
          { name: "comparison", type: "{ previous, up, down, same }", description: 'words for the comparison line; default "Previous", "up", "down", "same"' },
          { name: "max", type: "number", description: "the value of a full bar; default the largest value" },
          { name: "glass", type: "boolean", description: "false gives an opaque highlight on the chosen row" },
        ]}
      />
    </DocPage>
  );
}
