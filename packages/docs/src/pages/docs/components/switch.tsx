import { useState } from "react";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@registry/field";
import { Switch } from "@registry/switch";
import { Card, CardContent } from "@registry/card";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function SwitchPage() {
  const [notify, setNotify] = useState(true);

  return (
    <DocPage
      usage={{ use: ["A setting that takes effect right away", "On or off states such as notifications"], avoid: ["Form fields that are sent later: use Checkbox", "More than two states: use Radio Group or Tabs"] }}
      accessibility={["It has the switch role; Space toggles it.", "Give it a visible label or an aria-label that names the setting, not the state.", "The touch area is at least 44px on phones, larger than the track, at both sizes."]}
      title="Switch"
      description="Turns a setting on or off right away. 48×28px on phones and 40×24px on desktop, with the whole row as the tap target. Built on Base UI Switch."
    >
      <DocSection title="Default">
        <ComponentPreview code={`<Switch aria-label="Airplane mode" defaultChecked />`}>
          <Switch aria-label="Airplane mode" defaultChecked />
        </ComponentPreview>
      </DocSection>

      <DocSection title="With a label">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          Put it in a horizontal <code>Field</code>. The label is linked for screen readers, and tapping anywhere on the
          row flips the switch. Rows are at least 44px tall on phones.
        </p>
        <ComponentPreview
          code={`<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel>Email notifications</FieldLabel>
    <FieldDescription>When a code is redeemed</FieldDescription>
  </FieldContent>
  <Switch checked={notify} onCheckedChange={setNotify} />
</Field>`}
        >
          <Card className="w-full max-w-sm">
            <CardContent className="divide-y divide-[var(--orbit-border)] py-1">
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel>Email notifications</FieldLabel>
                  <FieldDescription>When a code is redeemed</FieldDescription>
                </FieldContent>
                <Switch checked={notify} onCheckedChange={setNotify} />
              </Field>
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel>Weekly summary</FieldLabel>
                  <FieldDescription>Every Monday morning</FieldDescription>
                </FieldContent>
                <Switch />
              </Field>
            </CardContent>
          </Card>
        </ComponentPreview>
      </DocSection>

      <DocSection title="States">
        <ComponentPreview
          code={`<Switch />
<Switch defaultChecked />
<Switch disabled />
<Switch disabled defaultChecked />
<Switch variant="solid" />`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Switch aria-label="Off" />
            <Switch aria-label="On" defaultChecked />
            <Switch aria-label="Disabled" disabled />
            <Switch aria-label="Disabled, on" disabled defaultChecked />
            <Switch aria-label="Solid" variant="solid" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Small">
        <ComponentPreview code={`<Switch size="sm" />`}>
          <Field orientation="horizontal" className="w-full max-w-xs">
            <FieldLabel>Show hidden codes</FieldLabel>
            <Switch size="sm" />
          </Field>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="switch" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Switch } from "@/components/glass-orbit/switch"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "checked / defaultChecked", type: "boolean", description: "controlled or starting state" },
          { name: "onCheckedChange", type: "(checked: boolean) => void", description: "called when it flips" },
          { name: "name / value", type: "string", description: "sent with a form when it is on" },
          { name: "disabled / readOnly / required", type: "boolean" },
          { name: "size", type: '"default" | "sm"', description: "default 48×28px on phones, 40×24px from md up; sm 32×18px" },
          { name: "variant", type: '"glass" | "solid"', description: "default glass" },
          { name: "thumbClassName", type: "string", description: "classes for the round thumb" },
        ]}
      />
    </DocPage>
  );
}
