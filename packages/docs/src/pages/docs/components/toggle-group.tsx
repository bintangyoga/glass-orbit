import { useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, LayoutGrid, List, Map, Underline } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@registry/toggle-group";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function ToggleGroupPage() {
  const [view, setView] = useState("grid");
  const [align, setAlign] = useState("left");
  const [marks, setMarks] = useState(["bold", "italic"]);
  const [phoneView, setPhoneView] = useState("grid");

  return (
    <DocPage
      usage={{
        use: ["A setting of what is already on the page: grid or list, text alignment", "Icons, text or both, with one or several on"],
        avoid: ["Going to another view of the page: use Tabs", "Filtering a list: use Chip", "A choice in a form that is sent: use Radio Group or Select"],
      }}
      accessibility={[
        "A group of buttons, named by your aria-label; each button says pressed or not pressed.",
        "Tab goes into the group, arrow keys move, Home and End jump, Space or Enter presses.",
        "An item with only an icon needs an aria-label.",
        "Items are 44px tall on phones. The colour change stops with reduced motion.",
      ]}
      title="Toggle Group"
      description="Buttons joined in one strip. Icons, text or both, with one choice or several."
    >
      <DocSection title="One choice">
        <ComponentPreview
          code={`const [view, setView] = useState("grid");

<ToggleGroup aria-label="View" value={view} onValueChange={setView}>
  <ToggleGroupItem value="grid"><LayoutGrid /> Grid</ToggleGroupItem>
  <ToggleGroupItem value="list"><List /> List</ToggleGroupItem>
  <ToggleGroupItem value="map"><Map /> Map</ToggleGroupItem>
</ToggleGroup>`}
        >
          <ToggleGroup aria-label="View" value={view} onValueChange={setView}>
            <ToggleGroupItem value="grid">
              <LayoutGrid /> Grid
            </ToggleGroupItem>
            <ToggleGroupItem value="list">
              <List /> List
            </ToggleGroupItem>
            <ToggleGroupItem value="map">
              <Map /> Map
            </ToggleGroupItem>
          </ToggleGroup>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The value is a string. Pressing the item that is on does nothing, so one always stays chosen. With{" "}
          <code>allowEmpty</code> people can turn it off, and the value is then <code>null</code>.
        </p>
      </DocSection>

      <DocSection title="Icons">
        <ComponentPreview
          code={`<ToggleGroup aria-label="Text alignment" value={align} onValueChange={setAlign}>
  <ToggleGroupItem value="left" aria-label="Left"><AlignLeft /></ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Centre"><AlignCenter /></ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Right"><AlignRight /></ToggleGroupItem>
</ToggleGroup>`}
        >
          <ToggleGroup aria-label="Text alignment" value={align} onValueChange={setAlign}>
            <ToggleGroupItem value="left" aria-label="Left">
              <AlignLeft />
            </ToggleGroupItem>
            <ToggleGroupItem value="center" aria-label="Centre">
              <AlignCenter />
            </ToggleGroupItem>
            <ToggleGroupItem value="right" aria-label="Right">
              <AlignRight />
            </ToggleGroupItem>
          </ToggleGroup>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Several choices">
        <ComponentPreview
          code={`const [marks, setMarks] = useState(["bold", "italic"]);

<ToggleGroup multiple aria-label="Text style" value={marks} onValueChange={setMarks}>
  <ToggleGroupItem value="bold" aria-label="Bold"><Bold /></ToggleGroupItem>
  <ToggleGroupItem value="italic" aria-label="Italic"><Italic /></ToggleGroupItem>
  <ToggleGroupItem value="underline" aria-label="Underline"><Underline /></ToggleGroupItem>
</ToggleGroup>`}
        >
          <ToggleGroup multiple aria-label="Text style" value={marks} onValueChange={setMarks}>
            <ToggleGroupItem value="bold" aria-label="Bold">
              <Bold />
            </ToggleGroupItem>
            <ToggleGroupItem value="italic" aria-label="Italic">
              <Italic />
            </ToggleGroupItem>
            <ToggleGroupItem value="underline" aria-label="Underline">
              <Underline />
            </ToggleGroupItem>
          </ToggleGroup>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Full width">
        <ComponentPreview
          code={`<ToggleGroup fullWidth aria-label="View" value={view} onValueChange={setView}>
  <ToggleGroupItem value="grid"><LayoutGrid /> Grid</ToggleGroupItem>
  <ToggleGroupItem value="list"><List /> List</ToggleGroupItem>
  <ToggleGroupItem value="map"><Map /> Map</ToggleGroupItem>
</ToggleGroup>`}
        >
          <div className="w-full max-w-sm">
            <ToggleGroup fullWidth aria-label="View" value={phoneView} onValueChange={setPhoneView}>
              <ToggleGroupItem value="grid">
                <LayoutGrid /> Grid
              </ToggleGroupItem>
              <ToggleGroupItem value="list">
                <List /> List
              </ToggleGroupItem>
              <ToggleGroupItem value="map">
                <Map /> Map
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Text that does not fit is cut short. Without <code>fullWidth</code>, a strip wider than its container scrolls
          sideways.
        </p>
      </DocSection>

      <DocSection title="Size, shape and glass">
        <ComponentPreview
          code={`<ToggleGroup size="sm" defaultValue="day" aria-label="Period">
  <ToggleGroupItem value="day">Day</ToggleGroupItem>
  <ToggleGroupItem value="week">Week</ToggleGroupItem>
  <ToggleGroupItem value="month" disabled>Month</ToggleGroupItem>
</ToggleGroup>

<ToggleGroup shape="pill" defaultValue="day" aria-label="Period">...</ToggleGroup>
<ToggleGroup glass={false} defaultValue="day" aria-label="Period">...</ToggleGroup>`}
        >
          <div className="flex flex-col items-center gap-4">
            {([{ size: "sm" }, { shape: "pill" }, { glass: false }] as const).map((props, index) => (
              <ToggleGroup key={index} {...props} defaultValue="day" aria-label="Period">
                <ToggleGroupItem value="day">Day</ToggleGroupItem>
                <ToggleGroupItem value="week">Week</ToggleGroupItem>
                <ToggleGroupItem value="month" disabled>
                  Month
                </ToggleGroupItem>
              </ToggleGroup>
            ))}
          </div>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>size="sm"</code> is 32px tall from 768px up and 44px on phones, like the default size.
        </p>
      </DocSection>

      <InstallSection name="toggle-group" />

      <DocSection title="Usage">
        <CodeBlock>{`import { ToggleGroup, ToggleGroupItem } from "@/components/glass-orbit/toggle-group"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "ToggleGroup value / defaultValue", type: "string | null", description: "the item that is on; with multiple, a list of strings" },
          { name: "ToggleGroup onValueChange", type: "(value, details) => void", description: "a string; string or null with allowEmpty; a list with multiple" },
          { name: "ToggleGroup multiple", type: "boolean", default: "false", description: "several items can be on" },
          { name: "ToggleGroup allowEmpty", type: "boolean", default: "false", description: "one choice: pressing the item that is on turns it off" },
          { name: "ToggleGroup size", type: '"sm" | "default"', default: '"default"', description: "32px or 40px tall from 768px up; 44px on phones" },
          { name: "ToggleGroup shape", type: '"rounded" | "pill"', description: "default: --orbit-shape, else rounded" },
          { name: "ToggleGroup fullWidth", type: "boolean", default: "false", description: "as wide as its container, items share it evenly and long text is cut short" },
          { name: "ToggleGroup glass", type: "boolean", default: "true", description: "false gives a solid surface" },
          { name: "ToggleGroup disabled", type: "boolean", default: "false", description: "turns the whole group off" },
          { name: "ToggleGroupItem value", type: "string", description: "what the group's value holds; not an empty string" },
          { name: "ToggleGroupItem disabled / render", type: "boolean / ReactElement", description: "props of Base UI Toggle" },
        ]}
      />
    </DocPage>
  );
}
