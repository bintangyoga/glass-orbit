# Separator

A thin line between things that belong apart, horizontal or vertical, with text in it when you need it. Built on Base UI Separator.

Docs: https://orbit.bintangyoga.dev/docs/components/separator

- Add: `npx glass-orbit add separator`
- Import from: `@/components/glass-orbit/separator` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`

Exports of `separator.tsx`:

- Components and helpers: `Separator`

## Default

```tsx
<div className="grid gap-3 text-sm">
  <p>Orders are packed in the order they arrive.</p>
  <Separator />
  <p>Returns are checked before restocking.</p>
</div>
```

## Vertical

```tsx
<div className="flex items-center gap-1">
  <Button variant="ghost" size="icon" aria-label="Bold"><Bold /></Button>
  <Button variant="ghost" size="icon" aria-label="Italic"><Italic /></Button>
  <Button variant="ghost" size="icon" aria-label="Underline"><Underline /></Button>
  <Separator orientation="vertical" className="h-5 self-center" />
  <Button variant="ghost" size="icon" aria-label="Align left"><AlignLeft /></Button>
  <Button variant="ghost" size="icon" aria-label="Align centre"><AlignCenter /></Button>
  <Separator orientation="vertical" className="h-5 self-center" />
  <Button variant="ghost" size="icon" aria-label="List"><List /></Button>
</div>

<div className="flex gap-3 text-sm leading-none">
  <span>9 orders</span>
  <Separator orientation="vertical" />
  <span>2 to pack</span>
  <Separator orientation="vertical" />
  <span>1 returned</span>
</div>
```

A vertical line fills the height of its flex row. Give it a height and self-center for a shorter one.

## With text

```tsx
<Button variant="outline">Continue with passkey</Button>
<Separator>or</Separator>
<Button>Send me a link</Button>

<Separator align="start">Yesterday</Separator>
```

## In a card

```tsx
<Card>
  <CardHeader>
    <CardTitle>Store details</CardTitle>
    <CardDescription>Shown on every receipt.</CardDescription>
  </CardHeader>
  <Separator />
  <CardContent className="flex justify-between text-sm">
    <span>Name</span> <span>Harbour Goods</span>
  </CardContent>
  <Separator inset />
  <CardContent className="flex justify-between text-sm">
    <span>Currency</span> <span>US dollar</span>
  </CardContent>
</Card>
```

Placed directly in a Card it runs edge to edge; inset keeps the card's padding on both sides. Set --orbit-separator-inset for another amount, such as "68px 0px" to line up with text beside an avatar.

## Installation

```bash
npx glass-orbit add separator
```

## Usage

```tsx
import { Separator } from "@/components/glass-orbit/separator"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `orientation` | `"horizontal" \| "vertical"` | default horizontal |
| `children` | `ReactNode` | text in the line |
| `align` | `"start" \| "center" \| "end"` | where the text sits; default center |
| `inset` | `boolean` | keeps 16px free on both sides, 24px from 640px, like the padding of Card; horizontal only |
| `--orbit-separator-inset` | `CSS variable` | another inset: one length, or one for the start and one for the end |
| `decorative` | `boolean` | hides the line from screen readers; no effect with text |
