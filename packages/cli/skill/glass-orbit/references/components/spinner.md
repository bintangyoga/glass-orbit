# Spinner

The ring from Button, on its own, with a label beside or below it. For short waits where the shape of the content is not known yet.

Docs: https://orbit.bintangyoga.dev/docs/components/spinner

- Add: `npx glass-orbit add spinner`
- Import from: `@/components/glass-orbit/spinner` (use the project's own components alias)
- Brings along: `utils`
- npm packages: `@base-ui/react`, `class-variance-authority`

Exports of `spinner.tsx`:

- Components and helpers: `Spinner`, `spinnerVariants`

## Default

```tsx
<Spinner size="sm" />
<Spinner />
<Spinner size="lg" />
```

## With label

```tsx
<Spinner size="sm" label="Checking stock" />
<Spinner label="Loading customers" />
```

## In a card or a page

```tsx
<Card aria-busy="true">
  <CardHeader>
    <CardTitle>Sales this week</CardTitle>
  </CardHeader>
  <CardContent className="h-44">
    <Spinner layout="center" label="Loading sales" />
  </CardContent>
</Card>
```

layout="center" fills its parent, so give the parent a height, and centres both ways. For a whole page put it in AppShellMain with size="lg". It shows after 300ms, so a quick load does not flash.

## Colour

```tsx
<Spinner size="sm" label="Loading rates" />
<span className="flex rounded-lg bg-[var(--orbit-foreground)] px-4 py-3 text-[var(--orbit-background)]">
  <Spinner size="sm" tone="current" label="Loading rates" />
</span>
```

## Installation

```bash
npx glass-orbit add spinner
```

## Usage

```tsx
import { Spinner } from "@/components/glass-orbit/spinner"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg"` | 16px, 24px (default) or 40px |
| `label` | `ReactNode` | what is loading, beside the ring; without it screen readers hear “Loading” |
| `hideLabel` | `boolean` | keeps the label for screen readers only |
| `layout` | `"inline" \| "center"` | center fills the parent and puts the label below the ring; default inline |
| `delay` | `number` | ms before it shows; 300 with layout="center", otherwise 0. The space is kept |
| `tone` | `"primary" \| "current"` | the primary colour (default) or the colour of the text around it |
| `--orbit-duration-spin` | `CSS variable` | time for one turn; default 0.8s, shared with Button |
