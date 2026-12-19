import * as React from "react";
import { OTPField } from "@registry/otp-field";
import { Field, FieldDescription, FieldError, FieldLabel } from "@registry/field";
import { Button } from "@registry/button";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function VerifyDemo() {
  const [code, setCode] = React.useState("");
  const [result, setResult] = React.useState<"idle" | "ok" | "bad">("idle");
  const check = (value: string) => setResult(value === "482917" ? "ok" : "bad");
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        check(code);
      }}
    >
      <Field invalid={result === "bad"}>
        <FieldLabel>Code</FieldLabel>
        <OTPField
          value={code}
          onValueChange={(value) => {
            setCode(value);
            setResult("idle");
          }}
          onValueComplete={check}
        />
        {result === "bad" ? (
          <FieldError>That code is not right. Try again.</FieldError>
        ) : (
          <FieldDescription>
            {result === "ok" ? "Verified." : "Enter the 6-digit code from your authenticator app. Try 482917."}
          </FieldDescription>
        )}
      </Field>
      <Button type="submit" disabled={code.length < 6}>
        Verify
      </Button>
    </form>
  );
}

export default function OTPFieldPage() {
  return (
    <DocPage
      usage={{
        use: ["A one-time code for sign-in or two-step verification", "A short PIN or invite code of fixed length"],
        avoid: ["A password or anything of varying length: use Input", "A number someone will edit, such as a quantity: use Input"],
      }}
      accessibility={[
        "The Field's label names the code; boxes 2 and up are read as \"Character 2 of 6\" and so on.",
        'The first box has autocomplete="one-time-code", so SMS autofill and password managers fill every box.',
        "Backspace goes back a box, the arrow keys move between boxes, and Tab leaves the field.",
        "Boxes are 52px tall with 20px text on phones, so they are easy to tap and iOS does not zoom.",
      ]}
      title="OTP Field"
      description="One box per character for sign-in and two-step verification codes. Typing moves to the next box; a pasted or autofilled code fills them all. Built on Base UI OTP Field."
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`<Field invalid={wrong}>
  <FieldLabel>Code</FieldLabel>
  <OTPField value={code} onValueChange={setCode} onValueComplete={verify} />
  <FieldError>That code is not right. Try again.</FieldError>
</Field>`}
        >
          <VerifyDemo />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          Paste 482917 into any box: every box fills and the code is checked. Narrower than 768px, the boxes share the
          width and grow to 52px tall.
        </p>
      </DocSection>

      <DocSection title="Grouped">
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Code</FieldLabel>
  <OTPField groupSize={3} />
</Field>`}
        >
          <Field className="w-full max-w-sm">
            <FieldLabel>Code</FieldLabel>
            <OTPField groupSize={3} defaultValue="482917" />
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Error">
        <ComponentPreview
          code={`<Field invalid>
  <FieldLabel>Code</FieldLabel>
  <OTPField defaultValue="482917" />
  <FieldError>That code is not right. Check the time on your phone and try again.</FieldError>
</Field>`}
        >
          <Field invalid className="w-full max-w-sm">
            <FieldLabel>Code</FieldLabel>
            <OTPField defaultValue="482917" />
            <FieldError>That code is not right. Check the time on your phone and try again.</FieldError>
          </Field>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Four digits, disabled and glass off">
        <ComponentPreview
          code={`<OTPField length={4} />
<OTPField disabled />
<OTPField glass={false} />`}
        >
          <div className="flex w-full max-w-sm flex-col gap-4">
            <Field>
              <FieldLabel>PIN</FieldLabel>
              <OTPField length={4} />
            </Field>
            <Field disabled>
              <FieldLabel>Code (disabled)</FieldLabel>
              <OTPField disabled />
            </Field>
            <Field>
              <FieldLabel>Code (glass off)</FieldLabel>
              <OTPField glass={false} defaultValue="482917" />
            </Field>
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Letters and numbers">
        <CodeBlock>{`<OTPField length={8} validationType="alphanumeric" normalizeValue={(v) => v.toUpperCase()} />`}</CodeBlock>
      </DocSection>

      <InstallSection name="otp-field" />

      <DocSection title="Usage">
        <CodeBlock>{`import { OTPField } from "@/components/glass-orbit/otp-field"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "length", type: "number", description: "number of boxes; default 6" },
          { name: "groupSize", type: "number", description: "a dash after every n boxes, such as 3" },
          { name: "value / defaultValue", type: "string", description: "the code, controlled or not" },
          { name: "onValueChange", type: "(value) => void", description: "every change, including paste and autofill" },
          { name: "onValueComplete", type: "(value) => void", description: "when every box is filled" },
          { name: "validationType", type: '"numeric" | "alpha" | "alphanumeric" | "none"', description: 'default "numeric" (number pad on phones)' },
          { name: "autoSubmit", type: "boolean", description: "submit the form when the code is complete" },
          { name: "mask", type: "boolean", description: "hide the characters, like a password" },
          { name: "name", type: "string", description: "sends the code with the form" },
          { name: "disabled", type: "boolean", description: "the field cannot be used" },
          { name: "glass", type: "boolean", description: "false gives opaque boxes" },
          { name: "slotLabel", type: "(index, length) => string", description: 'names boxes 2 and up; default "Character 2 of 6"' },
        ]}
      />
    </DocPage>
  );
}
