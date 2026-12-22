import { Field, FieldDescription, FieldError, FieldLabel } from "@registry/field";
import { Textarea } from "@registry/textarea";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function TextareaPage() {
  return (
    <DocPage
      usage={{ use: ["Longer text such as a note or a message", "Text that grows with its content"], avoid: ["One line of text: use Input", "Rich text: use an editor"] }}
      accessibility={["Pair it with a visible label (Field does this).", "Text is 17px on phones, so iOS does not zoom on focus.", "The hint and error are linked to it when you use Field."]}
      title="Textarea"
      description="Several lines of text, styled like Input. 17px text on phones so iOS does not zoom in, with error states and an optional auto-resize."
    >
      <DocSection title="Default">
        <ComponentPreview code={`<Textarea placeholder="A note for the buyer" />`}>
          <Textarea placeholder="A note for the buyer" aria-label="Note" className="max-w-sm" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="With a label">
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Note</FieldLabel>
  <Textarea placeholder="A note for the buyer" />
  <FieldDescription>Shown in the redeem email.</FieldDescription>
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Note</FieldLabel>
            <Textarea placeholder="A note for the buyer" />
            <FieldDescription>Shown in the redeem email.</FieldDescription>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Grows with its text">
        <p className="mb-4 text-sm text-[var(--orbit-muted-foreground)]">
          With <code>autoResize</code> the box grows as you type, up to <code>maxRows</code> lines, then scrolls. It uses
          CSS <code>field-sizing</code> where the browser has it and measures the text where not.
        </p>
        <ComponentPreview code={`<Textarea autoResize maxRows={6} placeholder="Type a few lines" />`}>
          <Textarea autoResize maxRows={6} placeholder="Type a few lines" aria-label="Message" className="max-w-sm" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="States">
        <ComponentPreview
          code={`<Field invalid>
  <FieldLabel>Reason</FieldLabel>
  <Textarea defaultValue="no" />
  <FieldError>Write at least 10 characters.</FieldError>
</Field>
<Textarea disabled />
<Textarea variant="solid" />`}
        >
          <div className="grid w-full max-w-sm gap-4">
            <Field invalid>
              <FieldLabel>Reason</FieldLabel>
              <Textarea defaultValue="no" />
              <FieldError>Write at least 10 characters.</FieldError>
            </Field>
            <Textarea disabled placeholder="Disabled" aria-label="Disabled" />
            <Textarea variant="solid" placeholder="Solid" aria-label="Solid" />
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="textarea" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Textarea } from "@/components/glass-orbit/textarea"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "variant", type: '"glass" | "solid"', description: "default glass" },
          { name: "autoResize", type: "boolean", description: "grow with the text instead of scrolling" },
          { name: "maxRows", type: "number", description: "with autoResize, the most lines before it scrolls" },
          { name: "onValueChange", type: "(value: string) => void", description: "called with the new text" },
          { name: "rows, placeholder, value, …", type: "textarea attributes", description: "passed to the <textarea>" },
        ]}
      />
    </DocPage>
  );
}
