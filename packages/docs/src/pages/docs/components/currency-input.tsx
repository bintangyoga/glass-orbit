import { useState } from "react";
import { CurrencyInput, formatCurrencyNumber } from "@registry/currency-input";
import { Field, FieldDescription, FieldLabel } from "@registry/field";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

export default function CurrencyInputPage() {
  const [price, setPrice] = useState<number | null>(125000);
  const [usd, setUsd] = useState<number | null>(1999);

  return (
    <DocPage
      usage={{ use: ["Money amounts that need grouping and a symbol", "Amounts typed on a phone number pad"], avoid: ["Plain numbers: use Input", "Very large or exact values you must validate on the server"] }}
      accessibility={["It is a text input with inputmode set, so phones show a number pad.", "The value is announced as typed; use Field for the label.", "Text is 16px so iOS does not zoom."]}
      title="Currency Input"
      description="A money field that groups thousands as you type (Rp 1.250.000) and keeps the value as a whole number, ready to save. The numeric keypad opens on phones."
    >
      <DocSection title="Rupiah">
        <ComponentPreview
          code={`const [price, setPrice] = useState<number | null>(125000);

<Field>
  <FieldLabel>Price</FieldLabel>
  <CurrencyInput value={price} onValueChange={setPrice} />
  <FieldDescription>Saved as {price}</FieldDescription>
</Field>`}
        >
          <Field className="w-full max-w-xs">
            <FieldLabel>Price</FieldLabel>
            <CurrencyInput value={price} onValueChange={setPrice} />
            <FieldDescription>Saved as {price === null ? "null" : price}</FieldDescription>
          </Field>
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          While typing, only whole digits count. The decimal mark of the locale (a comma for id-ID, a dot for en-US)
          starts the decimals: they show while people type, are not saved, and go when the field loses focus, so
          "12,50" is 12 and never 1250. A pasted "Rp 1.250.000,00" or "1,250,000.00" becomes 1250000: exactly 3
          digits after a single kind of separator are thousands ("1.250" is 1250), anything else after the last one is
          decimals and is dropped ("1.25" and "1,5" are 1). The caret stays next to the digit you typed, and an empty
          field gives <code>null</code>, not 0.
        </p>
      </DocSection>

      <DocSection title="Other currencies">
        <ComponentPreview
          code={`<CurrencyInput locale="en-US" prefix="$" value={usd} onValueChange={setUsd} />`}
        >
          <div className="w-full max-w-xs">
            <CurrencyInput locale="en-US" prefix="$" aria-label="Amount in dollars" value={usd} onValueChange={setUsd} />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Unit: currency, prefix and suffix"
        description={
          <>
            Pass a <code>currency</code> code and the symbol is added for you, before the number or after it. Or write
            the unit yourself with <code>prefix</code> and <code>suffix</code>: any text works, and the field makes room
            for it.
          </>
        }
      >
        <ComponentPreview
          code={`<CurrencyInput locale="en-US" currency="USD" />                         // $ 1,999
<CurrencyInput locale="en-US" currency="EUR" currencyPlacement="suffix" />   // 1,999 €
<CurrencyInput currency="IDR" currencyDisplay="code" />                      // IDR 125.000
<CurrencyInput prefix="US$" suffix="/month" locale="en-US" />`}
        >
          <div className="flex w-full max-w-xs flex-col gap-3">
            <CurrencyInput locale="en-US" currency="USD" aria-label="Dollars" defaultValue={1999} />
            <CurrencyInput locale="en-US" currency="EUR" currencyPlacement="suffix" aria-label="Euro" defaultValue={1999} />
            <CurrencyInput currency="IDR" currencyDisplay="code" aria-label="Rupiah code" defaultValue={125000} />
            <CurrencyInput locale="en-US" prefix="US$" suffix="/month" aria-label="Per month" defaultValue={49} />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Limits and forms">
        <ComponentPreview
          code={`<CurrencyInput name="price" min={1000} max={50000000} placeholder="0" />
// Typing past max stops at max; min is applied when the field loses focus.
// name adds a hidden input with the plain number, for a <form>.`}
        >
          <div className="w-full max-w-xs">
            <CurrencyInput aria-label="Price" name="price" min={1000} max={50000000} placeholder="0" />
          </div>
        </ComponentPreview>
      </DocSection>

      <DocSection title="Format on its own">
        <CodeBlock>{`formatCurrencyNumber(1250000)            // "${formatCurrencyNumber(1250000)}"
formatCurrencyNumber(1250000, "en-US")   // "${formatCurrencyNumber(1250000, "en-US")}"
parseCurrencyInput("Rp 1.250.000,00")    // 1250000`}</CodeBlock>
      </DocSection>

      <InstallSection name="currency-input" />

      <DocSection title="Usage">
        <CodeBlock>{`import { CurrencyInput } from "@/components/glass-orbit/currency-input"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "currency", type: "string", description: 'a code such as "IDR", "USD" or "EUR": shows its symbol as the unit; prefix and suffix win over it' },
          { name: "currencyPlacement", type: '"prefix" | "suffix"', description: "where the currency unit goes, default prefix" },
          { name: "currencyDisplay", type: '"symbol" | "code"', description: "Rp / $ / € or IDR / USD / EUR, default symbol" },
          { name: "shape", type: '"rounded" | "pill"', description: "corner shape; rounded follows --orbit-radius, pill is fully round. Without it, --orbit-shape (data-orbit-shape=\"pill\") decides" },
          { name: "value / defaultValue", type: "number | null", description: "whole number; null is empty" },
          { name: "onValueChange", type: "(value: number | null) => void", description: "called with the plain number" },
          { name: "locale", type: "string", description: 'default "id-ID" (dot for thousands)' },
          { name: "prefix", type: "ReactNode", description: 'default "Rp"; null for none' },
          { name: "suffix", type: "ReactNode", description: "after the number, e.g. /bulan" },
          { name: "min / max", type: "number", description: "max stops typing; min applies on blur" },
          { name: "name", type: "string", description: "adds a hidden input with the plain number" },
          { name: "size", type: '"sm" | "default" | "lg"', description: "same sizes as Input" },
          { name: "wrapperClassName", type: "string", description: "classes for the wrapper (className goes to the input)" },
        ]}
      />
    </DocPage>
  );
}
