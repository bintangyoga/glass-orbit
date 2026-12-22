import { Field, FieldContent, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@registry/field";
import { RadioGroup, RadioGroupItem } from "@registry/radio-group";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function RadioGroupPage() {
  return (
    <DocPage
      usage={{ use: ["Choosing exactly one option from two to five", "Options that should all be visible"], avoid: ["Many options: use Select", "Several choices at once: use Checkbox"] }}
      accessibility={["Arrow keys move between options and pick the one they land on.", "The group needs a label (a legend or aria-label).", "In a FieldItem the circle has a 44px touch area on phones, and the label text picks the option too. A bare RadioGroupItem is 22px, so leave room around it."]}
      title="Radio Group"
      description="Pick one of a few options that are all on screen. 22px circles in rows at least 44px tall on phones, and arrow keys move between options. Built on Base UI Radio Group."
    >
      <DocSection title="Default">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Wrap the group in a <code>Field</code> and render <code>FieldSet</code> as the <code>RadioGroup</code>, so{" "}
          <code>FieldLegend</code> names the whole group. Each option goes in a <code>FieldItem</code> with its own label.
        </p>
        <ComponentPreview
          code={`<Field name="duration">
  <FieldSet render={<RadioGroup defaultValue="30" />}>
    <FieldLegend>Access</FieldLegend>
    <FieldItem>
      <RadioGroupItem value="7" />
      <FieldLabel>7 days</FieldLabel>
    </FieldItem>
    <FieldItem>
      <RadioGroupItem value="30" />
      <FieldLabel>30 days</FieldLabel>
    </FieldItem>
    <FieldItem>
      <RadioGroupItem value="90" />
      <FieldLabel>90 days</FieldLabel>
    </FieldItem>
  </FieldSet>
</Field>`}
        >
          <Field name="duration" className="w-full max-w-sm">
            <FieldSet render={<RadioGroup defaultValue="30" />}>
              <FieldLegend>Access</FieldLegend>
              <FieldItem>
                <RadioGroupItem value="7" />
                <FieldLabel>7 days</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="30" />
                <FieldLabel>30 days</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="90" />
                <FieldLabel>90 days</FieldLabel>
              </FieldItem>
            </FieldSet>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With descriptions">
        <ComponentPreview
          code={`<FieldItem>
  <RadioGroupItem value="standard" />
  <FieldContent>
    <FieldLabel>Standard</FieldLabel>
    <FieldDescription>One code per buyer</FieldDescription>
  </FieldContent>
</FieldItem>`}
        >
          <Field name="plan" className="w-full max-w-sm">
            <FieldSet render={<RadioGroup defaultValue="standard" />}>
              <FieldLegend>Code type</FieldLegend>
              <FieldItem>
                <RadioGroupItem value="standard" />
                <FieldContent>
                  <FieldLabel>Standard</FieldLabel>
                  <FieldDescription>One code per buyer</FieldDescription>
                </FieldContent>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="shared" />
                <FieldContent>
                  <FieldLabel>Shared</FieldLabel>
                  <FieldDescription>One code for a whole class, up to 40 people</FieldDescription>
                </FieldContent>
              </FieldItem>
              <FieldItem disabled>
                <RadioGroupItem value="trial" disabled />
                <FieldContent>
                  <FieldLabel>Trial</FieldLabel>
                  <FieldDescription>Not on your plan</FieldDescription>
                </FieldContent>
              </FieldItem>
            </FieldSet>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Side by side">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Put the layout classes on <code>FieldSet</code>, not on the <code>RadioGroup</code> it renders.
        </p>
        <ComponentPreview
          code={`<FieldSet className="flex flex-wrap gap-x-6" render={<RadioGroup defaultValue="m" />}>
  <FieldLegend className="w-full">Size</FieldLegend>
  ...
</FieldSet>`}
        >
          <Field name="size" className="w-full max-w-sm">
            <FieldSet className="flex flex-wrap gap-x-6" render={<RadioGroup defaultValue="m" />}>
              <FieldLegend className="w-full">Size</FieldLegend>
              <FieldItem>
                <RadioGroupItem value="s" />
                <FieldLabel>S</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="m" />
                <FieldLabel>M</FieldLabel>
              </FieldItem>
              <FieldItem>
                <RadioGroupItem value="l" variant="solid" />
                <FieldLabel>L (solid)</FieldLabel>
              </FieldItem>
            </FieldSet>
          </Field>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="radio-group" />

      <DocSection title="Usage">
        <CodeBlock>{`import { RadioGroup, RadioGroupItem } from "@/components/glass-orbit/radio-group"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "RadioGroup value / defaultValue", type: "string", description: "the chosen option" },
          { name: "RadioGroup onValueChange", type: "(value: string) => void" },
          { name: "RadioGroup name / disabled / readOnly / required", type: "string / boolean", description: "or set name on the Field" },
          { name: "RadioGroupItem value", type: "string", description: "this option's id" },
          { name: "RadioGroupItem disabled", type: "boolean" },
          { name: "RadioGroupItem variant", type: '"glass" | "solid"', description: "default glass" },
        ]}
      />
    </DocPage>
  );
}
