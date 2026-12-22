# Popover

A bottom sheet on phones and a glass panel next to its trigger from 768px up. Same parts in both. Built on Base UI Popover.

Docs: https://orbit.bintangyoga.dev/docs/components/popover

- Add: `npx glass-orbit add popover`
- Import from: `@/components/glass-orbit/popover` (use the project's own components alias)
- Brings along: `utils`, `motion`
- npm packages: `@base-ui/react`, `class-variance-authority`, `lucide-react`

Exports of `popover.tsx`:

- Components and helpers: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`, `PopoverFooter`, `PopoverClose`, `popoverContentVariants`, `useIsDesktop`

## Default

```tsx
<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>Edit expiry</PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Edit expiry</PopoverTitle>
      <PopoverDescription>The code stops working after this date.</PopoverDescription>
    </PopoverHeader>
    <Field>
      <FieldLabel>Days left</FieldLabel>
      <Input type="number" defaultValue={30} />
    </Field>
    <PopoverFooter>
      <PopoverClose render={<Button variant="outline" />}>Cancel</PopoverClose>
      <PopoverClose render={<Button />}>Save</PopoverClose>
    </PopoverFooter>
  </PopoverContent>
</Popover>
```

## Always a panel

```tsx
<PopoverContent layout="popover" side="top">Copied to the clipboard</PopoverContent>
```

## Where it opens

From 768px up the panel opens on its side (below unless you pass side). When it does not fit there and the other side has more room, it flips over. It never moves round to the side of its trigger; when neither side has room it takes the larger one and scrolls inside.

```
// The default. Base UI's own default would move the panel beside the trigger.
<PopoverContent collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}>
```

## Installation

```bash
npx glass-orbit add popover
```

## Usage

```tsx
import { Popover, PopoverTrigger, PopoverContent } from "@/components/glass-orbit/popover"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `Popover modal` | `boolean` | default: modal on phones, not on desktop |
| `PopoverContent layout` | `"responsive" \| "popover" \| "sheet"` | default responsive: sheet below 768px, panel above |
| `PopoverContent variant` | `"glass" \| "solid"` | solid turns the glass off |
| `PopoverContent side / align / sideOffset` | `Base UI Positioner props` | where the panel sits on desktop |
| `PopoverContent collisionAvoidance` | `Base UI Positioner prop` | default: flips to the other side, never round to the side of the trigger |
| `PopoverContent swipeToClose` | `boolean` | pull the sheet down by its grab bar or PopoverHeader to close it, default true |
| `PopoverContent showCloseButton` | `boolean` | the X on the sheet, default true |
| `PopoverHeader / Title / Description / Footer / Close` | `parts` | the footer stacks full width on the sheet |
