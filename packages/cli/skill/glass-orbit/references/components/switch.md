# Switch

Turns a setting on or off right away. 48×28px on phones and 40×24px on desktop, with the whole row as the tap target. Built on Base UI Switch.

Docs: https://orbit.bintangyoga.dev/docs/components/switch

- Add: `npx glass-orbit add switch`
- Import from: `@/components/glass-orbit/switch` (use the project's own components alias)
- Brings along: `utils`, `depth`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `switch.tsx`:

- Components and helpers: `Switch`, `switchVariants`

## Default

```tsx
<Switch aria-label="Airplane mode" defaultChecked />
```

## With a label

Put it in a horizontal `Field`. The label is linked for screen readers, and tapping anywhere on the row flips the switch. Rows are at least 44px tall on phones.

```tsx
<Field orientation="horizontal">
  <FieldContent>
    <FieldLabel>Email notifications</FieldLabel>
    <FieldDescription>When a code is redeemed</FieldDescription>
  </FieldContent>
  <Switch checked={notify} onCheckedChange={setNotify} />
</Field>
```

## States

```tsx
<Switch />
<Switch defaultChecked />
<Switch disabled />
<Switch disabled defaultChecked />
<Switch variant="solid" />
```

## Small

```tsx
<Switch size="sm" />
```

## Installation

```bash
npx glass-orbit add switch
```

## Usage

```tsx
import { Switch } from "@/components/glass-orbit/switch"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `checked / defaultChecked` | `boolean` | controlled or starting state |
| `onCheckedChange` | `(checked: boolean) => void` | called when it flips |
| `name / value` | `string` | sent with a form when it is on |
| `disabled / readOnly / required` | `boolean` |  |
| `size` | `"default" \| "sm"` | default 48×28px on phones, 40×24px from md up; sm 32×18px |
| `variant` | `"glass" \| "solid"` | default glass |
| `thumbClassName` | `string` | classes for the round thumb |
