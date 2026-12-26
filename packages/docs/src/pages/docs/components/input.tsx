import { Input } from "@registry/input";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function InputPage() {
  return (
    <DocPage
      usage={{ use: ["Short single-line text, email, search or a number", "Text that needs a label and an error message (with Field)"], avoid: ["Text, an icon or a button inside the field: use Input Group", "Long text: use Textarea", "Choosing from a list: use Select or Combobox"] }}
      accessibility={["Pair every input with a visible label (Field does this for you).", "Text is 16px or more on phones, so iOS does not zoom when the field gets focus.", "Errors are linked to the field with aria-describedby when you use Field."]}
      title="Input"
      description="A glass text field. 44px tall with 17px text on phones, so iOS Safari doesn't zoom in when you tap it."
    >
      <DocSection title="Default">
        <ComponentPreview code={`<Input type="email" placeholder="you@example.com" />`}>
          <Input type="email" placeholder="you@example.com" className="max-w-sm" aria-label="Email" />
        </ComponentPreview>
      </DocSection>

      <DocSection title="With a label">
        <ComponentPreview
          code={`<label className="grid gap-1.5 text-sm font-medium">
  Name
  <Input placeholder="Your name" />
</label>`}
        >
          <label className="grid w-full max-w-sm gap-1.5 text-sm font-medium">
            Name
            <Input placeholder="Your name" />
          </label>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="States"
        description={
          <>
            A grey field with muted text is disabled, and the same grey with normal text is read-only. A field you can
            type in is near white, or a little lighter than the page in dark mode, with a darker border on hover. The
            colors are{" "}
            <a href="/docs/theming#fields" className="text-[var(--orbit-foreground)] underline underline-offset-4">
              optional theme variables
            </a>
            .
          </>
        }
      >
        <ComponentPreview
          code={`<Input aria-invalid="true" defaultValue="not-an-email" />
<Input disabled placeholder="Disabled" />
<Input readOnly defaultValue="Read-only" />
<Input variant="solid" placeholder="Solid" />`}
        >
          <div className="grid w-full max-w-sm gap-3">
            <Input aria-invalid="true" defaultValue="not-an-email" aria-label="Email with error" />
            <Input disabled placeholder="Disabled" aria-label="Disabled" />
            <Input readOnly defaultValue="Read-only" aria-label="Read-only" />
            <Input variant="solid" placeholder="Solid" aria-label="Solid" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Shape" description={<><code>pill</code> makes the field fully round. The default follows <code>--orbit-radius</code>.</>}>
        <ComponentPreview code={`<Input shape="pill" placeholder="you@example.com" />`}>
          <div className="grid w-full max-w-sm gap-3">
            <Input placeholder="Rounded" aria-label="Rounded" />
            <Input shape="pill" placeholder="Pill" aria-label="Pill" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sizes">
        <ComponentPreview code={`<Input size="sm" />  <Input />  <Input size="lg" />`}>
          <div className="grid w-full max-w-sm gap-3">
            <Input size="sm" placeholder="Small" aria-label="Small" />
            <Input placeholder="Default" aria-label="Default" />
            <Input size="lg" placeholder="Large" aria-label="Large" />
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="input" />

      <DocSection title="Usage">
        <CodeBlock>{`import { Input } from "@/components/glass-orbit/input"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "shape", type: '"rounded" | "pill"', description: "corner shape; rounded follows --orbit-radius, pill is fully round. Without it, --orbit-shape (data-orbit-shape=\"pill\") decides" },
          { name: "variant", type: '"glass" | "solid"', description: "default glass; solid takes the page color" },
          { name: "size", type: '"sm" | "default" | "lg"', description: "36 / 44 / 56px tall on phones, 32 / 40 / 48px from 768px up. Phone text stays 16px or more to avoid zoom" },
          { name: "aria-invalid", type: "boolean", description: "shows the error style" },
          { name: "readOnly", type: "boolean", description: "grey, but the text can still be selected, copied and sent with a form" },
        ]}
      />
    </DocPage>
  );
}
