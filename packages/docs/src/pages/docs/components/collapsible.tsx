import { useState } from "react";
import { Button } from "@registry/button";
import { Card, CardContent, CardHeader, CardTitle } from "@registry/card";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@registry/collapsible";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-4 text-sm">
      <span className="text-[var(--orbit-muted-foreground)]">{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default function CollapsiblePage() {
  const [open, setOpen] = useState(false);

  return (
    <DocPage
      usage={{
        use: ["More details in a card, for the few people who need them", "Advanced options in a form"],
        avoid: ["Several parts that open and close: use Accordion", "Content next to a button that floats over the page: use Popover"],
      }}
      accessibility={[
        "The trigger is a button with aria-expanded, and aria-controls while the panel is open.",
        "Enter or Space opens and closes. A closed panel is out of the tab order.",
        "With openLabel only the label that fits the state is shown and read.",
        "With reduced motion the panel and the chevron switch at once.",
      ]}
      title="Collapsible"
      description="One trigger and one panel, for showing more inside a card or a form. Built on Base UI Collapsible."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Card className="gap-2 pb-0 sm:gap-2 sm:pb-0">
  <CardHeader>
    <CardTitle>Parcel</CardTitle>
  </CardHeader>
  <Collapsible>
    <CardContent>
      <Row label="Carrier" value="Northfield Post" />
      <Row label="Parcel" value="1 of 2" />
    </CardContent>
    <CollapsiblePanel className="px-4 sm:px-6">
      <Row label="Weight" value="1.4 kg" />
      <Row label="Size" value="32 × 24 × 18 cm" />
      <Row label="Packed by" value="Theo Park" />
    </CollapsiblePanel>
    <CollapsibleTrigger openLabel="Show fewer details" className="mt-1.5">
      Show 3 more details
    </CollapsibleTrigger>
  </Collapsible>
</Card>`}
        >
          <Card className="w-full max-w-sm gap-2 pb-0 sm:gap-2 sm:pb-0">
            <CardHeader>
              <CardTitle>Parcel</CardTitle>
            </CardHeader>
            <Collapsible>
              <CardContent>
                <Row label="Carrier" value="Northfield Post" />
                <Row label="Parcel" value="1 of 2" />
              </CardContent>
              <CollapsiblePanel className="px-4 sm:px-6">
                <Row label="Weight" value="1.4 kg" />
                <Row label="Size" value="32 × 24 × 18 cm" />
                <Row label="Packed by" value="Theo Park" />
              </CollapsiblePanel>
              <CollapsibleTrigger openLabel="Show fewer details" className="mt-1.5">
                Show 3 more details
              </CollapsibleTrigger>
            </Collapsible>
          </Card>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The trigger is a full-width bar with a line above it, made for the bottom edge of a Card. Row is your own markup.
        </p>
      </DocSection>

      <DocSection title="Inline">
        <ComponentPreview
          code={`<Collapsible>
  <CollapsibleTrigger variant="inline">Advanced options</CollapsibleTrigger>
  <CollapsiblePanel className="pt-1 text-sm">
    Orders above $500 wait for a second check before they are packed.
  </CollapsiblePanel>
</Collapsible>`}
        >
          <Collapsible className="w-full max-w-sm">
            <CollapsibleTrigger variant="inline">Advanced options</CollapsibleTrigger>
            <CollapsiblePanel className="pt-1 text-sm">
              Orders above $500 wait for a second check before they are packed.
            </CollapsiblePanel>
          </Collapsible>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Your own button, and open from outside">
        <ComponentPreview
          code={`const [open, setOpen] = useState(false)

<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger variant="unstyled" openLabel="Hide note" render={<Button variant="outline" />}>
    Show note
  </CollapsibleTrigger>
  <CollapsiblePanel className="pt-3 text-sm">Leave the parcel with the neighbour at number 12.</CollapsiblePanel>
</Collapsible>`}
        >
          <Collapsible open={open} onOpenChange={setOpen} className="w-full max-w-sm">
            <CollapsibleTrigger variant="unstyled" openLabel="Hide note" render={<Button variant="outline" />}>
              Show note
            </CollapsibleTrigger>
            <CollapsiblePanel className="pt-3 text-sm">Leave the parcel with the neighbour at number 12.</CollapsiblePanel>
          </Collapsible>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="collapsible" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/glass-orbit/collapsible"`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The motion follows the same two variables as Accordion: --orbit-duration-accordion (220ms; closing takes 82% of it) and
          --orbit-ease-sheet.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "open, defaultOpen", type: "boolean", description: "whether the panel is open" },
          { name: "onOpenChange", type: "(open: boolean) => void", description: "called when it opens or closes" },
          { name: "disabled", type: "boolean", description: "the trigger does nothing and is faded" },
          { name: "CollapsibleTrigger variant", type: '"bar" | "inline" | "unstyled"', description: "a full-width bar (default), a small text button, or no look of its own for use with render" },
          { name: "CollapsibleTrigger openLabel", type: "ReactNode", description: "shown in place of the children while the panel is open" },
          { name: "CollapsibleTrigger chevron", type: "boolean", description: "the arrow after the label; default true" },
          { name: "CollapsiblePanel", type: "part", description: "the content; className goes on the element inside, so padding moves with the height" },
          { name: "CollapsiblePanel hiddenUntilFound, keepMounted", type: "boolean", description: "keep the closed panel in the page, findable by page search or only mounted" },
        ]}
      />
    </DocPage>
  );
}
