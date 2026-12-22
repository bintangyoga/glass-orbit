import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@registry/field";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldUnit,
} from "@registry/number-field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@registry/table";
import { ComponentPreview } from "@/components/component-preview";
import { ApiReference, CodeBlock, DocPage, DocSection, InstallSection } from "@/components/doc-page";

function Guests() {
  const [guests, setGuests] = useState<number | null>(2);
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>Guests</FieldLabel>
      <NumberField value={guests} onValueChange={setGuests} min={1} max={10} />
      <FieldDescription>1 to 10 guests.</FieldDescription>
    </Field>
  );
}

const stock = [
  { item: "Oat milk, 1 L", quantity: 4, unit: "pcs", step: 1, max: 36 },
  { item: "Coffee beans", quantity: 2.5, unit: "kg", step: 0.5, max: 12 },
  { item: "Paper cups", quantity: 0, unit: "box", step: 1, max: 24 },
];

function Quantities() {
  return (
    <Table layout="stack" containerClassName="w-full">
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead>Quantity</TableHead>
          <TableHead>In stock</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {stock.map((row) => (
          <TableRow key={row.item}>
            <TableCell label="Item">{row.item}</TableCell>
            <TableCell label="Quantity">
              <NumberField
                size="sm"
                aria-label={`Quantity of ${row.item}`}
                labels={{ decrease: `Less ${row.item}`, increase: `More ${row.item}` }}
                defaultValue={row.quantity}
                step={row.step}
                min={0}
                max={row.max}
                unit={row.unit}
              />
            </TableCell>
            <TableCell label="In stock" className="tabular-nums">{row.max}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function Limits() {
  const [amount, setAmount] = useState<number | null>(48);
  return (
    <FieldGroup className="w-full max-w-xs">
      <Field>
        <FieldLabel>Pulled back to 36</FieldLabel>
        <NumberField defaultValue={36} min={1} max={36} unit="pcs" />
        <FieldDescription>36 in stock.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Kept as typed</FieldLabel>
        <NumberField allowOutOfRange value={amount} onValueChange={setAmount} min={1} max={36} unit="pcs" />
        {amount !== null && amount > 36 ? <FieldError>Only 36 in stock</FieldError> : <FieldDescription>36 in stock.</FieldDescription>}
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <NumberField defaultValue={12} unit="pcs" />
      </Field>
    </FieldGroup>
  );
}

export default function NumberFieldPage() {
  return (
    <DocPage
      title="Number Field"
      description="A number with a minus and a plus button, and room for a unit: quantities, weights, percentages. On phones the buttons are 44px and the number keyboard opens."
      usage={{
        use: ["Quantities that change by a few steps", "Weights, sizes and percentages with a unit", "A quantity in a table row, with size=\"sm\""],
        avoid: ["Money: use Currency Input", "Numbers that are not amounts, such as a phone number or a code: use Input or OTP Field"],
      }}
      accessibility={[
        "Up and Down change the number by one step, Shift with them by largeStep, Alt by smallStep. Home and End go to min and max.",
        "The buttons are named \"Decrease\" and \"Increase\" and are left out of the Tab order, since the arrow keys do the same.",
        "The unit is read as the input's description.",
        "Say a limit in a hint: a faded button alone does not explain it.",
        "On touch the buttons do not move focus into the input, so the keyboard stays closed.",
      ]}
    >
      <DocSection title="Default">
        <ComponentPreview
          code={`const [guests, setGuests] = useState<number | null>(2);

<Field>
  <FieldLabel>Guests</FieldLabel>
  <NumberField value={guests} onValueChange={setGuests} min={1} max={10} />
  <FieldDescription>1 to 10 guests.</FieldDescription>
</Field>`}
        >
          <Guests />
        </ComponentPreview>
        <p className="mt-4 text-sm text-[var(--orbit-muted-foreground)]">
          A press is one step and holding a button repeats. An empty field gives <code>null</code>, not 0.
        </p>
      </DocSection>

      <DocSection title="Unit and step" description="Steps with decimals open a keyboard with a decimal key on phones.">
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Package weight</FieldLabel>
  <NumberField defaultValue={2.5} step={0.5} min={0} unit="kg" />
  <FieldDescription>Steps of 0.5 kg.</FieldDescription>
</Field>
<Field>
  <FieldLabel>Discount</FieldLabel>
  <NumberField defaultValue={15} step={5} min={0} max={100} unit="%" />
</Field>`}
        >
          <FieldGroup className="w-full max-w-xs">
            <Field>
              <FieldLabel>Package weight</FieldLabel>
              <NumberField defaultValue={2.5} step={0.5} min={0} unit="kg" />
              <FieldDescription>Steps of 0.5 kg.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Discount</FieldLabel>
              <NumberField defaultValue={15} step={5} min={0} max={100} unit="%" />
            </Field>
          </FieldGroup>
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Compact, in a table"
        description="size=&quot;sm&quot; is 32px high with 28px buttons from 768px up, and only as wide as its number needs. On phones it stays 44px. Name the item in the labels, so the rows can be told apart."
      >
        <ComponentPreview
          code={`<TableCell label="Quantity">
  <NumberField
    size="sm"
    aria-label={\`Quantity of \${row.item}\`}
    labels={{ decrease: \`Less \${row.item}\`, increase: \`More \${row.item}\` }}
    defaultValue={row.quantity}
    step={row.step}
    min={0}
    max={row.max}
    unit={row.unit}
  />
</TableCell>`}
        >
          <Quantities />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Limits"
        description="At min or max that button is off, and a typed number is pulled back when the field loses focus. To show an error instead, pass allowOutOfRange: the number stays as typed and the field turns invalid. The message is yours to write."
      >
        <ComponentPreview
          code={`<Field>
  <FieldLabel>Pulled back to 36</FieldLabel>
  <NumberField defaultValue={36} min={1} max={36} unit="pcs" />
  <FieldDescription>36 in stock.</FieldDescription>
</Field>

<Field>
  <FieldLabel>Kept as typed</FieldLabel>
  <NumberField allowOutOfRange value={amount} onValueChange={setAmount} min={1} max={36} unit="pcs" />
  {amount !== null && amount > 36 ? (
    <FieldError>Only 36 in stock</FieldError>
  ) : (
    <FieldDescription>36 in stock.</FieldDescription>
  )}
</Field>

<Field disabled>
  <FieldLabel>Disabled</FieldLabel>
  <NumberField defaultValue={12} unit="pcs" />
</Field>`}
        >
          <Limits />
        </ComponentPreview>
      </DocSection>

      <DocSection
        title="Languages and forms"
        description="locale decides how the number is written and read. In id-ID a comma starts the decimals and a dot only groups thousands, so 2,5 is 2.5 and 1.250 is 1250. Without a locale it is the browser's. name posts the plain number, and a form reset brings defaultValue back."
      >
        <ComponentPreview
          code={`<NumberField locale="id-ID" name="weight" defaultValue={1250.5} step={0.5} min={0} unit="kg" aria-label="Berat" />
// posts weight=1250.5`}
        >
          <NumberField
            className="max-w-xs"
            locale="id-ID"
            name="weight"
            defaultValue={1250.5}
            step={0.5}
            min={0}
            unit="kg"
            aria-label="Berat"
          />
        </ComponentPreview>
      </DocSection>

      <DocSection title="Your own parts" description="Put the parts together yourself to change an icon or leave one out. glass={false} gives a solid field.">
        <ComponentPreview
          code={`<NumberField glass={false} defaultValue={2.5} step={0.5} aria-label="Weight">
  <NumberFieldDecrement />
  <NumberFieldInput />
  <NumberFieldUnit>kg</NumberFieldUnit>
  <NumberFieldIncrement />
</NumberField>`}
        >
          <NumberField className="max-w-xs" glass={false} defaultValue={2.5} step={0.5} aria-label="Weight">
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldUnit>kg</NumberFieldUnit>
            <NumberFieldIncrement />
          </NumberField>
        </ComponentPreview>
      </DocSection>

      <InstallSection name="number-field" />

      <DocSection title="Usage">
        <CodeBlock>{`import { NumberField } from "@/components/glass-orbit/number-field"`}</CodeBlock>
      </DocSection>

      <ApiReference
        props={[
          { name: "value / defaultValue", type: "number | null / number", description: "null is empty" },
          { name: "onValueChange", type: "(value: number | null, details) => void", description: "called while typing and on every step" },
          { name: "onValueCommitted", type: "(value: number | null, details) => void", description: "called when the change is final: on blur, a key step or the release of a button" },
          { name: "min / max", type: "number", description: "turn the button off there and pull a typed number back on blur" },
          { name: "allowOutOfRange", type: "boolean", description: "keeps a typed number outside min and max and marks the field invalid" },
          { name: "step", type: 'number | "any"', description: "one press or arrow key, default 1" },
          { name: "largeStep / smallStep", type: "number", description: "with Shift (default 10) and with Alt (default 1, or 0.1 when step or format has decimals)" },
          { name: "unit", type: "ReactNode", description: 'text after the number, such as "kg", "pcs" or "%"' },
          { name: "locale / format", type: "string / Intl.NumberFormatOptions", description: "how the number is written and read" },
          { name: "allowWheelScrub", type: "boolean", description: "the mouse wheel changes the number while the field has focus" },
          { name: "name / required / disabled / readOnly", type: "string / boolean", description: "name posts the plain number; a disabled Field does the same as disabled" },
          { name: "size", type: '"sm" | "default" | "lg"', description: "32, 40 and 48px from 768px up; 44, 44 and 56px on phones" },
          { name: "shape", type: '"rounded" | "pill"', description: "corner shape; without it, data-orbit-shape decides" },
          { name: "glass", type: "boolean", description: "false gives a solid field" },
          { name: "labels", type: "Partial<NumberFieldLabels>", description: "decrease, increase, roleDescription" },
          { name: "NumberFieldDecrement / NumberFieldIncrement", type: "parts", description: "the buttons; children replace the icon" },
          { name: "NumberFieldInput / NumberFieldUnit", type: "parts", description: "the number and its unit; a ref on NumberFieldInput gives the input" },
        ]}
      />
    </DocPage>
  );
}
