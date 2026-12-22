# Input Group

Text, icons and buttons inside one field, with a ready-made search, password and copy field. The group draws the border, fill and focus ring; the input inside is bare.

Docs: https://orbit.bintangyoga.dev/docs/components/input-group

- Add: `npx glass-orbit add input-group`
- Import from: `@/components/glass-orbit/input-group` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `input-group.tsx`:

- Components and helpers: `InputGroup`, `InputGroupAddon`, `InputGroupText`, `InputGroupButton`, `InputGroupInput`, `SearchField`, `PasswordField`, `CopyField`, `inputGroupVariants`

## Text and icons

```tsx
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
```

A tap on the text or the icon focuses the input. The text is only shown, it is not part of the value.

## Search

A clear button shows while there is text. It and the Escape key empty the field, and the focus stays in the input.

```tsx
const [query, setQuery] = useState("linen shirt");

<Field>
  <FieldLabel>Search products</FieldLabel>
  <SearchField value={query} onValueChange={setQuery} placeholder="Search products" />
</Field>
```

Inside a dialog, the first Escape clears the text and the next one closes the dialog.

## Password

The button shows or hides the text and keeps the cursor where it was. The password hides again when the form is sent.

```tsx
<Field>
  <FieldLabel>Password</FieldLabel>
  <PasswordField defaultValue="orbit-moon-42" />
</Field>
```

It has `autoComplete="current-password"`. On a sign-up form pass `autoComplete="new-password"`, so password managers offer a new one.

## Copy

A read-only value. The button copies it and turns into a check for 2 seconds. Without clipboard access, such as on http, it selects the text.

```tsx
<Field>
  <FieldLabel>Invite link</FieldLabel>
  <CopyField value="shop.example/i/7Q2K" />
</Field>
```

## Your own button

InputGroupButton takes an icon or a short word. On phones its touch area is 44px, also where it looks smaller.

```tsx
<InputGroup>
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
</InputGroup>
```

## Error and disabled

Set them on the Field or on the group. The red border and the grey fill belong to the whole group, and disabled turns the inner buttons off too.

```tsx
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
```

## Sizes, shape and glass

```tsx
<SearchField size="sm" aria-label="Small" defaultValue="linen shirt" />
<SearchField aria-label="Default" defaultValue="linen shirt" />
<SearchField size="lg" aria-label="Large" defaultValue="linen shirt" />
<SearchField shape="pill" aria-label="Pill" defaultValue="linen shirt" />
<SearchField glass={false} aria-label="Glass off" defaultValue="linen shirt" />
```

## Installation

```bash
npx glass-orbit add input-group
```

## Usage

```tsx
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  SearchField,
  PasswordField,
  CopyField,
} from "@/components/glass-orbit/input-group"
```

The ready-made fields are the parts in a few lines, in the same file. Copy one to change its icon, order or buttons.

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `InputGroup size` | `"sm" \| "default" \| "lg"` | same heights and text as Input: 36 / 44 / 56px on phones, 32 / 40 / 48px from 768px up |
| `InputGroup shape` | `"rounded" \| "pill"` | corner shape, for the inner buttons too. Without it, --orbit-shape (data-orbit-shape="pill") decides |
| `InputGroup glass` | `boolean` | default true; false gives the plain page color, as does data-orbit-glass="off" on a parent |
| `InputGroup invalid / disabled` | `boolean` | error look, or input and buttons off. A Field's own state does the same |
| `InputGroupAddon align` | `"start" \| "end"` | default start. Write a start addon before the input and an end one after it |
| `InputGroupText` | `span props` | a unit, prefix or suffix, added to the input's description |
| `InputGroupButton` | `button props` | type="button" unless you change it; give an icon button an aria-label |
| `InputGroupInput` | `Input props` | value, defaultValue, onValueChange, name and the rest, without variant, size and shape |
| `render` | `ReactElement \| function` | on every part: your own element in its place, such as a link for a button |
| `SearchField, PasswordField, CopyField` | `InputGroup + InputGroupInput props` | className and style go to the group, inputClassName and ref to the input |
| `SearchField labels` | `{ clear }` | default "Clear" |
| `PasswordField labels` | `{ show }` | default "Show password" |
| `CopyField value` | `string` | the text to show and copy |
| `CopyField onCopied` | `(value: string) => void` | called after the text is on the clipboard |
| `CopyField labels` | `{ copy, copied }` | default "Copy" and "Copied" |
