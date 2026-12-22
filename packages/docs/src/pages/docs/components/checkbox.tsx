import { useState } from "react";
import { Checkbox, CheckboxGroup } from "@registry/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

const CHANNELS = ["email", "whatsapp", "sms"];

export default function CheckboxPage() {
  const [channels, setChannels] = useState<string[]>(["email"]);

  return (
    <DocPage
      usage={{ use: ["Turning one option on or off in a form", "Choosing several options from a list"], avoid: ["Choosing exactly one option: use Radio Group", "An instant setting: use Switch"] }}
      accessibility={["Space toggles it; the label is part of the click target.", "It is a real checkbox input, so forms and screen readers see it as one.", "The box has a 44px touch area on phones, larger than it looks."]}
      title="Checkbox"
      description="A box to tick, alone or in a group, with an indeterminate state. 22px on phones and 18px on desktop, in rows at least 44px tall. Built on Base UI Checkbox."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field orientation="horizontal">
  <Checkbox defaultChecked />
  <FieldLabel>Email the code to the buyer</FieldLabel>
</Field>`}
        >
          <Field orientation="horizontal" className="w-full max-w-sm">
            <Checkbox defaultChecked />
            <FieldLabel>Email the code to the buyer</FieldLabel>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With a description">
        <ComponentPreview
          code={`<Field orientation="horizontal">
  <Checkbox />
  <FieldContent>
    <FieldLabel>Lock after first use</FieldLabel>
    <FieldDescription>The code works on one device only.</FieldDescription>
  </FieldContent>
</Field>`}
        >
          <Field orientation="horizontal" className="w-full max-w-sm">
            <Checkbox />
            <FieldContent>
              <FieldLabel>Lock after first use</FieldLabel>
              <FieldDescription>The code works on one device only.</FieldDescription>
            </FieldContent>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Group">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>CheckboxGroup</code> keeps one array of values. Use <code>FieldSet</code> and <code>FieldLegend</code> for
          the title and a <code>FieldItem</code> per option, so each label links to its own box. A parent checkbox with{" "}
          <code>parent</code> and <code>allValues</code> ticks or clears them all, and shows a dash when only some are on.
        </p>
        <ComponentPreview
          code={`<Field>
  <FieldSet
    render={<CheckboxGroup value={channels} onValueChange={setChannels} allValues={["email", "whatsapp", "sms"]} />}
  >
    <FieldLegend>Send the code by</FieldLegend>
    <FieldItem>
      <Checkbox parent />
      <FieldLabel>All channels</FieldLabel>
    </FieldItem>
    <FieldItem>
      <Checkbox value="email" />
      <FieldLabel>Email</FieldLabel>
    </FieldItem>
    …
  </FieldSet>
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldSet
              render={<CheckboxGroup value={channels} onValueChange={setChannels} allValues={CHANNELS} />}
            >
              <FieldLegend>Send the code by</FieldLegend>
              <FieldItem>
                <Checkbox parent />
                <FieldLabel>All channels</FieldLabel>
              </FieldItem>
              <div className="pl-8 md:pl-7">
                <FieldItem>
                  <Checkbox value="email" />
                  <FieldLabel>Email</FieldLabel>
                </FieldItem>
                <FieldItem>
                  <Checkbox value="whatsapp" />
                  <FieldLabel>WhatsApp</FieldLabel>
                </FieldItem>
                <FieldItem>
                  <Checkbox value="sms" />
                  <FieldLabel>SMS</FieldLabel>
                </FieldItem>
              </div>
            </FieldSet>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="States">
        <ComponentPreview
          code={`<Checkbox />
<Checkbox defaultChecked />
<Checkbox indeterminate />
<Checkbox disabled />
<Checkbox variant="solid" />`}
        >
          <div className="flex flex-wrap items-center gap-5">
            <Checkbox aria-label="Empty" />
            <Checkbox aria-label="Checked" defaultChecked />
            <Checkbox aria-label="Indeterminate" indeterminate />
            <Checkbox aria-label="Disabled" disabled />
            <Checkbox aria-label="Disabled, checked" disabled defaultChecked />
            <Checkbox aria-label="Solid" variant="solid" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With an error">
        <ComponentPreview
          code={`<Field orientation="horizontal" invalid>
  <Checkbox />
  <FieldContent>
    <FieldLabel>I have the buyer's permission</FieldLabel>
    <FieldError>Tick this to send the code.</FieldError>
  </FieldContent>
</Field>`}
        >
          <Field orientation="horizontal" invalid className="w-full max-w-sm">
            <Checkbox />
            <FieldContent>
              <FieldLabel>I have the buyer's permission</FieldLabel>
              <FieldError>Tick this to send the code.</FieldError>
            </FieldContent>
          </Field>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="checkbox" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Checkbox, CheckboxGroup } from "@/components/glass-orbit/checkbox"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "shape", type: '"rounded" | "round"', description: "small rounded corners (default) or a circle. --orbit-shape=\"pill\" makes every checkbox round" },
          { name: "checked / defaultChecked", type: "boolean", description: "controlled or starting state" },
          { name: "onCheckedChange", type: "(checked: boolean) => void" },
          { name: "indeterminate", type: "boolean", description: "shows a dash, for a parent with only some children on" },
          { name: "name / value", type: "string", description: "value is the option's id inside a CheckboxGroup" },
          { name: "parent", type: "boolean", description: "inside a CheckboxGroup with allValues, ticks or clears all" },
          { name: "disabled / readOnly / required", type: "boolean" },
          { name: "variant", type: '"glass" | "solid"', description: "default glass" },
          { name: "CheckboxGroup value / defaultValue / onValueChange / allValues", type: "string[]", description: "Base UI CheckboxGroup props" },
        ]}
      />
    </DocPage>
  );
}
