# Checkbox

A box to tick, alone or in a group, with an indeterminate state. 22px on phones and 18px on desktop, in rows at least 44px tall. Built on Base UI Checkbox.

Docs: https://orbit.bintangyoga.dev/docs/components/checkbox

- Add: `npx glass-orbit add checkbox`
- Import from: `@/components/glass-orbit/checkbox` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `checkbox.tsx`:

- Components and helpers: `Checkbox`, `CheckboxGroup`, `checkboxVariants`

## Default

```tsx
<Field orientation="horizontal">
  <Checkbox defaultChecked />
  <FieldLabel>Email the code to the buyer</FieldLabel>
</Field>
```

## With a description

```tsx
<Field orientation="horizontal">
  <Checkbox />
  <FieldContent>
    <FieldLabel>Lock after first use</FieldLabel>
    <FieldDescription>The code works on one device only.</FieldDescription>
  </FieldContent>
</Field>
```

## Group

`CheckboxGroup` keeps one array of values. Use `FieldSet` and `FieldLegend` for the title and a `FieldItem` per option, so each label links to its own box. A parent checkbox with `parent` and `allValues` ticks or clears them all, and shows a dash when only some are on.

```tsx
<Field>
  <FieldSet
    render={<CheckboxGroup value={channels} onValueChange={setChannels} allValues={["email", "whatsapp", "sms"]} />}
  >
    <FieldLegend>Send the code by</FieldLegend>
    <FieldItem>
      <Checkbox parent />
      <FieldLabel>All channels</FieldLabel>
    </FieldItem>
    <FieldItem>
      <Checkbox value="email" />
      <FieldLabel>Email</FieldLabel>
    </FieldItem>
    …
  </FieldSet>
</Field>
```

## States

```tsx
<Checkbox />
<Checkbox defaultChecked />
<Checkbox indeterminate />
<Checkbox disabled />
<Checkbox variant="solid" />
```

## With an error

```tsx
<Field orientation="horizontal" invalid>
  <Checkbox />
  <FieldContent>
    <FieldLabel>I have the buyer's permission</FieldLabel>
    <FieldError>Tick this to send the code.</FieldError>
  </FieldContent>
</Field>
```

## Installation

```bash
npx glass-orbit add checkbox
```

## Usage

```tsx
import { Checkbox, CheckboxGroup } from "@/components/glass-orbit/checkbox"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `shape` | `"rounded" \| "round"` | small rounded corners (default) or a circle. --orbit-shape="pill" makes every checkbox round |
| `checked / defaultChecked` | `boolean` | controlled or starting state |
| `onCheckedChange` | `(checked: boolean) => void` |  |
| `indeterminate` | `boolean` | shows a dash, for a parent with only some children on |
| `name / value` | `string` | value is the option's id inside a CheckboxGroup |
| `parent` | `boolean` | inside a CheckboxGroup with allValues, ticks or clears all |
| `disabled / readOnly / required` | `boolean` |  |
| `variant` | `"glass" \| "solid"` | default glass |
| `CheckboxGroup value / defaultValue / onValueChange / allValues` | `string[]` | Base UI CheckboxGroup props |
