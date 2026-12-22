import { Button } from "@registry/button";
import { Field, FieldLabel } from "@registry/field";
import { Input } from "@registry/input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@registry/popover";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function PopoverPage() {
  return (
    <DocPage
      usage={{ use: ["A small panel next to a button: filters, details, a picker", "Something that becomes a bottom sheet on phones"], avoid: ["Anything that needs a decision: use Dialog", "A list of actions: use Dropdown Menu"] }}
      accessibility={["Focus moves into the popover and returns to the trigger on close.", "Escape and a tap outside close it.", "On phones it is a bottom sheet: pull it down by the grab bar or the header to close, or use the X."]}
      title="Popover"
      description="A bottom sheet on phones and a glass panel next to its trigger from 768px up. Same parts in both. Built on Base UI Popover."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>Edit expiry</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Edit expiry</PopoverTitle>
      <PopoverDescription>The code stops working after this date.</PopoverDescription>
    </PopoverHeader>
    <Field>
      <FieldLabel>Days left</FieldLabel>
      <Input type="number" defaultValue={30} />
    </Field>
    <PopoverFooter>
      <PopoverClose render={<Button variant="outline" />}>Cancel</PopoverClose>
      <PopoverClose render={<Button />}>Save</PopoverClose>
    </PopoverFooter>
  </PopoverContent>
</Popover>`}
        >
          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>Edit expiry</PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>Edit expiry</PopoverTitle>
                <PopoverDescription>The code stops working after this date.</PopoverDescription>
              </PopoverHeader>
              <Field>
                <FieldLabel>Days left</FieldLabel>
                <Input type="number" defaultValue={30} />
              </Field>
              <PopoverFooter>
                <PopoverClose render={<Button variant="outline" />}>Cancel</PopoverClose>
                <PopoverClose render={<Button />}>Save</PopoverClose>
              </PopoverFooter>
            </PopoverContent>
          </Popover>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Always a panel">
        <ComponentPreview
          code={`<PopoverContent layout="popover" side="top">Copied to the clipboard</PopoverContent>`}
        >
          <Popover>
            <PopoverTrigger render={<Button variant="ghost" />}>What is this?</PopoverTrigger>
            <PopoverContent layout="popover" side="top" className="w-60 text-sm">
              A redeem code gives one account premium access for the chosen duration.
            </PopoverContent>
          </Popover>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Where it opens"
        description="From 768px up the panel opens on its side (below unless you pass side). When it does not fit there and the other side has more room, it flips over. It never moves round to the side of its trigger; when neither side has room it takes the larger one and scrolls inside."
      >
        <CodeBlock>{`// The default. Base UI's own default would move the panel beside the trigger.
<PopoverContent collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}>`}</CodeBlock>
      </DocSection>

      <InstallSection name="popover" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Popover, PopoverTrigger, PopoverContent } from "@/components/glass-orbit/popover"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Popover modal", type: "boolean", description: "default: modal on phones, not on desktop" },
          { name: "PopoverContent layout", type: '"responsive" | "popover" | "sheet"', description: "default responsive: sheet below 768px, panel above" },
          { name: "PopoverContent variant", type: '"glass" | "solid"', description: "solid turns the glass off" },
          { name: "PopoverContent side / align / sideOffset", type: "Base UI Positioner props", description: "where the panel sits on desktop" },
          { name: "PopoverContent collisionAvoidance", type: "Base UI Positioner prop", description: "default: flips to the other side, never round to the side of the trigger" },
          { name: "PopoverContent swipeToClose", type: "boolean", description: "pull the sheet down by its grab bar or PopoverHeader to close it, default true" },
          { name: "PopoverContent showCloseButton", type: "boolean", description: "the X on the sheet, default true" },
          { name: "PopoverHeader / Title / Description / Footer / Close", type: "parts", description: "the footer stacks full width on the sheet" },
        ]}
      />
    </DocPage>
  );
}
