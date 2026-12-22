# Field

Wraps a control with its label, hint and error, and links them for screen readers. Also lays out switches, checkboxes and radio groups. Built on Base UI Field.

Docs: https://orbit.bintangyoga.dev/docs/components/field

- Add: `npx glass-orbit add field`
- Import from: `@/components/glass-orbit/field` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`

Exports of `field.tsx`:

- Components and helpers: `Field`, `FieldContent`, `FieldItem`, `FieldSet`, `FieldLegend`, `FieldLabel`, `FieldLabelRow`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldControl`

## Default

```tsx
<Field>
  <FieldLabel required>Email</FieldLabel>
  <Input type="email" required placeholder="you@example.com" />
  <FieldDescription>We send the code to this address.</FieldDescription>
</Field>
```

## With an error

```tsx
<Field invalid>
  <FieldLabel>Email</FieldLabel>
  <Input defaultValue="dina@" />
  <FieldError>Enter a full email address.</FieldError>
</Field>
```

## Several fields

```tsx
<FieldGroup>
  <Field>…</Field>
  <Field>…</Field>
</FieldGroup>
```

## Control beside the label

`orientation="horizontal"` puts a switch or checkbox on the same row as its label. The whole row is the tap target, the hint included, at least 44px tall on phones. Links and buttons in the row keep their own tap. Wrap the label and hint in `FieldContent`.

```tsx
<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel>Email notifications</FieldLabel>
    <FieldDescription>When a code is redeemed</FieldDescription>
  </FieldContent>
  <Switch defaultChecked />
</Field>
```

## A group of choices

For radio buttons or several checkboxes, render `FieldSet` as the group and name it with `FieldLegend`. Each option goes in a `FieldItem`, so its label links to its own control.

```tsx
<Field name="duration">
  <FieldSet render={<RadioGroup defaultValue="30" />}>
    <FieldLegend>Access</FieldLegend>
    <FieldItem>
      <RadioGroupItem value="7" />
      <FieldLabel>7 days</FieldLabel>
    </FieldItem>
    …
  </FieldSet>
</Field>
```

## Installation

```bash
npx glass-orbit add field
```

## Usage

```tsx
import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/glass-orbit/field"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Field invalid / disabled / name` | `boolean / string` | Base UI Field.Root props; validate and validationMode work too |
| `FieldLabel required` | `boolean` | adds a star after the label; also set required on the control so forms check it |
| `FieldLabel requiredText` | `string` | the hidden word for the star, default "required" |
| `FieldError match` | `boolean \| ValidityState key` | when to show it; with children and no match it always shows |
| `FieldGroup` | `div` | stacks fields with even spacing |
| `Field orientation` | `"vertical" \| "horizontal"` | horizontal puts a switch or checkbox beside its label, in a 44px row on phones |
| `FieldContent` | `div` | holds a label and hint next to a control |
| `FieldSet / FieldLegend` | `Base UI Fieldset` | a group of choices and its title; render the group into FieldSet, whose classes give way to the group's own |
| `FieldItem` | `Base UI Field.Item` | one option in a group, a 44px row on phones |
