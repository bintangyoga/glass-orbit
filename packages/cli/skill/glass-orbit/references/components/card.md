# Card

A glass surface for grouping content, built from parts you combine: header, title, description, action, content and footer. Tighter padding on phones.

Docs: https://orbit.bintangyoga.dev/docs/components/card

- Add: `npx glass-orbit add card`
- Import from: `@/components/glass-orbit/card` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `card.tsx`:

- Components and helpers: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`, `cardVariants`

## Default

```tsx
<Card>
  <CardHeader>
    <CardTitle>Weekend in Bandung</CardTitle>
    <CardDescription>3 nights, 2 guests</CardDescription>
    <CardAction>
      <Badge variant="glass">Confirmed</Badge>
    </CardAction>
  </CardHeader>
  <CardContent>Check-in Friday from 2 PM.</CardContent>
  <CardFooter>
    <Button>View booking</Button>
  </CardFooter>
</Card>
```

## Variants

```tsx
<Card variant="glass" />  <Card variant="solid" />  <Card variant="outline" />
```

## As a link

render turns the card into your own element; interactive adds hover and press feedback.

```tsx
<Card render={<a href="/docs/components/dialog" />} interactive>
  …
</Card>
```

## Heading level

CardTitle is an h3. Give it another level with render when the card sits straight under the page title; the look stays the same.

```tsx
<CardTitle render={<h2 />}>Bookings</CardTitle>
```

## Installation

```bash
npx glass-orbit add card
```

## Usage

```tsx
import {
  Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter,
} from "@/components/glass-orbit/card"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `"glass" \| "solid" \| "outline"` | default glass |
| `interactive` | `boolean` | hover and press feedback for clickable cards |
| `render` | `ReactElement \| function` | render as your own element, e.g. a link (Base UI render prop) |
| `CardTitle render` | `ReactElement \| function` | another heading level, e.g. <h2 />; default h3 |
| `asChild` | `boolean` | deprecated alias of render, still works |
