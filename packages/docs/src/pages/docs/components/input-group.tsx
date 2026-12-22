import { useState } from "react";
import { Mail, ScanLine } from "lucide-react";
import {
  CopyField,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  PasswordField,
  SearchField,
} from "@registry/input-group";
import { Field, FieldDescription, FieldError, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function InputGroupPage() {
  const [query, setQuery] = useState("linen shirt");

  return (
    <DocPage
      usage={{
        use: ["A unit, prefix or icon that belongs to the value", "An action on the value: clear, show, copy, scan"],
        avoid: ["Money that needs grouping: use Currency Input", "A button that sends the form: put a Button next to the field"],
      }}
      accessibility={[
        "The parts sit in a role=\"group\". Name the input with a Field, or with aria-label.",
        "InputGroupText is added to the input's description, so \"kg\" is read after the label. Mark icons aria-hidden.",
        "A button after the input in the code comes after it in the tab order too, and shows its own focus ring. Give an icon button an aria-label.",
        "Show password is a toggle with aria-pressed, so its state is read out. Copy says \"Copied\" through a polite live region.",
      ]}
      title="Input Group"
      description="Text, icons and buttons inside one field, with a ready-made search, password and copy field. The group draws the border, fill and focus ring; the input inside is bare."
    >
      <DocSection title="Text and icons">
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Price</FieldLabel>
  <InputGroup>
    <InputGroupAddon align="start">
      <InputGroupText>Rp</InputGroupText>
    </InputGroupAddon>
    <InputGroupInput inputMode="numeric" defaultValue="1.250.000" />
  </InputGroup>
</Field>

<Field>
  <FieldLabel>Weight</FieldLabel>
  <InputGroup>
    <InputGroupInput inputMode="decimal" defaultValue="2.5" />
    <InputGroupAddon align="end">
      <InputGroupText>kg</InputGroupText>
    </InputGroupAddon>
  </InputGroup>
</Field>

<Field>
  <FieldLabel>Contact email</FieldLabel>
  <InputGroup>
    <InputGroupAddon align="start">
      <Mail aria-hidden />
    </InputGroupAddon>
    <InputGroupInput type="email" placeholder="you@example.com" />
  </InputGroup>
</Field>`}
        >
          <div className="grid w-full max-w-sm gap-5">
            <Field>
              <FieldLabel>Price</FieldLabel>
              <InputGroup>
                <InputGroupAddon align="start">
                  <InputGroupText>Rp</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput inputMode="numeric" defaultValue="1.250.000" />
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel>Weight</FieldLabel>
              <InputGroup>
                <InputGroupInput inputMode="decimal" defaultValue="2.5" />
                <InputGroupAddon align="end">
                  <InputGroupText>kg</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel>Contact email</FieldLabel>
              <InputGroup>
                <InputGroupAddon align="start">
                  <Mail aria-hidden />
                </InputGroupAddon>
                <InputGroupInput type="email" placeholder="you@example.com" />
              </InputGroup>
            </Field>
          </div>
        </ComponentPreview>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          A tap on the text or the icon focuses the input. The text is only shown, it is not part of the value.
        </p>
      </DocSection>

      <DocSection
        title="Search"
        description="A clear button shows while there is text. It and the Escape key empty the field, and the focus stays in the input."
      >
        <ComponentPreview
          code={`const [query, setQuery] = useState("linen shirt");

<Field>
  <FieldLabel>Search products</FieldLabel>
  <SearchField value={query} onValueChange={setQuery} placeholder="Search products" />
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Search products</FieldLabel>
            <SearchField value={query} onValueChange={setQuery} placeholder="Search products" />
          </Field>
        </ComponentPreview>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          Inside a dialog, the first Escape clears the text and the next one closes the dialog.
        </p>
      </DocSection>

      <DocSection
        title="Password"
        description="The button shows or hides the text and keeps the cursor where it was. The password hides again when the form is sent."
      >
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Password</FieldLabel>
  <PasswordField defaultValue="orbit-moon-42" />
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Password</FieldLabel>
            <PasswordField defaultValue="orbit-moon-42" />
          </Field>
        </ComponentPreview>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          It has <code>autoComplete="current-password"</code>. On a sign-up form pass{" "}
          <code>autoComplete="new-password"</code>, so password managers offer a new one.
        </p>
      </DocSection>

      <DocSection
        title="Copy"
        description="A read-only value. The button copies it and turns into a check for 2 seconds. Without clipboard access, such as on http, it selects the text."
      >
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Invite link</FieldLabel>
  <CopyField value="shop.example/i/7Q2K" />
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Invite link</FieldLabel>
            <CopyField value="shop.example/i/7Q2K" />
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Your own button"
        description="InputGroupButton takes an icon or a short word. On phones its touch area is 44px, also where it looks smaller."
      >
        <ComponentPreview
          code={`<InputGroup>
  <InputGroupInput aria-label="SKU" placeholder="SKU" />
  <InputGroupAddon align="end">
    <InputGroupButton aria-label="Scan a barcode" onClick={scan}>
      <ScanLine aria-hidden />
    </InputGroupButton>
  </InputGroupAddon>
</InputGroup>

<InputGroup>
  <InputGroupInput aria-label="Discount code" placeholder="Discount code" />
  <InputGroupAddon align="end">
    <InputGroupButton onClick={apply}>Apply</InputGroupButton>
  </InputGroupAddon>
</InputGroup>`}
        >
          <div className="grid w-full max-w-sm gap-3">
            <InputGroup>
              <InputGroupInput aria-label="SKU" placeholder="SKU" />
              <InputGroupAddon align="end">
                <InputGroupButton aria-label="Scan a barcode">
                  <ScanLine aria-hidden />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <InputGroup>
              <InputGroupInput aria-label="Discount code" placeholder="Discount code" />
              <InputGroupAddon align="end">
                <InputGroupButton>Apply</InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Error and disabled" description="Set them on the Field or on the group. The red border and the grey fill belong to the whole group, and disabled turns the inner buttons off too.">
        <ComponentPreview
          code={`<Field invalid>
  <FieldLabel>Weight</FieldLabel>
  <InputGroup>
    <InputGroupInput inputMode="decimal" defaultValue="250" />
    <InputGroupAddon align="end">
      <InputGroupText>kg</InputGroupText>
    </InputGroupAddon>
  </InputGroup>
  <FieldError>At most 50 kg.</FieldError>
</Field>

<Field disabled>
  <FieldLabel>Password</FieldLabel>
  <PasswordField defaultValue="orbit-moon-42" />
  <FieldDescription>Managed by your company.</FieldDescription>
</Field>`}
        >
          <div className="grid w-full max-w-sm gap-5">
            <Field invalid>
              <FieldLabel>Weight</FieldLabel>
              <InputGroup>
                <InputGroupInput inputMode="decimal" defaultValue="250" />
                <InputGroupAddon align="end">
                  <InputGroupText>kg</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldError>At most 50 kg.</FieldError>
            </Field>
            <Field disabled>
              <FieldLabel>Password</FieldLabel>
              <PasswordField defaultValue="orbit-moon-42" />
              <FieldDescription>Managed by your company.</FieldDescription>
            </Field>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Sizes, shape and glass">
        <ComponentPreview
          code={`<SearchField size="sm" aria-label="Small" defaultValue="linen shirt" />
<SearchField aria-label="Default" defaultValue="linen shirt" />
<SearchField size="lg" aria-label="Large" defaultValue="linen shirt" />
<SearchField shape="pill" aria-label="Pill" defaultValue="linen shirt" />
<SearchField glass={false} aria-label="Glass off" defaultValue="linen shirt" />`}
        >
          <div className="grid w-full max-w-sm gap-3">
            <SearchField size="sm" aria-label="Small" defaultValue="linen shirt" />
            <SearchField aria-label="Default" defaultValue="linen shirt" />
            <SearchField size="lg" aria-label="Large" defaultValue="linen shirt" />
            <SearchField shape="pill" aria-label="Pill" defaultValue="linen shirt" />
            <SearchField glass={false} aria-label="Glass off" defaultValue="linen shirt" />
          </div>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="input-group" />

      <DocSection title="Usage">
        <CodeBlock>{`import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  SearchField,
  PasswordField,
  CopyField,
} from "@/components/glass-orbit/input-group"`}</CodeBlock>
        <p className="text-sm text-[var(--orbit-muted-foreground)]">
          The ready-made fields are the parts in a few lines, in the same file. Copy one to change its icon, order or
          buttons.
        </p>
      </DocSection>

      <ApiReference
        props={[
          { name: "InputGroup size", type: '"sm" | "default" | "lg"', description: "same heights and text as Input: 36 / 44 / 56px on phones, 32 / 40 / 48px from 768px up" },
          { name: "InputGroup shape", type: '"rounded" | "pill"', description: "corner shape, for the inner buttons too. Without it, --orbit-shape (data-orbit-shape=\"pill\") decides" },
          { name: "InputGroup glass", type: "boolean", description: "default true; false gives the plain page color, as does data-orbit-glass=\"off\" on a parent" },
          { name: "InputGroup invalid / disabled", type: "boolean", description: "error look, or input and buttons off. A Field's own state does the same" },
          { name: "InputGroupAddon align", type: '"start" | "end"', description: "default start. Write a start addon before the input and an end one after it" },
          { name: "InputGroupText", type: "span props", description: "a unit, prefix or suffix, added to the input's description" },
          { name: "InputGroupButton", type: "button props", description: "type=\"button\" unless you change it; give an icon button an aria-label" },
          { name: "InputGroupInput", type: "Input props", description: "value, defaultValue, onValueChange, name and the rest, without variant, size and shape" },
          { name: "render", type: "ReactElement | function", description: "on every part: your own element in its place, such as a link for a button" },
          { name: "SearchField, PasswordField, CopyField", type: "InputGroup + InputGroupInput props", description: "className and style go to the group, inputClassName and ref to the input" },
          { name: "SearchField labels", type: "{ clear }", description: 'default "Clear"' },
          { name: "PasswordField labels", type: "{ show }", description: 'default "Show password"' },
          { name: "CopyField value", type: "string", description: "the text to show and copy" },
          { name: "CopyField onCopied", type: "(value: string) => void", description: "called after the text is on the clipboard" },
          { name: "CopyField labels", type: "{ copy, copied }", description: 'default "Copy" and "Copied"' },
        ]}
      />
    </DocPage>
  );
}
