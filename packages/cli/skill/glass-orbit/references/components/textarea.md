# Textarea

Several lines of text, styled like Input. 16px text on phones so iOS does not zoom in, with error states and an optional auto-resize.

Docs: https://orbit.bintangyoga.dev/docs/components/textarea

- Add: `npx glass-orbit add textarea`
- Import from: `@/components/glass-orbit/textarea` (use the project's own components alias)
- Brings along: `utils`, `depth`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `textarea.tsx`:

- Components and helpers: `Textarea`, `textareaVariants`

## Default

```tsx
<Textarea placeholder="A note for the buyer" />
```

## With a label

```tsx
<Field>
  <FieldLabel>Note</FieldLabel>
  <Textarea placeholder="A note for the buyer" />
  <FieldDescription>Shown in the redeem email.</FieldDescription>
</Field>
```

## Grows with its text

With `autoResize` the box grows as you type, up to `maxRows` lines, then scrolls. It uses CSS `field-sizing` where the browser has it and measures the text where not.

```tsx
<Textarea autoResize maxRows={6} placeholder="Type a few lines" />
```

## States

```tsx
<Field invalid>
  <FieldLabel>Reason</FieldLabel>
  <Textarea defaultValue="no" />
  <FieldError>Write at least 10 characters.</FieldError>
</Field>
<Textarea disabled />
<Textarea variant="solid" />
```

## Installation

```bash
npx glass-orbit add textarea
```

## Usage

```tsx
import { Textarea } from "@/components/glass-orbit/textarea"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `"glass" \| "solid"` | default glass |
| `autoResize` | `boolean` | grow with the text instead of scrolling |
| `maxRows` | `number` | with autoResize, the most lines before it scrolls |
| `onValueChange` | `(value: string) => void` | called with the new text |
| `rows, placeholder, value, …` | `textarea attributes` | passed to the <textarea> |
