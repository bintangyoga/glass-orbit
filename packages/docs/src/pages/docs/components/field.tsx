import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@registry/field";
import { Input } from "@registry/input";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function FieldPage() {
  return (
    <DocPage
      title="Field"
      description="Wraps a control with its label, hint and error, and links them for screen readers. Built on Base UI Field."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field>
  <FieldLabel required>Email</FieldLabel>
  <Input type="email" placeholder="you@example.com" />
  <FieldDescription>We send the code to this address.</FieldDescription>
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel required>Email</FieldLabel>
            <Input type="email" placeholder="you@example.com" />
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

      <InstallSection name="field" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/glass-orbit/field"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "Field invalid / disabled / name", type: "boolean / string", description: "Base UI Field.Root props; validate and validationMode work too" },
          { name: "FieldLabel required", type: "boolean", description: "adds a star after the label" },
          { name: "FieldError match", type: "boolean | ValidityState key", description: "when to show it; with children and no match it always shows" },
          { name: "FieldGroup", type: "div", description: "stacks fields with even spacing" },
        ]}
      />
    </DocPage>
  );
}
