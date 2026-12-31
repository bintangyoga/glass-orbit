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

## Shadow

Cards have no drop shadow: the border sets them apart from the page. --orbit-card-shadow turns one on, and its value is how strong it is.

```tsx
<Card>…</Card>
<Card className="[--orbit-card-shadow:25%]">…</Card>
```

For the whole app, set it in `:root`. It covers Card, Stat Card, and the floating sidebar and inset page of App Shell. `25%` is the shadow they had up to 0.26.

`globals.css`:

```css
:root {
  --orbit-card-shadow: 25%;
}
```

## Remove the shadow in an app you already have

Components are copied into your app, so updating the npm package does not change them. Up to 0.26 cards had a shadow; pick one of these.

**You never edited the files.** Take the new ones. This replaces your copies of `card` and `app-shell`, and of the `collapsible`, `popover`, `skeleton` and `tooltip` that App Shell brings along, so commit first. Leave out `app-shell` if you don't use it.

```bash
npx glass-orbit@latest add card app-shell --overwrite
```

**You edited them.** Keep your files and add this to your global CSS. It works with every version, on Tailwind 3 and 4, and keeps the focus ring. It also takes off the thin light line along the top of a glass card, and any `shadow-*` class you gave a card yourself. Remove it again once you take the new files.

`globals.css`:

```css
[data-slot="card"],
[data-slot="stat-card"],
[data-slot="sidebar"][data-variant="floating"] > nav,
[data-slot="app-shell-body"] {
  --tw-shadow: 0 0 #0000 !important;
}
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
| `--orbit-card-shadow` | `CSS variable` | strength of the drop shadow; default 0%, none |
| `render` | `ReactElement \| function` | render as your own element, e.g. a link (Base UI render prop) |
| `CardTitle render` | `ReactElement \| function` | another heading level, e.g. <h2 />; default h3 |
| `asChild` | `boolean` | deprecated alias of render, still works |
