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
          { name: "PopoverContent showCloseButton", type: "boolean", description: "the X on the sheet, default true" },
          { name: "PopoverHeader / Title / Description / Footer / Close", type: "parts", description: "the footer stacks full width on the sheet" },
        ]}
      />
    </DocPage>
  );
}
