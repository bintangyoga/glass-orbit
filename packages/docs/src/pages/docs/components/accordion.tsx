import { useState } from "react";
import { Truck } from "lucide-react";
import {
  Accordion,
  AccordionHint,
  AccordionItem,
  AccordionPanel,
  AccordionTitle,
  AccordionTrigger,
} from "@registry/accordion";
import { Badge } from "@registry/badge";
import { Checkbox } from "@registry/checkbox";
import { Field, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const STATUSES = ["Paid", "Packing", "Unpaid"];

export default function AccordionPage() {
  const [statuses, setStatuses] = useState(["Paid", "Packing"]);
  const [open, setOpen] = useState<string[]>(["delivery"]);

  return (
    <DocPage
      usage={{
        use: ["Questions and answers, where people open the one they need", "Filters or settings in groups, with the chosen values in the header"],
        avoid: ["One hidden part: use Collapsible", "Content everyone has to read: leave it open on the page", "Switching between views of the same thing: use Tabs"],
      }}
      accessibility={[
        "Every header is a button inside a heading (h3, or `headingLevel`) with aria-expanded. Its panel is a region named by the header.",
        "Tab moves between the headers; Enter or Space opens and closes.",
        "A hint and a count are part of the button, so they are read with the title.",
        "A closed panel is out of the tab order. With hiddenUntilFound the browser's page search can find and open it, in browsers that support hidden=\"until-found\".",
        "With reduced motion the panel and the chevron switch at once.",
      ]}
      title="Accordion"
      description="A list of headers that open and close, on a glass card or plain on the page. The same form on phones and desktop, with taller headers on phones. Built on Base UI Accordion."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Accordion defaultValue={["arrive"]}>
  <AccordionItem value="arrive">
    <AccordionTrigger>When will my order arrive?</AccordionTrigger>
    <AccordionPanel>
      Orders leave within one working day. Standard delivery takes 2 to 4 days, and you get
      a tracking link as soon as the parcel is on its way.
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="address">
    <AccordionTrigger>Can I change the address?</AccordionTrigger>
    <AccordionPanel>Yes, until the parcel is packed. Open the order and choose Edit address.</AccordionPanel>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>
      <AccordionTitle>How do returns work?</AccordionTitle>
      <AccordionHint>Free within 30 days</AccordionHint>
    </AccordionTrigger>
    <AccordionPanel>Print the label from your order, pack the item and drop it at any pickup point.</AccordionPanel>
  </AccordionItem>
  <AccordionItem value="gift" disabled>
    <AccordionTrigger>
      <AccordionTitle>Gift wrapping</AccordionTitle>
      <AccordionHint>Not available for this order</AccordionHint>
    </AccordionTrigger>
    <AccordionPanel>We wrap the parcel in paper.</AccordionPanel>
  </AccordionItem>
</Accordion>`}
        >
          <Accordion defaultValue={["arrive"]} className="max-w-md">
            <AccordionItem value="arrive">
              <AccordionTrigger>When will my order arrive?</AccordionTrigger>
              <AccordionPanel>
                Orders leave within one working day. Standard delivery takes 2 to 4 days, and you get a tracking link as soon as the
                parcel is on its way.
              </AccordionPanel>
            </AccordionItem>
            <AccordionItem value="address">
              <AccordionTrigger>Can I change the address?</AccordionTrigger>
              <AccordionPanel>Yes, until the parcel is packed. Open the order and choose Edit address.</AccordionPanel>
            </AccordionItem>
            <AccordionItem value="returns">
              <AccordionTrigger>
                <AccordionTitle>How do returns work?</AccordionTitle>
                <AccordionHint>Free within 30 days</AccordionHint>
              </AccordionTrigger>
              <AccordionPanel>Print the label from your order, pack the item and drop it at any pickup point.</AccordionPanel>
            </AccordionItem>
            <AccordionItem value="gift" disabled>
              <AccordionTrigger>
                <AccordionTitle>Gift wrapping</AccordionTitle>
                <AccordionHint>Not available for this order</AccordionHint>
              </AccordionTrigger>
              <AccordionPanel>We wrap the parcel in paper.</AccordionPanel>
            </AccordionItem>
          </Accordion>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          One item is open at a time, and it can be closed again.
        </p>
      </DocSection>

      <DocSection title="Plain, several open">
        <ComponentPreview
          code={`<Accordion variant="plain" multiple defaultValue={["status"]}>
  <AccordionItem value="status">
    <AccordionTrigger>
      <AccordionTitle>Status</AccordionTitle>
      <AccordionHint>{statuses.join(", ") || "Any"}</AccordionHint>
      {statuses.length > 0 && <Badge variant="neutral">{statuses.length}</Badge>}
    </AccordionTrigger>
    <AccordionPanel>
      {["Paid", "Packing", "Unpaid"].map((status) => (
        <Field key={status} orientation="horizontal">
          <Checkbox
            checked={statuses.includes(status)}
            onCheckedChange={(on) =>
              setStatuses((all) => (on ? [...all, status] : all.filter((s) => s !== status)))
            }
          />
          <FieldLabel>{status}</FieldLabel>
        </Field>
      ))}
    </AccordionPanel>
  </AccordionItem>
  <AccordionItem value="price">
    <AccordionTrigger>
      <AccordionTitle>Price</AccordionTitle>
      <AccordionHint>$20 to $80</AccordionHint>
      <Badge variant="neutral">1</Badge>
    </AccordionTrigger>
    <AccordionPanel>Between $20 and $80.</AccordionPanel>
  </AccordionItem>
</Accordion>`}
        >
          <Accordion variant="plain" multiple defaultValue={["status"]} className="max-w-xs">
            <AccordionItem value="status">
              <AccordionTrigger>
                <AccordionTitle>Status</AccordionTitle>
                <AccordionHint>{statuses.join(", ") || "Any"}</AccordionHint>
                {statuses.length > 0 && <Badge variant="neutral">{statuses.length}</Badge>}
              </AccordionTrigger>
              <AccordionPanel>
                {STATUSES.map((status) => (
                  <Field key={status} orientation="horizontal">
                    <Checkbox
                      checked={statuses.includes(status)}
                      onCheckedChange={(on) => setStatuses((all) => (on ? [...all, status] : all.filter((s) => s !== status)))}
                    />
                    <FieldLabel>{status}</FieldLabel>
                  </Field>
                ))}
              </AccordionPanel>
            </AccordionItem>
            <AccordionItem value="price">
              <AccordionTrigger>
                <AccordionTitle>Price</AccordionTitle>
                <AccordionHint>$20 to $80</AccordionHint>
                <Badge variant="neutral">1</Badge>
              </AccordionTrigger>
              <AccordionPanel>Between $20 and $80.</AccordionPanel>
            </AccordionItem>
          </Accordion>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Plain has no surface and no side padding, so it lines up with a page or a filter panel.
        </p>
      </DocSection>

      <DocSection title="Icon, and open from outside">
        <ComponentPreview
          code={`const [open, setOpen] = useState(["delivery"])

<Accordion value={open} onValueChange={setOpen}>
  <AccordionItem value="delivery">
    <AccordionTrigger>
      <Truck />
      <AccordionTitle>Delivery</AccordionTitle>
    </AccordionTrigger>
    <AccordionPanel>Northfield Post, 2 to 4 days.</AccordionPanel>
  </AccordionItem>
</Accordion>`}
        >
          <Accordion value={open} onValueChange={setOpen} className="max-w-md">
            <AccordionItem value="delivery">
              <AccordionTrigger>
                <Truck />
                <AccordionTitle>Delivery</AccordionTitle>
              </AccordionTrigger>
              <AccordionPanel>Northfield Post, 2 to 4 days.</AccordionPanel>
            </AccordionItem>
          </Accordion>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Glass off">
        <ComponentPreview
          code={`<Accordion glass={false}>
  <AccordionItem value="address">
    <AccordionTrigger>Can I change the address?</AccordionTrigger>
    <AccordionPanel>Yes, until the parcel is packed.</AccordionPanel>
  </AccordionItem>
</Accordion>`}
        >
          <Accordion glass={false} className="max-w-md">
            <AccordionItem value="address">
              <AccordionTrigger>Can I change the address?</AccordionTrigger>
              <AccordionPanel>Yes, until the parcel is packed.</AccordionPanel>
            </AccordionItem>
          </Accordion>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="accordion" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  Accordion, AccordionItem, AccordionTrigger, AccordionTitle, AccordionHint, AccordionPanel,
} from "@/components/glass-orbit/accordion"`}</CodeBlock>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          The motion follows two variables: --orbit-duration-accordion (220ms; closing takes 82% of it) and --orbit-ease-sheet.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "variant", type: '"glass" | "solid" | "plain"', description: "glass (default) and solid are a card; plain has no surface and no side padding" },
          { name: "glass", type: "boolean", description: "false makes the glass card solid" },
          { name: "multiple", type: "boolean", description: "keeps several items open; default false" },
          { name: "value, defaultValue", type: "string[]", description: "the open items, always an array" },
          { name: "onValueChange", type: "(value: string[]) => void", description: "called when an item opens or closes" },
          { name: "headingLevel", type: "2 | 3 | 4 | 5 | 6", description: "level of the heading around each header; default 3" },
          { name: "hiddenUntilFound, keepMounted", type: "boolean", description: "keep closed panels in the page, findable by page search or only mounted; also on AccordionPanel" },
          { name: "disabled", type: "boolean", description: "on Accordion for all items, or on one AccordionItem" },
          { name: "AccordionItem value", type: "string", description: "names the item in value; needed to open it from outside" },
          { name: "AccordionTrigger", type: "part", description: "the header. Text alone is the title; an svg that comes first is the icon, and other elements go on the right" },
          { name: "AccordionTitle, AccordionHint", type: "parts", description: "the title and a second line under it" },
          { name: "AccordionPanel", type: "part", description: "the content; className goes on the padded element inside" },
        ]}
      />
    </DocPage>
  );
}
