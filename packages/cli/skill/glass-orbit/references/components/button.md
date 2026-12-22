# Button

A glass button with a soft shine and a small lift. Rounded or pill, with label and icon-only sizes, and 44px touch targets on phones.

Docs: https://orbit.bintangyoga.dev/docs/components/button

- Add: `npx glass-orbit add button`
- Import from: `@/components/glass-orbit/button` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `button.tsx`:

- Components and helpers: `Button`, `buttonVariants`

## Default

```tsx
<Button>Label</Button>
```

## Shape

`rounded` (default) follows `--orbit-radius`; `pill` is fully round.

```tsx
<Button>Rounded</Button>
<Button shape="pill">Pill</Button>
<Button shape="pill" size="icon"><Check /></Button>
```

## Variants

```tsx
<Button>Default</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Destructive</Button>
<Button variant="glass">Glass</Button>
```

## Loading

`loading` shows a spinner before the label and ignores clicks, while the button keeps its colour and focus. `loadingText` swaps the label.

```tsx
<Button loading>Save changes</Button>
<Button loading loadingText="Saving…" variant="secondary">Save changes</Button>
<Button loading size="icon" aria-label="Saving" />
```

## As a link

Pass your own element with `render`. `loading` and `disabled` work there too: a disabled link has no `href`, so it can't be followed.

```tsx
<Button render={<a href="/docs/components/card" />}>Open Card</Button>
<Button disabled render={<a href="/docs/components/card" />}>Not available</Button>
```

## Sizes

```tsx
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Check /></Button>
```

## Hover, cursor and shadow

On hover the button shows the pointer cursor, like every glass-orbit control, and the default button lifts a little: a 1px contact shadow plus a short tinted shadow under it, no glow around it. A disabled button ignores the mouse, so it shows no pointer.

```tsx
<Button>Hover me</Button>
<Button disabled>Disabled</Button>
<Button className="cursor-default">Arrow cursor</Button>
```

```css
/* Arrow cursor on every glass-orbit control */
:root { --orbit-cursor: default; }

/* Flat primary button: only the 1px contact shadow */
:root { --orbit-glow-intensity: 0; }
```

## Shine

Every button has a light sheen along the top edge and a softer one along the bottom edge, like light catching both rims of a glass. `--orbit-button-sheen-bottom` sets the bottom sheen as a share of the top one (default `0.7`, `0` for top only); `--orbit-button-highlight-opacity` sets the top one.

```tsx
<Button>Default</Button>
<Button variant="glass">Glass</Button>
<Button variant="secondary">Secondary</Button>
```

```css
/* Same sheen top and bottom */
:root { --orbit-button-sheen-bottom: 1; }

/* Top only, the old look */
:root { --orbit-button-sheen-bottom: 0; }
```

## Installation

```bash
npx glass-orbit add button
```

## Usage

```tsx
import { Button } from "@/components/glass-orbit/button"

export default function Page() {
  return <Button variant="default">Click me</Button>
}
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `variant` | `"default" \| "secondary" \| "outline" \| "ghost" \| "destructive" \| "glass"` | How the button looks. Default is the brand color with the glass shine. |
| `size` | `"sm" \| "default" \| "lg" \| "icon"` | Height and padding. icon is square. |
| `shape` | `"rounded" \| "pill"` | rounded follows --orbit-radius; pill is fully round. |
| `disabled` | `boolean` | Fades the button and ignores clicks, also when it renders as a link. |
| `loading` | `boolean` | Shows a spinner and ignores clicks. Sets aria-busy and aria-disabled; focus stays on the button. |
| `loadingText` | `ReactNode` | Label shown while loading, for example "Saving…". Defaults to the normal label. |
| `render` | `ReactElement \| function` | Render as your own element, for example render={<a href="/x" />} (Base UI render prop). asChild still works as a deprecated alias. |
