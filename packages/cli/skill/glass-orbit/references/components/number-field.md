# Number Field

A number with a minus and a plus button, and room for a unit: quantities, weights, percentages. On phones the buttons are 44px and the number keyboard opens.

Docs: https://orbit.bintangyoga.dev/docs/components/number-field

- Add: `npx glass-orbit add number-field`
- Import from: `@/components/glass-orbit/number-field` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `number-field.tsx`:

- Components and helpers: `NumberField`, `NumberFieldDecrement`, `NumberFieldInput`, `NumberFieldUnit`, `NumberFieldIncrement`, `hasDecimals`

## Default

```tsx
const [guests, setGuests] = useState<number | null>(2);

<Field>
  <FieldLabel>Guests</FieldLabel>
  <NumberField value={guests} onValueChange={setGuests} min={1} max={10} />
  <FieldDescription>1 to 10 guests.</FieldDescription>
</Field>
```

A press is one step and holding a button repeats. An empty field gives `null`, not 0.

## Unit and step

Steps with decimals open a keyboard with a decimal key on phones.

```tsx
<Field>
  <FieldLabel>Package weight</FieldLabel>
  <NumberField defaultValue={2.5} step={0.5} min={0} unit="kg" />
  <FieldDescription>Steps of 0.5 kg.</FieldDescription>
</Field>
<Field>
  <FieldLabel>Discount</FieldLabel>
  <NumberField defaultValue={15} step={5} min={0} max={100} unit="%" />
</Field>
```

## Compact, in a table

size="sm" is 32px high with 28px buttons from 768px up, and only as wide as its number needs. On phones it stays 44px. Name the item in the labels, so the rows can be told apart.

```tsx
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
```

## Limits

At min or max that button is off, and a typed number is pulled back when the field loses focus. To show an error instead, pass allowOutOfRange: the number stays as typed and the field turns invalid. The message is yours to write.

```tsx
<Field>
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
</Field>
```

## Languages and forms

locale decides how the number is written and read. In id-ID a comma starts the decimals and a dot only groups thousands, so 2,5 is 2.5 and 1.250 is 1250. Without a locale it is the browser's. name posts the plain number, and a form reset brings defaultValue back.

```tsx
<NumberField locale="id-ID" name="weight" defaultValue={1250.5} step={0.5} min={0} unit="kg" aria-label="Berat" />
// posts weight=1250.5
```

## Your own parts

Put the parts together yourself to change an icon or leave one out. glass={false} gives a solid field.

```tsx
<NumberField glass={false} defaultValue={2.5} step={0.5} aria-label="Weight">
  <NumberFieldDecrement />
  <NumberFieldInput />
  <NumberFieldUnit>kg</NumberFieldUnit>
  <NumberFieldIncrement />
</NumberField>
```

## Installation

```bash
npx glass-orbit add number-field
```

## Usage

```tsx
import { NumberField } from "@/components/glass-orbit/number-field"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value / defaultValue` | `number \| null / number` | null is empty |
| `onValueChange` | `(value: number \| null, details) => void` | called while typing and on every step |
| `onValueCommitted` | `(value: number \| null, details) => void` | called when the change is final: on blur, a key step or the release of a button |
| `min / max` | `number` | turn the button off there and pull a typed number back on blur |
| `allowOutOfRange` | `boolean` | keeps a typed number outside min and max and marks the field invalid |
| `step` | `number \| "any"` | one press or arrow key, default 1 |
| `largeStep / smallStep` | `number` | with Shift (default 10) and with Alt (default 1, or 0.1 when step or format has decimals) |
| `unit` | `ReactNode` | text after the number, such as "kg", "pcs" or "%" |
| `locale / format` | `string / Intl.NumberFormatOptions` | how the number is written and read |
| `allowWheelScrub` | `boolean` | the mouse wheel changes the number while the field has focus |
| `name / required / disabled / readOnly` | `string / boolean` | name posts the plain number; a disabled Field does the same as disabled |
| `size` | `"sm" \| "default" \| "lg"` | 32, 40 and 48px from 768px up; 44, 44 and 56px on phones |
| `shape` | `"rounded" \| "pill"` | corner shape; without it, data-orbit-shape decides |
| `glass` | `boolean` | false gives a solid field |
| `labels` | `Partial<NumberFieldLabels>` | decrease, increase, roleDescription |
| `NumberFieldDecrement / NumberFieldIncrement` | `parts` | the buttons; children replace the icon |
| `NumberFieldInput / NumberFieldUnit` | `parts` | the number and its unit; a ref on NumberFieldInput gives the input |
