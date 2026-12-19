# OTP Field

One box per character for sign-in and two-step verification codes. Typing moves to the next box; a pasted or autofilled code fills them all. Built on Base UI OTP Field.

Docs: https://orbit.bintangyoga.dev/docs/components/otp-field

- Add: `npx glass-orbit add otp-field`
- Import from: `@/components/glass-orbit/otp-field` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`

Exports of `otp-field.tsx`:

- Components and helpers: `OTPField`

## Default

```tsx
<Field invalid={wrong}>
  <FieldLabel>Code</FieldLabel>
  <OTPField value={code} onValueChange={setCode} onValueComplete={verify} />
  <FieldError>That code is not right. Try again.</FieldError>
</Field>
```

Paste 482917 into any box: every box fills and the code is checked. Narrower than 768px, the boxes share the width and grow to 52px tall.

## Grouped

```tsx
<Field>
  <FieldLabel>Code</FieldLabel>
  <OTPField groupSize={3} />
</Field>
```

## Error

```tsx
<Field invalid>
  <FieldLabel>Code</FieldLabel>
  <OTPField defaultValue="482917" />
  <FieldError>That code is not right. Check the time on your phone and try again.</FieldError>
</Field>
```

## Four digits, disabled and glass off

```tsx
<OTPField length={4} />
<OTPField disabled />
<OTPField glass={false} />
```

## Letters and numbers

```tsx
<OTPField length={8} validationType="alphanumeric" normalizeValue={(v) => v.toUpperCase()} />
```

## Installation

```bash
npx glass-orbit add otp-field
```

## Usage

```tsx
import { OTPField } from "@/components/glass-orbit/otp-field"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `length` | `number` | number of boxes; default 6 |
| `groupSize` | `number` | a dash after every n boxes, such as 3 |
| `value / defaultValue` | `string` | the code, controlled or not |
| `onValueChange` | `(value) => void` | every change, including paste and autofill |
| `onValueComplete` | `(value) => void` | when every box is filled |
| `validationType` | `"numeric" \| "alpha" \| "alphanumeric" \| "none"` | default "numeric" (number pad on phones) |
| `autoSubmit` | `boolean` | submit the form when the code is complete |
| `mask` | `boolean` | hide the characters, like a password |
| `name` | `string` | sends the code with the form |
| `disabled` | `boolean` | the field cannot be used |
| `glass` | `boolean` | false gives opaque boxes |
| `slotLabel` | `(index, length) => string` | names boxes 2 and up; default "Character 2 of 6" |
