# Alert

A message in the page: info, success, warning or an error, with an optional action. The action goes under the text on phones and to the right on desktop.

Docs: https://orbit.bintangyoga.dev/docs/components/alert

- Add: `npx glass-orbit add alert`
- Import from: `@/components/glass-orbit/alert` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `class-variance-authority`, `lucide-react`

Exports of `alert.tsx`:

- Components and helpers: `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`, `alertVariants`

## Variants

```tsx
<Alert variant="info">
  <AlertTitle>Your code is ready</AlertTitle>
  <AlertDescription>Scan it with an authenticator app, then type the 6-digit code.</AlertDescription>
</Alert>
<Alert variant="success">…</Alert>
<Alert variant="warning">…</Alert>
<Alert variant="destructive">…</Alert>
```

## With an action

```tsx
<Alert variant="destructive">
  <AlertTitle>Couldn't sync orders</AlertTitle>
  <AlertDescription>Shopee did not answer. The numbers below are from 10:42.</AlertDescription>
  <AlertAction>
    <Button variant="secondary">Try again</Button>
  </AlertAction>
</Alert>
```

Make the window narrower than 768px: the button moves under the text and fills the width.

## Glass off

```tsx
<Alert glass={false} variant="info">…</Alert>
```

## Colours

```css
:root {
  --orbit-success: #16a34a;  /* success; green when unset */
  --orbit-warning: #d97706;  /* warning; amber when unset */
}
/* info follows --orbit-primary (or --orbit-info), destructive --orbit-destructive */
```

## Installation

```bash
npx glass-orbit add alert
```

## Usage

```tsx
import { Alert, AlertTitle, AlertDescription, AlertAction } from "@/components/glass-orbit/alert"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `"info" \| "success" \| "warning" \| "destructive"` | colour, icon and role; default "info" |
| `glass` | `boolean` | false gives an opaque surface |
| `icon` | `ReactNode \| false` | your own icon, or false for none |
| `role` | `string` | default "alert" for destructive, "status" for the rest |
| `AlertAction` | `part` | buttons: under the text on phones, on the right from 768px |
