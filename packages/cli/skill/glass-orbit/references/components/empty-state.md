# Empty State

What a list, a table or a page shows when there is nothing in it yet, or when a search finds nothing. Uses the glass-orbit illustrations.

Docs: https://orbit.bintangyoga.dev/docs/components/empty-state

- Add: `npx glass-orbit add empty-state`
- Import from: `@/components/glass-orbit/empty-state` (use the project's own components alias)
- Brings along: `utils`, `illustration`
- npm packages: `class-variance-authority`

Exports of `empty-state.tsx`:

- Components and helpers: `EmptyState`

## Default

```tsx
<EmptyState
  illustration="empty-cart"
  title="No orders yet"
  description="New orders show up here as soon as someone buys."
  actions={
    <>
      <Button><Plus /> Add a product</Button>
      <Button variant="outline">Share the shop</Button>
    </>
  }
/>
```

On phones the actions stack at full width; from 640px they sit side by side.

## No results

```tsx
<EmptyState
  illustration="no-results"
  illustrationProps={{ accent: "grey" }}
  title="Nothing matches “sleepsuit merah”"
  description="Check the spelling or try fewer words."
  actions={<Button variant="outline">Clear search</Button>}
/>
```

## Small, inside a card

```tsx
<Card>
  <EmptyState size="sm" illustration="no-images" title="No photos" description="Add at least one photo." />
</Card>
```

## Your own picture

```tsx
<EmptyState media={<Search className="size-10" />} title="Search for a customer" />
```

## Installation

```bash
npx glass-orbit add empty-state
```

## Usage

```tsx
import { EmptyState } from "@/components/glass-orbit/empty-state"
```

## API Reference

| Prop | Type | Description |
| --- | --- | --- |
| `illustration` | `IllustrationName` | e.g. "empty", "no-results", "empty-cart", "no-data" |
| `illustrationProps` | `IllustrationProps` | accent, scene, animate and the like |
| `media` | `ReactNode` | your own picture in place of an illustration |
| `title` | `ReactNode` | a heading (h2 unless titleAs says otherwise) |
| `description` | `ReactNode` | one or two short sentences |
| `actions` | `ReactNode` | buttons or links |
| `size` | `"sm" \| "md" \| "lg"` | default "md"; sm uses the mini spot |
| `titleAs` | `"h2" \| "h3" \| "h4" \| "p"` | default "h2" |
