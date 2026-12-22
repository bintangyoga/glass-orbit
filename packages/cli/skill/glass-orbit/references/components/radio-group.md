# Radio Group

Pick one of a few options that are all on screen. 22px circles in rows at least 44px tall on phones, and arrow keys move between options. Built on Base UI Radio Group.

Docs: https://orbit.bintangyoga.dev/docs/components/radio-group

- Add: `npx glass-orbit add radio-group`
- Import from: `@/components/glass-orbit/radio-group` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `radio-group.tsx`:

- Components and helpers: `RadioGroup`, `RadioGroupItem`, `radioVariants`

## Default

Wrap the group in a `Field` and render `FieldSet` as the `RadioGroup`, so `FieldLegend` names the whole group. Each option goes in a `FieldItem` with its own label.

```tsx
<Field name="duration">
  <FieldSet render={<RadioGroup defaultValue="30" />}>
    <FieldLegend>Access</FieldLegend>
    <FieldItem>
      <RadioGroupItem value="7" />
      <FieldLabel>7 days</FieldLabel>
    </FieldItem>
    <FieldItem>
      <RadioGroupItem value="30" />
      <FieldLabel>30 days</FieldLabel>
    </FieldItem>
    <FieldItem>
      <RadioGroupItem value="90" />
      <FieldLabel>90 days</FieldLabel>
    </FieldItem>
  </FieldSet>
</Field>
```

## With descriptions

```tsx
<FieldItem>
  <RadioGroupItem value="standard" />
  <FieldContent>
    <FieldLabel>Standard</FieldLabel>
    <FieldDescription>One code per buyer</FieldDescription>
  </FieldContent>
</FieldItem>
```

## Side by side

Put the layout classes on `FieldSet`, not on the `RadioGroup` it renders.

```tsx
<FieldSet className="flex flex-wrap gap-x-6" render={<RadioGroup defaultValue="m" />}>
  <FieldLegend className="w-full">Size</FieldLegend>
  ...
</FieldSet>
```

## Installation

```bash
npx glass-orbit add radio-group
```

## Usage

```tsx
import { RadioGroup, RadioGroupItem } from "@/components/glass-orbit/radio-group"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `RadioGroup value / defaultValue` | `string` | the chosen option |
| `RadioGroup onValueChange` | `(value: string) => void` |  |
| `RadioGroup name / disabled / readOnly / required` | `string / boolean` | or set name on the Field |
| `RadioGroupItem value` | `string` | this option's id |
| `RadioGroupItem disabled` | `boolean` |  |
| `RadioGroupItem variant` | `"glass" \| "solid"` | default glass |
