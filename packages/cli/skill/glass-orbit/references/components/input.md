# Input

A glass text field. 44px tall with 17px text on phones, so iOS Safari doesn't zoom in when you tap it.

Docs: https://orbit.bintangyoga.dev/docs/components/input

- Add: `npx glass-orbit add input`
- Import from: `@/components/glass-orbit/input` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `input.tsx`:

- Components and helpers: `Input`, `inputVariants`

## Default

```tsx
<Input type="email" placeholder="you@example.com" />
```

## With a label

```tsx
<label className="grid gap-1.5 text-sm font-medium">
  Name
  <Input placeholder="Your name" />
</label>
```

## States

A grey field with muted text is disabled, and the same grey with normal text is read-only. A field you can type in is near white, or a little lighter than the page in dark mode, with a darker border on hover. The colors are [optional theme variables](../theming.md#fields).

```tsx
<Input aria-invalid="true" defaultValue="not-an-email" />
<Input disabled placeholder="Disabled" />
<Input readOnly defaultValue="Read-only" />
<Input variant="solid" placeholder="Solid" />
```

## Shape

`pill` makes the field fully round. The default follows `--orbit-radius`.

```tsx
<Input shape="pill" placeholder="you@example.com" />
```

## Sizes

```tsx
<Input size="sm" />  <Input />  <Input size="lg" />
```

## Installation

```bash
npx glass-orbit add input
```

## Usage

```tsx
import { Input } from "@/components/glass-orbit/input"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `shape` | `"rounded" \| "pill"` | corner shape; rounded follows --orbit-radius, pill is fully round. Without it, --orbit-shape (data-orbit-shape="pill") decides |
| `variant` | `"glass" \| "solid"` | default glass; solid takes the page color |
| `size` | `"sm" \| "default" \| "lg"` | 36 / 44 / 56px tall on phones, 32 / 40 / 48px from 768px up. Phone text stays 16px or more to avoid zoom |
| `aria-invalid` | `boolean` | shows the error style |
| `readOnly` | `boolean` | grey, but the text can still be selected, copied and sent with a form |
