# Currency Input

A money field that groups thousands as you type (Rp 1.250.000) and keeps the value as a whole number, ready to save. The numeric keypad opens on phones.

Docs: https://orbit.bintangyoga.dev/docs/components/currency-input

- Add: `npx glass-orbit add currency-input`
- Import from: `@/components/glass-orbit/currency-input` (use the project's own components alias)
- Brings along: `utils`, `input`

Exports of `currency-input.tsx`:

- Components and helpers: `CurrencyInput`, `groupSeparator`, `formatCurrencyNumber`, `parseCurrencyInput`, `caretAfterDigits`

## Rupiah

```tsx
const [price, setPrice] = useState<number | null>(125000);

<Field>
  <FieldLabel>Price</FieldLabel>
  <CurrencyInput value={price} onValueChange={setPrice} />
  <FieldDescription>Saved as {price}</FieldDescription>
</Field>
```

Only digits count: a pasted "Rp 1.250.000" or "1,250,000" both become 1250000. The caret stays next to the digit you typed, and an empty field gives `null`, not 0.

## Other currencies

```tsx
<CurrencyInput locale="en-US" prefix="$" value={usd} onValueChange={setUsd} />
```

## Limits and forms

```tsx
<CurrencyInput name="price" min={1000} max={50000000} placeholder="0" />
// Typing past max stops at max; min is applied when the field loses focus.
// name adds a hidden input with the plain number, for a <form>.
```

## Format on its own

```
formatCurrencyNumber(1250000)            // "${formatCurrencyNumber(1250000)}"
formatCurrencyNumber(1250000, "en-US")   // "${formatCurrencyNumber(1250000, "en-US")}"
parseCurrencyInput("Rp 1.250.000")       // 1250000
```

## Installation

```bash
npx glass-orbit add currency-input
```

## Usage

```tsx
import { CurrencyInput } from "@/components/glass-orbit/currency-input"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `value / defaultValue` | `number \| null` | whole number; null is empty |
| `onValueChange` | `(value: number \| null) => void` | called with the plain number |
| `locale` | `string` | default "id-ID" (dot for thousands) |
| `prefix` | `ReactNode` | default "Rp"; null for none |
| `suffix` | `ReactNode` | after the number, e.g. /bulan |
| `min / max` | `number` | max stops typing; min applies on blur |
| `name` | `string` | adds a hidden input with the plain number |
| `size` | `"sm" \| "default" \| "lg"` | same sizes as Input |
| `wrapperClassName` | `string` | classes for the wrapper (className goes to the input) |
