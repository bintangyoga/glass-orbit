import { useState } from "react";
import { Printer, Trash2, Truck } from "lucide-react";
import { BulkActionBar } from "@registry/bulk-action-bar";
import { Button } from "@registry/button";
import { Card } from "@registry/card";
import { Checkbox } from "@registry/checkbox";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const ORDERS = [
  { id: "1042", name: "Dina", total: "Rp 289.000" },
  { id: "1043", name: "Raka", total: "Rp 125.000" },
  { id: "1044", name: "Budi", total: "Rp 412.000" },
  { id: "1045", name: "Sari", total: "Rp 98.000" },
];

export default function BulkActionBarPage() {
  const [selected, setSelected] = useState<string[]>(["1043"]);
  const toggle = (id: string, on: boolean) =>
    setSelected((list) => (on ? [...list, id] : list.filter((x) => x !== id)));

  return (
    <DocPage
      usage={{ use: ["Actions on the rows a person selected", "A bar that appears above the home indicator"], avoid: ["Actions for one row: use Dropdown Menu", "Page level actions: use the header"] }}
      title="Bulk Action Bar"
      description="The bar that comes up when rows are selected, with what can be done to all of them at once. A bar across the bottom on phones, a floating pill on desktop."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<BulkActionBar
  count={selected.length}
  onClear={() => setSelected([])}
  label={(n) => \`\${n} \${n === 1 ? "order" : "orders"} selected\`}
>
  <Button size="sm" variant="outline"><Printer /> Print slips</Button>
  <Button size="sm"><Truck /> Mark shipped</Button>
</BulkActionBar>`}
        >
          <Card className="relative w-full max-w-xl gap-0 py-0 sm:gap-0 sm:py-0">
            <ul className="divide-y divide-[var(--orbit-border)]">
              {ORDERS.map((o) => (
                <li key={o.id}>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2">
                    <Checkbox
                      checked={selected.includes(o.id)}
                      onCheckedChange={(on) => toggle(o.id, on === true)}
                      aria-label={`Order #${o.id}`}
                    />
                    <span className="flex-1 text-sm font-medium">#{o.id} · {o.name}</span>
                    <span className="text-sm tabular-nums text-[var(--orbit-muted-foreground)]">{o.total}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="min-h-16 px-2 pb-2">
              <BulkActionBar
                position="inline"
                count={selected.length}
                onClear={() => setSelected([])}
                label={(n) => `${n} ${n === 1 ? "order" : "orders"} selected`}
              >
                <Button size="sm" variant="outline">
                  <Printer /> Print slips
                </Button>
                <Button size="sm">
                  <Truck /> Mark shipped
                </Button>
                <Button size="sm" variant="ghost" aria-label="Delete">
                  <Trash2 />
                </Button>
              </BulkActionBar>
            </div>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          This preview uses <code>position="inline"</code> to stay in the box. In an app the default,{" "}
          <code>"fixed"</code>, puts it across the bottom of a phone screen (pass <code>aboveBottomNavigation</code> when
          there is a BottomNavigation) and floats it as a pill from 768px. On phones, actions that don't fit beside the
          count go on rows below it, so none is out of view; leave room for them at the end of the page.
        </p>
      </DocSection>

      <DocSection title="Accessibility">
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          The count is read out as it changes, the bar is a region named "Bulk actions", Escape inside it clears the
          selection and the clear button has a label. While no rows are selected it is hidden and out of the tab order. If
          focus was in the bar when it closed, it goes back to the element it came from, when that is still on the page.
          Change the words with <code>label</code>, <code>announcement</code>, <code>clearLabel</code> and{" "}
          <code>aria-label</code>.
        </p>
      </DocSection>

      <InstallSection name="bulk-action-bar" />

      <DocSection title="Usage">
        <CodeBlock>{`import { BulkActionBar } from "@/components/glass-orbit/bulk-action-bar"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "count", type: "number", description: "selected rows; the bar shows while it is above 0" },
          { name: "onClear", type: "() => void", description: "the X button and Escape; leave out to hide the X" },
          { name: "label", type: "(n) => ReactNode", description: "default `${n} selected`" },
          { name: "announcement", type: "(n) => string", description: "what screen readers hear, if not the label" },
          { name: "position", type: '"fixed" | "inline"', description: 'default "fixed"' },
          { name: "aboveBottomNavigation", type: "boolean", description: "sit on top of a BottomNavigation on phones" },
          { name: "clearLabel / aria-label", type: "string", description: '"Clear selection" / "Bulk actions"' },
          { name: "glass", type: "boolean", description: "default true; false gives a solid bar" },
        ]}
      />
    </DocPage>
  );
}
