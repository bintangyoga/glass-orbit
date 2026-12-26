# Currency Input

A money field that groups thousands as you type (Rp 1.250.000) and keeps the value as a whole number, ready to save. The numeric keypad opens on phones.

Docs: https://orbit.bintangyoga.dev/docs/components/currency-input

- Add: `npx glass-orbit add currency-input`
- Import from: `@/components/glass-orbit/currency-input` (use the project's own components alias)
- Brings along: `utils`, `input`

Exports of `currency-input.tsx`:

- Components and helpers: `CurrencyInput`, `groupSeparator`, `formatCurrencyNumber`, `parseCurrencyInput`, `readCurrencyEdit`, `decimalMarks`, `splitDecimals`, `caretAfterDigits`, `currencyLabel`

## Rupiah

```tsx
const [price, setPrice] = useState<number | null>(125000);

<Field>
  <FieldLabel>Price</FieldLabel>
  <CurrencyInput value={price} onValueChange={setPrice} />
  <FieldDescription>Saved as {price}</FieldDescription>
</Field>
```

While typing, only whole digits count. The decimal mark of the locale (a comma for id-ID, a dot for en-US) starts the decimals: they show while people type, are not saved, and go when the field loses focus, so "12,50" is 12 and never 1250. A pasted "Rp 1.250.000,00" or "1,250,000.00" becomes 1250000: exactly 3 digits after a single kind of separator are thousands ("1.250" is 1250), anything else after the last one is decimals and is dropped ("1.25" and "1,5" are 1). The caret stays next to the digit you typed, and an empty field gives `null`, not 0.

## Other currencies

```tsx
<CurrencyInput locale="en-US" prefix="$" value={usd} onValueChange={setUsd} />
```

## Unit: currency, prefix and suffix

Pass a `currency` code and the symbol is added for you, before the number or after it. Or write the unit yourself with `prefix` and `suffix`: any text works, and the field makes room for it.

```tsx
<CurrencyInput locale="en-US" currency="USD" />                         // $ 1,999
<CurrencyInput locale="en-US" currency="EUR" currencyPlacement="suffix" />   // 1,999 €
<CurrencyInput currency="IDR" currencyDisplay="code" />                      // IDR 125.000
<CurrencyInput prefix="US$" suffix="/month" locale="en-US" />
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
parseCurrencyInput("Rp 1.250.000,00")    // 1250000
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
| `currency` | `string` | a code such as "IDR", "USD" or "EUR": shows its symbol as the unit; prefix and suffix win over it |
| `currencyPlacement` | `"prefix" \| "suffix"` | where the currency unit goes, default prefix |
| `currencyDisplay` | `"symbol" \| "code"` | Rp / $ / € or IDR / USD / EUR, default symbol |
| `shape` | `"rounded" \| "pill"` | corner shape; rounded follows --orbit-radius, pill is fully round. Without it, --orbit-shape (data-orbit-shape="pill") decides |
| `value / defaultValue` | `number \| null` | whole number; null is empty |
| `onValueChange` | `(value: number \| null) => void` | called with the plain number |
| `locale` | `string` | default "id-ID" (dot for thousands) |
| `prefix` | `ReactNode` | default "Rp"; null for none |
| `suffix` | `ReactNode` | after the number, e.g. /bulan |
| `min / max` | `number` | max stops typing; min applies on blur |
| `name` | `string` | adds a hidden input with the plain number |
| `size` | `"sm" \| "default" \| "lg"` | same sizes as Input |
| `wrapperClassName` | `string` | classes for the wrapper (className goes to the input) |
