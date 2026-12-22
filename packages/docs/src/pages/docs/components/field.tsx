import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@registry/field";
import { Input } from "@registry/input";
import { Switch } from "@registry/switch";
import { RadioGroup, RadioGroupItem } from "@registry/radio-group";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function FieldPage() {
  return (
    <DocPage
      usage={{ use: ["A label, a hint and an error around any form control", "Keeping labels and errors linked to their inputs"], avoid: ["Layout only: use plain markup", "A control that already has its own label"] }}
      accessibility={["The label is linked to the control and errors with aria-describedby.", "Error text is an alert, so it is read out when it appears. Its red is mixed with the text color, for a contrast of at least 4.5:1 on the page in the default themes.", "A required label has a hidden word for the star, left out when the control is marked required itself."]}
      title="Field"
      description="Wraps a control with its label, hint and error, and links them for screen readers. Also lays out switches, checkboxes and radio groups. Built on Base UI Field."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field>
  <FieldLabel required>Email</FieldLabel>
  <Input type="email" required placeholder="you@example.com" />
  <FieldDescription>We send the code to this address.</FieldDescription>
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel required>Email</FieldLabel>
            <Input type="email" required placeholder="you@example.com" />
            <FieldDescription>We send the code to this address.</FieldDescription>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="With an error">
        <ComponentPreview
          code={`<Field invalid>
  <FieldLabel>Email</FieldLabel>
  <Input defaultValue="dina@" />
  <FieldError>Enter a full email address.</FieldError>
</Field>`}
        >
          <Field invalid className="w-full max-w-sm">
            <FieldLabel>Email</FieldLabel>
            <Input defaultValue="dina@" />
            <FieldError>Enter a full email address.</FieldError>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Several fields">
        <ComponentPreview
          code={`<FieldGroup>
  <Field>…</Field>
  <Field>…</Field>
</FieldGroup>`}
        >
          <FieldGroup className="w-full max-w-sm">
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input placeholder="Dina" />
            </Field>
            <Field disabled>
              <FieldLabel>Workspace</FieldLabel>
              <Input defaultValue="babytomato" />
              <FieldDescription>Set by your admin.</FieldDescription>
            </Field>
          </FieldGroup>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Control beside the label">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          <code>orientation="horizontal"</code> puts a switch or checkbox on the same row as its label. The whole row is
          the tap target, the hint included, at least 44px tall on phones. Links and buttons in the row keep their own
          tap. Wrap the label and hint in <code>FieldContent</code>.
        </p>
        <ComponentPreview
          code={`<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel>Email notifications</FieldLabel>
    <FieldDescription>When a code is redeemed</FieldDescription>
  </FieldContent>
  <Switch defaultChecked />
</Field>`}
        >
          <Field orientation="horizontal" className="w-full max-w-sm">
            <FieldContent>
              <FieldLabel>Email notifications</FieldLabel>
              <FieldDescription>When a code is redeemed</FieldDescription>
            </FieldContent>
            <Switch defaultChecked />
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="A group of choices">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          For radio buttons or several checkboxes, render <code>FieldSet</code> as the group and name it with{" "}
          <code>FieldLegend</code>. Each option goes in a <code>FieldItem</code>, so its label links to its own control.
        </p>
        <ComponentPreview
          code={`<Field name="duration">
  <FieldSet render={<RadioGroup defaultValue="30" />}>
    <FieldLegend>Access</FieldLegend>
    <FieldItem>
      <RadioGroupItem value="7" />
      <FieldLabel>7 days</FieldLabel>
    </FieldItem>
    …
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
            </FieldSet>
          </Field>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="field" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/glass-orbit/field"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Field invalid / disabled / name", type: "boolean / string", description: "Base UI Field.Root props; validate and validationMode work too" },
          { name: "FieldLabel required", type: "boolean", description: "adds a star after the label; also set required on the control so forms check it" },
          { name: "FieldLabel requiredText", type: "string", description: 'the hidden word for the star, default "required"' },
          { name: "FieldError match", type: "boolean | ValidityState key", description: "when to show it; with children and no match it always shows" },
          { name: "FieldGroup", type: "div", description: "stacks fields with even spacing" },
          { name: "Field orientation", type: '"vertical" | "horizontal"', description: "horizontal puts a switch or checkbox beside its label, in a 44px row on phones" },
          { name: "FieldContent", type: "div", description: "holds a label and hint next to a control" },
          { name: "FieldSet / FieldLegend", type: "Base UI Fieldset", description: "a group of choices and its title; render the group into FieldSet, whose classes give way to the group\'s own" },
          { name: "FieldItem", type: "Base UI Field.Item", description: "one option in a group, a 44px row on phones" },
        ]}
      />
    </DocPage>
  );
}
